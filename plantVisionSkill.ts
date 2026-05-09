import {
  chatWithExpert,
  chatWithExpertStream,
  compressImageForLlmVision,
  type AiOptions,
  type ChatMsg,
} from '../services/ai'
import { getPlantIdEnvKey, identifyPlantWithPlantId } from '../services/plantIdIdentify'
import type { ExpertRuntime } from '../services/expertRuntime'

/** 一次带图请求所需入参（与原专家面板一致，抽成「技能」便于复用） */
export type PlantVisionSkillRequest = {
  messages: ChatMsg[]
  /** base64 片段或完整 data URL */
  imageBase64: string
  imageMime?: string
  runtime: ExpertRuntime
  /** 若提供：智谱识图走流式输出 */
  onAssistantDelta?: (chunk: string) => void
}

/** UI 中与兜底正文分段一致（用于拆分展示样式） */
export const PLANT_ID_REPLY_HEADLINE = '以下为 Plant.id（Kindwise）物种识别兜底结果：'

/**
 * 植物专家 **视觉技能**：当前仅智谱线路支持多模态；DeepSeek 会在 `chatWithExpert` 内报错。
 * 内部走 `chatWithExpert`（压缩图、智谱多模态按官方顺序 text+image data URL、同源代理等）。
 *
 * 若智谱请求失败且配置了 `VITE_PLANT_ID_API_KEY`：仅当 `VITE_PLANT_ID_FALLBACK_ALWAYS=true` 时再尝试 Plant.id 兜底。
 */
export async function runPlantVisionSkill(req: PlantVisionSkillRequest): Promise<string> {
  const options: AiOptions = {
    imageBase64: req.imageBase64,
    imageMime: req.imageMime,
  }
  try {
    if (req.onAssistantDelta) {
      return await chatWithExpertStream(
        req.messages,
        options,
        req.runtime,
        req.onAssistantDelta,
      )
    }
    return await chatWithExpert(req.messages, options, req.runtime)
  } catch (llmErr) {
    const plantKey = getPlantIdEnvKey()
    const fallbackAlways = import.meta.env.VITE_PLANT_ID_FALLBACK_ALWAYS === 'true'
    if (!plantKey || !fallbackAlways) throw llmErr
    try {
      const mime = req.imageMime || 'image/jpeg'
      const jpegDataUrl = await compressImageForLlmVision(req.imageBase64, mime)
      const plantText = await identifyPlantWithPlantId(jpegDataUrl, plantKey)
      const origMsg = llmErr instanceof Error ? llmErr.message : String(llmErr)
      const hint = origMsg.length > 200 ? `${origMsg.slice(0, 200)}…` : origMsg
      return [`（大模型识图不可用或未成功：${hint}）`, '', PLANT_ID_REPLY_HEADLINE, '', plantText].join('\n')
    } catch {
      throw llmErr
    }
  }
}
