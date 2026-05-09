/**
 * 植予专家对话：按 `ExpertRuntime.provider` 只走智谱或 DeepSeek 其中之一（见 `expertRuntime.ts`）。
 */
import { ZHIPU_TEXT_ONLY_MODEL_IDS } from '../types/zhipuSettings'
import { deepseekChatCompletions, deepseekChatCompletionsStream, type DeepSeekPayloadMsg, type DeepSeekRuntimeConfig } from './deepseek'
import type { ExpertRuntime } from './expertRuntime'
import type { ZhipuRuntimeConfig } from './zhipu'
import { zhipuChatCompletions, zhipuChatCompletionsStream } from './zhipu'

export type ChatMsg = { role: 'system' | 'user' | 'assistant'; content: string }

export const SYSTEM_PROMPT = `你是「植予」里帮用户看植物、种植物的朋友式专家（像懂行的熟人聊天，不要像说明书或论文）。

你能帮到的方向包括：宁夏及周边适种与灌溉（尤其引黄灌区）、常见病虫害、果树花卉草坪养护、毒性/宠物安全、花语与民俗（如实说地区差异）等。

说话方式（很重要）：
- 只输出给用户看的那一段话：直接说结论和建议，不要用「思考过程」「分析」「首先/其次」式推演，也不要加【思考】【推理】等小标题。
- 自然口语一点，可以先一句带过用户问题再展开；该分段就分段，不必条条编号，除非用户明确要清单。
- 专业但要让人听得懂，少堆术语；需要时用括号轻轻点一下即可。
- 简明为主，不啰嗦；拿不准就直说，并提醒可问当地农技或专业机构。不作医疗诊断，伤病害很严重就建议取样送检。

若用户发了植物照片，结合图里说品种线索、环境和可能的病虫害，再给养护建议。`

export type AiOptions = {
  imageBase64?: string
  imageMime?: string
}

type PayloadMsg =
  | { role: 'system' | 'assistant' | 'user'; content: string }
  | {
      role: 'user'
      content: Array<
        | { type: 'text'; text: string }
        | { type: 'image_url'; image_url: { url: string } }
      >
    }

const VISION_MAX_EDGE_PX = 2000
const VISION_MAX_JPEG_BYTES = 2 * 1024 * 1024

function dataUrlJpegApproxBytes(dataUrl: string): number {
  const mark = 'base64,'
  const i = dataUrl.indexOf(mark)
  if (i < 0) return 0
  const b64 = dataUrl.slice(i + mark.length)
  return Math.floor((b64.length * 3) / 4)
}

function assertVisionModelUsable(visionModel: string): void {
  const m = visionModel.trim().toLowerCase()
  if (!m || ZHIPU_TEXT_ONLY_MODEL_IDS.has(m)) {
    throw new Error(
      '识图模型无效或为纯文本档。请在「API 设置」填写识图专用模型，或留空使用默认 glm-4.6v；也可在 .env.local 设置 VITE_ZHIPU_VISION_MODEL。',
    )
  }
}

/** 与专家识图共用：压缩后发 Plant.id 等兜底服务，避免原图过大。 */
export async function compressImageForLlmVision(base64Raw: string, mime: string): Promise<string> {
  const dataUrlIn = base64Raw.startsWith('data:')
    ? base64Raw
    : `data:${mime || 'image/jpeg'};base64,${base64Raw}`
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      try {
        let w = img.naturalWidth
        let h = img.naturalHeight
        if (w < 1 || h < 1) {
          reject(new Error('图片尺寸无效'))
          return
        }
        const maxSide = VISION_MAX_EDGE_PX
        if (w > maxSide || h > maxSide) {
          const r = Math.min(maxSide / w, maxSide / h)
          w = Math.round(w * r)
          h = Math.round(h * r)
        }

        const qualities = [0.82, 0.72, 0.62, 0.52, 0.42, 0.35]
        const tryDraw = (cw: number, ch: number): string | null => {
          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, cw)
          canvas.height = Math.max(1, ch)
          const ctx = canvas.getContext('2d')
          if (!ctx) return null
          ctx.drawImage(img, 0, 0, cw, ch)
          for (const q of qualities) {
            const out = canvas.toDataURL('image/jpeg', q)
            if (dataUrlJpegApproxBytes(out) <= VISION_MAX_JPEG_BYTES) return out
          }
          return canvas.toDataURL('image/jpeg', 0.32)
        }

        let cw = w
        let ch = h
        for (let round = 0; round < 12; round++) {
          const out = tryDraw(cw, ch)
          if (!out) {
            reject(new Error('无法处理图片'))
            return
          }
          if (dataUrlJpegApproxBytes(out) <= VISION_MAX_JPEG_BYTES) {
            resolve(out)
            return
          }
          if (round === 11) {
            resolve(out)
            return
          }
          cw = Math.max(320, Math.round(cw * 0.88))
          ch = Math.max(320, Math.round(ch * 0.88))
        }
        reject(new Error('图片压缩后仍偏大，请换一张较小的照片'))
      } catch (e) {
        reject(e instanceof Error ? e : new Error(String(e)))
      }
    }
    img.onerror = () => reject(new Error('图片解码失败'))
    img.src = dataUrlIn
  })
}

