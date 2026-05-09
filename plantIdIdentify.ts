/**
 * Plant.id（Kindwise）物种识别兜底。
 * 请求格式参阅官方示例：{@link https://github.com/flowerchecker/plant-id-examples}
 */

import { resolvePlantIdFetchUrl } from '../utils/llmDevProxy'

const IDENTIFY_ENDPOINT =
  'https://api.plant.id/v3/identification?details=url,common_names,description,taxonomy'

type Suggestion = {
  name?: string
  probability?: number
  details?: {
    common_names?: string[]
    taxonomy?: Partial<Record<string, string>>
    description?: { value?: string }
    url?: string
  }
}

type IdentifyResponseBody = {
  result?: {
    is_plant?: { binary?: boolean }
    classification?: { suggestions?: Suggestion[] }
  }
}

function stripDataUrlToRawBase64(input: string): string {
  const marker = 'base64,'
  const i = input.indexOf(marker)
  if (i >= 0) return input.slice(i + marker.length)
  return input.replace(/\s/g, '')
}

function taxonomyLine(tx: Partial<Record<string, string>> | undefined): string {
  if (!tx) return ''
  const parts = ['kingdom', 'phylum', 'class', 'order', 'family', 'genus'] as const
  const bits = parts.map((k) => tx[k]).filter((v): v is string => Boolean(v?.trim()))
  return bits.join(' → ')
}

function formatSuggestions(body: IdentifyResponseBody): string {
  const r = body.result
  if (!r) return 'Plant.id：未返回有效结果。'

  if (r.is_plant?.binary === false) {
    return [
      'Plant.id 判断：画面中可能不是植物主体。',
      '建议：截取以茎叶花果为主的清晰特写，或减少无关背景。',
      '',
      '数据来源：Plant.id API（Kindwise）。',
    ].join('\n')
  }

  const list = r.classification?.suggestions ?? []
  if (!list.length) {
    return 'Plant.id：未给出物种候选列表，请换一张更清晰的照片并重试。\n数据来源：Plant.id API（Kindwise）。'
  }

  const lines: string[] = []
  lines.push(
    '（本条由 Plant.id 识别服务兜底生成，可作参考；病害诊断与农药使用请咨询本地农技或专业机构。）',
  )
  lines.push('')

  list.slice(0, 8).forEach((s, idx) => {
    const pct =
      typeof s.probability === 'number' ? (s.probability * 100).toFixed(1) : '?'
    const sci = typeof s.name === 'string' ? s.name.trim() : '未知学名'
    const common = (s.details?.common_names ?? []).join('、').trim()
    const tax = taxonomyLine(s.details?.taxonomy)
    lines.push(`${idx + 1}. 【${sci}】 相似度 ${pct}%${common ? ` · 俗名：${common}` : ''}`)
    if (tax) lines.push(`   分类：${tax}`)
    const desc = s.details?.description?.value?.trim()
    if (desc) lines.push(`   简述：${desc.slice(0, 500)}${desc.length > 500 ? '…' : ''}`)
    const url = s.details?.url
    if (url) lines.push(`   参考：${url}`)
    lines.push('')
  })

  lines.push(
    '',
    '—',
    '说明：当你在「对话模型」里选用的线路不支持多模态识图，或未正确配置密钥时，若已在项目根 `.env.local` 中配置了 `VITE_PLANT_ID_API_KEY`，将自动使用 Plant.id 提供物种候选。',
  )

  return lines.join('\n')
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

/**
 * @param compressedDataUrl JPEG data URL（与发往大模型的图一致）
 */
export async function identifyPlantWithPlantId(
  compressedDataUrl: string,
  apiKey: string,
): Promise<string> {
  const trimmed = apiKey.trim()
  if (!trimmed) throw new Error('Plant.id Api Key 为空')

  const rawB64 = stripDataUrlToRawBase64(compressedDataUrl)

  const url = resolvePlantIdFetchUrl(IDENTIFY_ENDPOINT)
  const res = await fetchWithRetry(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Api-Key': trimmed,
    },
    body: JSON.stringify({ images: [rawB64] }),
  })

  const text = await res.text()
  if (!res.ok) {
    throw new Error(`Plant.id HTTP ${res.status}: ${text.slice(0, 400)}`)
  }

  let body: IdentifyResponseBody
  try {
    body = JSON.parse(text) as IdentifyResponseBody
  } catch {
    throw new Error(`Plant.id 返回非 JSON：${text.slice(0, 200)}`)
  }

  return formatSuggestions(body)
}

export function getPlantIdEnvKey(): string | undefined {
  const v = import.meta.env.VITE_PLANT_ID_API_KEY
  return typeof v === 'string' && v.trim() ? v.trim() : undefined
}
