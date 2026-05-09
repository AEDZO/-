/**
 * 是否应走同源 `/__llm/<hostname>/...`（由 Vite dev/preview 中间件转发），避免浏览器直连 API 域名触发 CORS。
 * 与 vite.llm-proxy-plugin.ts 中的允许列表保持一致。
 */
export function shouldProxyLlmHostname(hostname: string): boolean {
  return (
    hostname.endsWith('.bigmodel.cn') ||
    /** Plant.id（Kindwise）species ID，同源转发避免浏览器 CORS */
    hostname === 'api.plant.id' ||
    hostname === 'api.deepseek.com'
  )
}

/**
 * 将 Chat Completions 绝对 URL 换成同源路径；浏览器只访问本站，再由开发/预览服务器转发到上游 HTTPS。
 *
 * 设置 `VITE_LLM_DIRECT_URL=true` 时可强制直连（仅当上游明确允许浏览器跨域时使用）。
 */
export function resolveLlmFetchUrl(baseUrl: string): string {
  if (import.meta.env.VITE_LLM_DIRECT_URL === 'true') return baseUrl
  try {
    const u = new URL(baseUrl)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return baseUrl
    if (!shouldProxyLlmHostname(u.hostname)) return baseUrl
    return `/__llm/${u.hostname}${u.pathname}${u.search}`
  } catch {
    return baseUrl
  }
}

/** Plant.id 与 Chat Completions 使用同一 `/__llm/` 转发规则（见 vite.llm-proxy-plugin.ts） */
export function resolvePlantIdFetchUrl(url: string): string {
  return resolveLlmFetchUrl(url)
}
