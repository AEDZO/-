import type { IncomingMessage, ServerResponse } from 'node:http'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { Plugin } from 'vite'

/** 允许通过开发/预览服务器转发请求的上游域名（与 src/utils/llmDevProxy.ts 一致） */
function isAllowedUpstreamHost(hostname: string): boolean {
  return (
    hostname.endsWith('.bigmodel.cn') ||
    hostname === 'api.plant.id' ||
    hostname === 'api.deepseek.com'
  )
}

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (c: Buffer | string) => {
      chunks.push(typeof c === 'string' ? Buffer.from(c) : c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

/** dev / vite preview：同源 `/__llm/*` → 转发 HTTPS，避免浏览器 CORS「Failed to fetch」 */
export function llmDevProxyPlugin(): Plugin {
  const attach = (
    middlewares: { use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void },
  ) => {
    middlewares.use((req, res, next) => {
      void handleDevProxy(req as IncomingMessage, res as ServerResponse, next)
    })
  }
  return {
    name: 'llm-dev-proxy',
    configureServer(server) {
      attach(server.middlewares)
    },
    configurePreviewServer(server) {
      attach(server.middlewares)
    },
  }
}

async function handleDevProxy(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): Promise<void> {
  const raw = req.url ?? ''
  if (!raw.startsWith('/__llm/')) {
    next()
    return
  }

  try {
    const pathOnly = raw.split('?')[0]
    const query = raw.includes('?') ? raw.slice(raw.indexOf('?')) : ''
    const tail = pathOnly.replace(/^\/__llm\//, '')
    const slash = tail.indexOf('/')
    if (slash <= 0) {
      res.statusCode = 400
      res.end('Bad LLM proxy path')
      return
    }
    const hostname = tail.slice(0, slash)
    const upstreamPath = `${tail.slice(slash)}${query}`

    if (!isAllowedUpstreamHost(hostname)) {
      res.statusCode = 403
      res.end('LLM proxy: hostname not allowed')
      return
    }

    const bodyBuf =
      req.method === 'GET' || req.method === 'HEAD' ? undefined : await readBody(req)

    const upstreamUrl = `https://${hostname}${upstreamPath}`

    const headers = new Headers()
    /** Node fetch 会解压 gzip 体；若仍转发 Content-Encoding/Length，浏览器可能解析失败 */
    headers.set('Accept-Encoding', 'identity')
    const auth = req.headers.authorization
    if (typeof auth === 'string') headers.set('authorization', auth)
    const plantKey =
      typeof req.headers['api-key'] === 'string'
        ? req.headers['api-key']
        : typeof req.headers['Api-Key'] === 'string'
          ? (req.headers['Api-Key'] as string)
          : ''
    if (plantKey && hostname === 'api.plant.id') headers.set('Api-Key', plantKey)
    const ct = req.headers['content-type']
    if (typeof ct === 'string') headers.set('content-type', ct)
    const accept = req.headers.accept
    if (typeof accept === 'string') headers.set('accept', accept)

    const upstreamSignal =
      typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(180_000)
        : undefined

    const r = await fetch(upstreamUrl, {
      method: req.method ?? 'POST',
      headers,
      body: bodyBuf?.length ? bodyBuf : undefined,
      signal: upstreamSignal,
    })

    res.statusCode = r.status
    r.headers.forEach((value, key) => {
      const kl = key.toLowerCase()
      if (
        kl === 'transfer-encoding' ||
        kl === 'connection' ||
        kl === 'keep-alive' ||
        kl === 'content-encoding' ||
        kl === 'content-length'
      ) {
        return
      }
      res.setHeader(key, value)
    })
    if (!r.body) {
      res.end()
      return
    }
    try {
      await pipeline(Readable.fromWeb(r.body as import('stream/web').ReadableStream), res)
    } catch (pipeErr) {
      if (!res.writableEnded) {
        console.error('[llm-dev-proxy] stream pipeline', pipeErr)
        if (!res.headersSent) res.statusCode = 502
        res.end()
      }
    }
  } catch (e) {
    console.error('[llm-dev-proxy]', e)
    if (!res.headersSent) {
      res.statusCode = 502
      res.end(e instanceof Error ? e.message : String(e))
    }
  }
}
