/**
 * 智谱开放平台 OpenAI 兼容 Chat Completions（仅此处发起请求，便于排查）。
 * 文档：https://docs.bigmodel.cn/cn/guide/develop/openai/introduction
 * 路径：POST /api/paas/v4/chat/completions（完整 URL 见 ZHIPU_DEFAULT_CHAT_COMPLETIONS）。
 */
import { resolveLlmFetchUrl } from '../utils/llmDevProxy'
import { readSseChatContentDeltas } from '../utils/openAiSseStream'
import type { ZhipuSettingsState } from '../types/zhipuSettings'
import {
  ZHIPU_DEFAULT_CHAT_COMPLETIONS,
  ZHIPU_DEFAULT_MODEL,
  resolveVisionChatModel,
} from '../types/zhipuSettings'

export type ZhipuRuntimeConfig = {
  apiKey: string
  model: string
  /** 已规范化为含 …/chat/completions 的完整 URL */
  chatUrl: string
  /** 带 image_url 的请求使用此 model（可与纯文本 model 不同，例如 glm-5.1 + glm-4.6v） */
  visionChatModel: string
}

/**
 * 官方对话补全：POST `https://open.bigmodel.cn/api/paas/v4/chat/completions`
 *（OpenAPI servers: `https://open.bigmodel.cn/api/` + path `/paas/v4/chat/completions`）。
 * 仅填 `.../api/` 时若简单拼接会得到错误路径 `/api/chat/completions`，此处对官方域强制规范化。
 */
export function ensureChatCompletionsUrl(input: string, fallback: string): string {
  const canonical = fallback
  const t = input.trim()
  if (!t) return canonical
  try {
    const u = new URL(t)
    const host = u.hostname.toLowerCase()
    const isOfficial = host === 'open.bigmodel.cn' || host.endsWith('.bigmodel.cn')

    if (isOfficial) {
      const path = u.pathname.replace(/\/+$/, '')
      const ok = path.endsWith('/chat/completions') && path.includes('/paas/v4')
      if (ok) return `${u.origin}${path}${u.search}`
      return canonical
    }

    const path = u.pathname.replace(/\/$/, '') || '/'
    if (path.includes('chat/completions')) return `${u.origin}${path}${u.search}`
    u.pathname = `${path}/chat/completions`
    return `${u.origin}${u.pathname}${u.search}`
  } catch {
    return canonical
  }
}

/**
 * 合并界面 → 缺省读 .env（VITE_ZHIPU_*）；Key 会做 trim，避免首尾空格导致 401。
 */
export function resolveZhipuRuntime(settings: ZhipuSettingsState): ZhipuRuntimeConfig {
  const apiKey =
    settings.apiKey.trim() ||
    (import.meta.env.VITE_ZHIPU_API_KEY as string | undefined)?.trim() ||
    ''
  let model =
    settings.model.trim() ||
    (import.meta.env.VITE_ZHIPU_MODEL as string | undefined)?.trim() ||
    ZHIPU_DEFAULT_MODEL
  const baseRaw =
    settings.baseUrl.trim() ||
    (import.meta.env.VITE_ZHIPU_API_URL as string | undefined)?.trim() ||
    ''

  if (!apiKey) {
    throw new Error(
      '未配置智谱 API Key：请在「API 设置」填写，或在 .env.local 设置 VITE_ZHIPU_API_KEY。',
    )
  }

  const chatUrl = ensureChatCompletionsUrl(
    baseRaw || ZHIPU_DEFAULT_CHAT_COMPLETIONS,
    ZHIPU_DEFAULT_CHAT_COMPLETIONS,
  )

  if (!model.trim()) model = ZHIPU_DEFAULT_MODEL

  const dialogueModel = model.trim()
  return {
    apiKey: apiKey.trim(),
    model: dialogueModel,
    chatUrl,
    visionChatModel: resolveVisionChatModel(settings, dialogueModel),
  }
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

async function fetchWithRetry(url: string, init: RequestInit, retries = 2): Promise<Response> {
  let last: unknown
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, init)
      if (res.ok) return res
      if ([502, 503, 504].includes(res.status) && i < retries) {
        await new Promise((r) => setTimeout(r, 400 * (i + 1)))
        continue
      }
      return res
    } catch (e) {
      last = e
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 400 * (i + 1)))
        continue
      }
      throw e
    }
  }
  throw last instanceof Error ? last : new Error(String(last))
}

function parseZhipuErrorBody(text: string): string {
  let detail = text
  try {
    const j = JSON.parse(text) as {
      error?: { message?: string; code?: string }
      message?: string
      msg?: string
    }
    detail =
      j.error?.message ||
      j.error?.code ||
      j.message ||
      j.msg ||
      text
  } catch {
    /* ignore */
  }
  return detail
}

function messagesIncludeVision(messages: PayloadMsg[]): boolean {
  return messages.some((m) => {
    if (m.role !== 'user') return false
    if (typeof m.content === 'string') return false
    return m.content.some((p) => p.type === 'image_url')
  })
}

function normalizeOpenAiContent(raw: unknown): string {
  if (raw == null || raw === '') return ''
  if (typeof raw === 'string') return raw
  if (Array.isArray(raw)) {
    const joined = raw
      .map((x: unknown) =>
        typeof x === 'object' && x !== null && 'text' in x
          ? String((x as { text?: string }).text ?? '')
          : typeof x === 'string'
            ? x
            : '',
      )
      .join('')
    return joined.trim()
  }
  return ''
}