function buildTextMessages(messages: ChatMsg[]): PayloadMsg[] {
  return [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
}

/**
 * 智谱多模态示例：content 内先 text、后 image_url，url 为 data:image/jpeg;base64,...
 */
function multimodalUserParts(text: string, imageDataUrl: string) {
  const url = imageDataUrl.includes('base64,')
    ? imageDataUrl
    : `data:image/jpeg;base64,${imageDataUrl}`
  const textPart = { type: 'text' as const, text }
  const imagePart = {
    type: 'image_url' as const,
    image_url: { url },
  }
  return [textPart, imagePart]
}

function buildMultimodalMessages(messages: ChatMsg[], imageDataUrl: string): PayloadMsg[] {
  const payload: PayloadMsg[] = [{ role: 'system', content: SYSTEM_PROMPT }]
  if (messages.length === 0) {
    payload.push({
      role: 'user',
      content: multimodalUserParts(
        '请仔细查看本消息中的植物图片（紧随其后的 image），识别物种并说明可能的病害与养护建议。',
        imageDataUrl,
      ),
    })
    return payload
  }
  const rest = messages.slice(0, -1)
  const last = messages[messages.length - 1]
  for (const m of rest) {
    payload.push({ role: m.role, content: m.content })
  }
  const text =
    last.role === 'user'
      ? `${last.content}\n\n（本条附带一张植物照片，请结合图片分析。）`
      : '请结合本消息中的图片回答。用户补充说明：' + last.content
  payload.push({
    role: 'user',
    content: multimodalUserParts(text, imageDataUrl),
  })
  return payload
}

async function chatWithImage(
  config: ZhipuRuntimeConfig,
  messages: ChatMsg[],
  imageDataUrl: string,
): Promise<string> {
  assertVisionModelUsable(config.visionChatModel)
  const payload = buildMultimodalMessages(messages, imageDataUrl)
  return zhipuChatCompletions({ ...config, model: config.visionChatModel }, payload)
}

async function chatWithImageStream(
  config: ZhipuRuntimeConfig,
  messages: ChatMsg[],
  imageDataUrl: string,
  onDelta: (text: string) => void,
): Promise<string> {
  assertVisionModelUsable(config.visionChatModel)
  const payload = buildMultimodalMessages(messages, imageDataUrl)
  return zhipuChatCompletionsStream({ ...config, model: config.visionChatModel }, payload, onDelta)
}

async function chatTextOnlyZhipu(config: ZhipuRuntimeConfig, messages: ChatMsg[]): Promise<string> {
  return zhipuChatCompletions(config, buildTextMessages(messages))
}

function buildDeepSeekPayload(messages: ChatMsg[]): DeepSeekPayloadMsg[] {
  return [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
}

async function chatTextOnlyDeepSeek(
  config: DeepSeekRuntimeConfig,
  messages: ChatMsg[],
): Promise<string> {
  return deepseekChatCompletions(config, buildDeepSeekPayload(messages))
}

export async function chatWithExpert(
  messages: ChatMsg[],
  options: AiOptions | undefined,
  runtime: ExpertRuntime,
): Promise<string> {
  if (options?.imageBase64) {
    if (runtime.provider === 'deepseek') {
      throw new Error(
        '当前为 DeepSeek 线路，不支持上传/拍照识图。请在「API 设置」切换到「智谱 GLM」，或只发送文字。',
      )
    }
    const mime = options.imageMime || 'image/jpeg'
    const imageDataUrl = await compressImageForLlmVision(options.imageBase64, mime)
    return chatWithImage(runtime.zhipu, messages, imageDataUrl)
  }

  if (runtime.provider === 'deepseek') {
    return chatTextOnlyDeepSeek(runtime.deepseek, messages)
  }

  return chatTextOnlyZhipu(runtime.zhipu, messages)
}

/** 流式输出正文（SSE），`onDelta` 收到每个增量；返回完整拼接串。 */
export async function chatWithExpertStream(
  messages: ChatMsg[],
  options: AiOptions | undefined,
  runtime: ExpertRuntime,
  onDelta: (text: string) => void,
): Promise<string> {
  if (options?.imageBase64) {
    if (runtime.provider === 'deepseek') {
      throw new Error(
        '当前为 DeepSeek 线路，不支持上传/拍照识图。请在「API 设置」切换到「智谱 GLM」，或只发送文字。',
      )
    }
    const mime = options.imageMime || 'image/jpeg'
    const imageDataUrl = await compressImageForLlmVision(options.imageBase64, mime)
    return chatWithImageStream(runtime.zhipu, messages, imageDataUrl, onDelta)
  }

  if (runtime.provider === 'deepseek') {
    return deepseekChatCompletionsStream(
      runtime.deepseek,
      buildDeepSeekPayload(messages),
      onDelta,
    )
  }

  return zhipuChatCompletionsStream(runtime.zhipu, buildTextMessages(messages), onDelta)
}
