/**
 * LLM / Plant.id 走同源 `/__llm/` 转发时的运行环境自检（需在 http(s):// 且未强制直连）。
 */
export function getLlmRelayContextHint(): string | undefined {
  if (typeof window === 'undefined') return undefined
  const { protocol } = window.location
  if (protocol === 'file:') {
    return '【先做这一步】检测到用「本地文件(file://)」打开——没有开发服务器，`/__llm/` 转发不存在。请到项目根执行 npm run dev，再用终端里显示的 http://localhost:{端口}/ 访问。'
  }
  if (protocol !== 'http:' && protocol !== 'https:') {
    return `【先做这一步】当前页面协议为 ${protocol}：请改用 npm run dev / npm run preview 提供的 http/https 地址打开。`
  }
  if (import.meta.env.VITE_LLM_DIRECT_URL === 'true') {
    return '【环境】VITE_LLM_DIRECT_URL=true：浏览器会直连上游域名，易出现跨域 Failed to fetch。请删除该行或改为 false，保存并重启 npm run dev；再在开发者工具 Network 中确认 Chat 请求形如 /__llm/open.bigmodel.cn/… 或 /__llm/api.deepseek.com/…，而非完整 https:// 上游 URL。'
  }
  return undefined
}
