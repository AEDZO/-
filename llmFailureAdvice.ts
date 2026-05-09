/**
 * 专家面板调用失败时的可读排查说明（按错误类型追加针对性条目，避免重复堆砌）。
 */

import { getLlmRelayContextHint } from './llmFetchEnv'

export function formatExpertCallFailure(errorMessage: string): string {
  const raw = errorMessage.trim()
  const lower = raw.toLowerCase()

  const lines: string[] = [`调用失败：${raw}`, '', '可按下面逐项自查：']

  let n = 1
  const add = (text: string) => {
    lines.push(`${n}. ${text}`)
    n += 1
  }

  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('load failed') ||
    lower.includes('network request failed') ||
    lower.includes('aborted') ||
    lower.includes('the operation was aborted')
  ) {
    const envHint = getLlmRelayContextHint()
    const networkBlock = [
      '网络 / 跨域（Failed to fetch 多半是浏览器拦截或未走到本地代理）：',
      '　① 在项目根目录执行 npm run dev（或 npm run preview），用浏览器打开终端里显示的 http://localhost:端口；不要用「双击打开磁盘里的 dist/index.html」。',
      '　② F12 → Network：发起对话时请求 URL 应以「当前站点域名 + /__llm/」开头（同源转发）。若仍是完整 https://open.bigmodel.cn 或 https://api.deepseek.com，说明走了直连，易被跨域拦截。',
      '　③ 检查 .env、.env.local 是否设置了 VITE_LLM_DIRECT_URL=true；若有请删除该行或改为 false，保存后重启 dev。',
      '　④ VPN、抓包代理、公司网关有时会拦截 localhost；可先关闭 VPN / 系统代理后再试。',
      '　⑤ 部署到线上静态托管（仅 HTML/CSS/JS）时，浏览器仍会请求当前域名下的 /__llm/…，必须用 Nginx/Caddy 配置反向代理；可复制仓库内 deploy/llm-proxy.nginx.example.conf。',
    ].join('\n')
    add(envHint ? `${envHint}\n\n${networkBlock}` : networkBlock)
  }

  if (/http\s*401|http\s*403|未授权|invalid.*api|incorrect.*api|authentication/i.test(raw)) {
    add(
      '密钥：打开「API 设置」核对当前线路的 API Key（智谱或 DeepSeek）；若使用 .env.local，修改 VITE_ZHIPU_API_KEY / VITE_DEEPSEEK_API_KEY 后需重启 npm run dev。',
    )
  }

  if (/http\s*402|429|余额|billing|quota|限流|rate/i.test(raw)) {
    add('计费 / 限流：到对应平台（智谱 / DeepSeek）查看余额、RPM/QPM 限制及模型是否已开通。')
  }

  if (/http\s*400|invalid|不支持|parameter|multimodal|image|格式|bad request/i.test(raw)) {
    add(
      '模型 / 参数：若当前为智谱且带图，需多模态模型（如 glm-4.6v）；DeepSeek 线路不支持图片。另检查控制台模型名是否拼写正确。',
    )
  }

  if (/未配置.*api\s*key|api key/i.test(lower) && /填写|配置/.test(raw)) {
    add('未配置密钥：在「API 设置」填写当前线路所需的 API Key，或在 .env.local 写入 VITE_ZHIPU_API_KEY / VITE_DEEPSEEK_API_KEY 后重启开发服务器。')
  }

  // 若没有命中任何专项提示，给一个通用兜底
  if (n === 1) {
    add('密钥与模型：在「API 设置」检查当前线路（智谱 / DeepSeek）、API Key 与模型名是否与各平台控制台一致。')
  }

  lines.push('')
  lines.push('入口：专家面板右上角「API 设置」。')

  return lines.join('\n')
}
