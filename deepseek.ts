/**
 * DeepSeek OpenAI 兼容 Chat Completions（官方：https://api.deepseek.com ）
 */
import type { DeepSeekSettingsState } from '../types/llmAppSettings'
import { resolveLlmFetchUrl } from '../utils/llmDevProxy'
import { readSseChatContentDeltas } from '../utils/openAiSseStream'

export const DEEPSEEK_DEFAULT_CHAT_COMPLETIONS = 'https://api.deepseek.com/chat/completions'

export const DEEPSEEK_DEFAULT_MODEL = 'deepseek-chat'

export type DeepSeekRuntimeConfig = {
  apiKey: string
  model: string
  chatUrl: string
}

/** 规范为以 …/chat/completions 结尾的 URL */
export function ensureDeepSeekChatUrl(input: string, fallback: string): string {
  const t = input.trim()
  if (!t) return fallback
  try {
    const u = new URL(t)
    const path = u.pathname.replace(/\/+$/, '')
    if (path.endsWith('/chat/completions')) return `${u.origin}${path}${u.search}`
    const base = path === '' || path === '/' ? '' : path
    u.pathname = `${base}/chat/completions`.replace(/\/+/g, '/')
    if (!u.pathname.startsWith('/')) u.pathname = '/' + u.pathname
    return `${u.origin}${u.pathname}${u.search}`
  } catch {
    return fallback
  }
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

function parseErrorBody(text: string): string {
  let detail = text
  try {
    const j = JSON.parse(text) as {
      error?: { message?: string; code?: string }
      message?: string
    }
    detail = j.error?.message || j.error?.code || j.message || text
  } catch {
    /* ignore */
  }
  return detail
}

function normalizeOpenAiContent(raw: unknown): string {
  if (raw == null || raw === '') return ''
  if (typeof raw === 'string') return raw
  if (Array.isArray(raw)) {
    return raw
      .map((x: unknown) =>
        typeof x === 'object' && x !== null && 'text' in x
          ? String((x as { text?: string }).text ?? '')
          : typeof x === 'string'
            ? x
            : '',
      )
      .join('')
      .trim()
  }
  return ''
}

/**
 * 合并 DeepSeek 可能返回的 reasoning_content（推理模型等）
 */
function formatReply(message: { content?: unknown; reasoning_content?: unknown }): string {
  const reasoning =
    typeof message.reasoning_content === 'string' ? message.reasoning_content.trim() : ''
  const body = normalizeOpenAiContent(message.content)
  if (body) {
    if (reasoning) return `【推理过程】\n${reasoning}\n\n【回答】\n${body}`
    return body
  }
  if (reasoning) return `【推理过程】\n${reasoning}`
  throw new Error('DeepSeek 返回为空')
}

export function resolveDeepSeekRuntime(settings: DeepSeekSettingsState): DeepSeekRuntimeConfig {
  const apiKey =
    settings.apiKey.trim() ||
    (import.meta.env.VITE_DEEPSEEK_API_KEY as string | undefined)?.trim() ||
    ''
  let model =
    settings.model.trim() ||
    (import.meta.env.VITE_DEEPSEEK_MODEL as string | undefined)?.trim() ||
    DEEPSEEK_DEFAULT_MODEL
  const baseRaw =
    settings.baseUrl.trim() ||
    (import.meta.env.VITE_DEEPSEEK_API_URL as string | undefined)?.trim() ||
    ''

  if (!apiKey) {
    throw new Error(
      '未配置 DeepSeek API Key：请在「API 设置」填写，或在 .env.local 设置 VITE_DEEPSEEK_API_KEY。',
    )
  }

  const chatUrl = ensureDeepSeekChatUrl(
    baseRaw || DEEPSEEK_DEFAULT_CHAT_COMPLETIONS,
    DEEPSEEK_DEFAULT_CHAT_COMPLETIONS,
  )

  if (!model.trim()) model = DEEPSEEK_DEFAULT_MODEL

  return {
    apiKey: apiKey.trim(),
    model: model.trim(),
    chatUrl,
  }
}

export type DeepSeekPayloadMsg = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export async function deepseekChatCompletions(
  config: DeepSeekRuntimeConfig,
  messages: DeepSeekPayloadMsg[],
): Promise<string> {
  const fetchUrl = resolveLlmFetchUrl(config.chatUrl)
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.apiKey}`,
  } as const

  const res = await fetchWithRetry(fetchUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: false,
    }),
  })

  if (!res.ok) {
    const t = await res.text()
    throw new Error(`HTTP ${res.status}: ${parseErrorBody(t)}`)
  }

  const bodyText = await res.text()
  let data: { choices?: Array<{ message?: { content?: unknown; reasoning_content?: unknown } }> }
  try {
    data = JSON.parse(bodyText) as {
      choices?: Array<{ message?: { content?: unknown; reasoning_content?: unknown } }>
    }
  } catch {
    throw new Error(
      `DeepSeek 响应不是合法 JSON。前 240 字：${bodyText.slice(0, 240)}`,
    )
  }
  const message = data.choices?.[0]?.message
  if (!message) throw new Error('DeepSeek 返回缺少 choices[0].message')
  return formatReply(message)
}

/** 流式 chat/completions：SSE 增量回调正文（delta.content）；若上游返回整段 JSON 则一次性回调。 */
export async function deepseekChatCompletionsStream(
  config: DeepSeekRuntimeConfig,
  messages: DeepSeekPayloadMsg[],
  onDelta: (text: string) => void,
): Promise<string> {
  const fetchUrl = resolveLlmFetchUrl(config.chatUrl)
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.apiKey}`,
    Accept: 'text/event-stream',
  } as const

  const res = await fetchWithRetry(fetchUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: true,
    }),
  })

  if (!res.ok) {
    const t = await res.text()
    throw new Error(`HTTP ${res.status}: ${parseErrorBody(t)}`)
  }

  let acc = ''
  const feed = (s: string) => {
    acc += s
    onDelta(s)
  }

  const ct = (res.headers.get('content-type') || '').toLowerCase()
  if (ct.includes('application/json')) {
    const bodyText = await res.text()
    let data: { choices?: Array<{ message?: { content?: unknown; reasoning_content?: unknown } }> }
    try {
      data = JSON.parse(bodyText) as {
        choices?: Array<{ message?: { content?: unknown; reasoning_content?: unknown } }>
      }
    } catch {
      throw new Error(
        `DeepSeek 响应不是合法 JSON。前 240 字：${bodyText.slice(0, 240)}`,
      )
    }
    const message = data.choices?.[0]?.message
    if (!message) throw new Error('DeepSeek 返回缺少 choices[0].message')
    const full = formatReply(message)
    if (full) feed(full)
    if (!acc.trim()) throw new Error('DeepSeek 返回为空')
    return acc
  }

  await readSseChatContentDeltas(res.body, feed)
  if (!acc.trim()) {
    throw new Error('DeepSeek 流式结束但未收到可见正文，请重试。')
  }
  return acc
}