/** 只展示对用户可见的正文；reasoning_content 仅供接口内部，默认不拼接进回复（VITE_ZHIPU_SHOW_REASONING=true 才展示）。 */
function formatAssistantReply(
  message: { content?: unknown; reasoning_content?: unknown },
  showReasoning: boolean,
): string {
  const reasoning =
    typeof message.reasoning_content === 'string' ? message.reasoning_content.trim() : ''
  const body = normalizeOpenAiContent(message.content)
  if (body) {
    if (showReasoning && reasoning) {
      return `【思考过程】\n${reasoning}\n\n【回答】\n${body}`
    }
    return body
  }
  if (reasoning) {
    if (showReasoning) return `【思考过程】\n${reasoning}`
    throw new Error('智谱未返回可见正文，请重试或换一种问法。')
  }
  throw new Error('智谱返回为空（无 content 与 reasoning_content）')
}

function buildChatBody(messages: PayloadMsg[], model: string, withThinking: boolean, stream: boolean): string {
  const b: Record<string, unknown> = {
    model,
    messages,
    stream,
  }
  if (withThinking) {
    b.thinking = { type: 'enabled' }
  }
  return JSON.stringify(b)
}

/**
 * 调用智谱 chat/completions。
 * - 纯文本默认带 `thinking: { type: "enabled" }`（与官方 GLM-5.x 思考能力一致）；发图请求自动关闭，避免部分多模态接口 400。
 * - 若带思考首次返回 400，会自动重试一次不带 thinking。
 */
export async function zhipuChatCompletions(
  config: ZhipuRuntimeConfig,
  messages: PayloadMsg[],
): Promise<string> {
  const fetchUrl = resolveLlmFetchUrl(config.chatUrl)
  const showReasoning = import.meta.env.VITE_ZHIPU_SHOW_REASONING === 'true'
  const requestThinking =
    import.meta.env.VITE_ZHIPU_THINKING !== 'false' && !messagesIncludeVision(messages)

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.apiKey}`,
  } as const

  const withThinking = requestThinking
  let res = await fetchWithRetry(fetchUrl, {
    method: 'POST',
    headers,
    body: buildChatBody(messages, config.model, withThinking, false),
  })

  if (!res.ok) {
    const t = await res.text()
    if (withThinking && res.status === 400) {
      res = await fetchWithRetry(fetchUrl, {
        method: 'POST',
        headers,
        body: buildChatBody(messages, config.model, false, false),
      })
      if (!res.ok) {
        const t2 = await res.text()
        throw new Error(`HTTP ${res.status}: ${parseZhipuErrorBody(t2)}`)
      }
    } else {
      throw new Error(`HTTP ${res.status}: ${parseZhipuErrorBody(t)}`)
    }
  }

  const bodyText = await res.text()
  let data: {
    choices?: Array<{ message?: { content?: unknown; reasoning_content?: unknown } }>
  }
  try {
    data = JSON.parse(bodyText) as {
      choices?: Array<{ message?: { content?: unknown; reasoning_content?: unknown } }>
    }
  } catch {
    throw new Error(
      `智谱响应不是合法 JSON（可能是代理与压缩头不一致或网络插入了 HTML）。前 240 字：${bodyText.slice(0, 240)}`,
    )
  }
  const message = data.choices?.[0]?.message
  if (!message) throw new Error('智谱返回缺少 choices[0].message')
  return formatAssistantReply(message, showReasoning)
}

/**
 * 流式 chat/completions：按 SSE 增量回调正文（不展示 reasoning）。上游若返回整段 JSON，则一次性回调。
 */
export async function zhipuChatCompletionsStream(
  config: ZhipuRuntimeConfig,
  messages: PayloadMsg[],
  onDelta: (text: string) => void,
): Promise<string> {
  const fetchUrl = resolveLlmFetchUrl(config.chatUrl)
  const showReasoning = import.meta.env.VITE_ZHIPU_SHOW_REASONING === 'true'
  const requestThinking =
    import.meta.env.VITE_ZHIPU_THINKING !== 'false' && !messagesIncludeVision(messages)

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.apiKey}`,
    Accept: 'text/event-stream',
  } as const

  const doFetch = (withThinking: boolean) =>
    fetchWithRetry(fetchUrl, {
      method: 'POST',
      headers,
      body: buildChatBody(messages, config.model, withThinking, true),
    })

  let res = await doFetch(requestThinking)
  if (!res.ok && requestThinking && res.status === 400) {
    await res.text().catch(() => '')
    res = await doFetch(false)
  }
  if (!res.ok) {
    const t = await res.text()
    throw new Error(`HTTP ${res.status}: ${parseZhipuErrorBody(t)}`)
  }

  let acc = ''
  const feed = (s: string) => {
    acc += s
    onDelta(s)
  }

  const ct = (res.headers.get('content-type') || '').toLowerCase()
  if (ct.includes('application/json')) {
    const bodyText = await res.text()
    let data: {
      choices?: Array<{ message?: { content?: unknown; reasoning_content?: unknown } }>
    }
    try {
      data = JSON.parse(bodyText) as {
        choices?: Array<{ message?: { content?: unknown; reasoning_content?: unknown } }>
      }
    } catch {
      throw new Error(
        `智谱响应不是合法 JSON。前 240 字：${bodyText.slice(0, 240)}`,
      )
    }
    const message = data.choices?.[0]?.message
    if (!message) throw new Error('智谱返回缺少 choices[0].message')
    const full = formatAssistantReply(message, showReasoning)
    if (full) feed(full)
    if (!acc.trim()) throw new Error('智谱未返回可见正文，请重试。')
    return acc
  }

  await readSseChatContentDeltas(res.body, feed)
  if (!acc.trim()) {
    throw new Error('智谱流式结束但未收到可见正文，请重试。')
  }
  return acc
}
