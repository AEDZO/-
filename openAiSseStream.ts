/**
 * 解析 OpenAI 兼容 Chat Completions 的 SSE 流（data: {...} 行），只把正文 delta.content 交给回调（忽略 reasoning）。
 */

function deltaContentPiece(delta: { content?: unknown; reasoning_content?: unknown }): string {
  const c = delta.content
  if (c == null || c === '') return ''
  if (typeof c === 'string') return c
  if (Array.isArray(c)) {
    return c
      .map((x: unknown) =>
        typeof x === 'object' && x !== null && 'text' in x
          ? String((x as { text?: string }).text ?? '')
          : typeof x === 'string'
            ? x
            : '',
      )
      .join('')
  }
  return ''
}

/** 读取 fetch Response.body 中的 SSE，对每个正文增量调用 onDelta */
export async function readSseChatContentDeltas(
  body: ReadableStream<Uint8Array> | null,
  onDelta: (text: string) => void,
): Promise<void> {
  if (!body) throw new Error('响应无 body（无法流式读取）')
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let carry = ''

  const flushLine = (line: string) => {
    const s = line.trim()
    if (!s || s.startsWith(':')) return
    if (!s.startsWith('data:')) return
    const data = s.slice(5).trim()
    if (data === '[DONE]') return
    try {
      const j = JSON.parse(data) as {
        choices?: Array<{ delta?: { content?: unknown; reasoning_content?: unknown } }>
      }
      const delta = j.choices?.[0]?.delta
      if (!delta) return
      const piece = deltaContentPiece(delta)
      if (piece) onDelta(piece)
    } catch {
      /* 非 JSON 行忽略 */
    }
  }

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    carry += decoder.decode(value, { stream: true })
    const parts = carry.split(/\r?\n/)
    carry = parts.pop() ?? ''
    for (const line of parts) flushLine(line)
  }
  carry += decoder.decode()
  for (const line of carry.split(/\r?\n/)) flushLine(line)
}
