/** 浏览器内保存的智谱配置（扁平结构，与旧版 keys.models.baseUrls 脱钩） */

/** 文档中标注为纯文本的档位不能用于 image_url */
export const ZHIPU_TEXT_ONLY_MODEL_IDS = new Set(
  ['glm-4-flash', 'glm-4-air', 'glm-4-airx', 'glm-4-air-250414', 'glm-4-air-250614'].map((s) =>
    s.toLowerCase(),
  ),
)

export type ZhipuSettingsState = {
  apiKey: string
  model: string
  /** 可为空则用默认；可填根地址或完整 chat/completions URL */
  baseUrl: string
  /**
   * 识图/多模态专用模型编码；留空则：若「模型名」本身像多模态则用其值，否则用 ZHIPU_DEFAULT_VISION_MODEL
   */
  visionModel: string
}

export const ZHIPU_DEFAULT_CHAT_COMPLETIONS =
  'https://open.bigmodel.cn/api/paas/v4/chat/completions'

/** 与 docs.bigmodel.cn OpenAI 兼容示例一致；未开通可改 glm-4.6v（多模态）等 */
export const ZHIPU_DEFAULT_MODEL = 'glm-5.1'

/** 官方识图示例多模态编码；对话用 glm-5.1 时发图会自动切到此模型 */
export const ZHIPU_DEFAULT_VISION_MODEL = 'glm-4.6v'

export function isLikelyZhipuVisionModel(modelId: string): boolean {
  const m = modelId.trim().toLowerCase()
  if (!m || ZHIPU_TEXT_ONLY_MODEL_IDS.has(m)) return false
  if (m.includes('vision') || m.includes('vlm') || m.includes('multimodal')) return true
  if (/\d+v(?:[^a-z0-9]|$)/.test(m)) return true
  if (m.includes('glm-4v') || m.includes('glm-5v')) return true
  return false
}

/**
 * 合并设置与 .env（VITE_ZHIPU_VISION_MODEL）；决定带图请求的 model 字段。
 */
export function resolveVisionChatModel(
  settings: ZhipuSettingsState,
  dialogueModel: string,
): string {
  const explicit =
    settings.visionModel?.trim() ||
    (import.meta.env.VITE_ZHIPU_VISION_MODEL as string | undefined)?.trim() ||
    ''
  if (explicit) return explicit
  const d = dialogueModel.trim()
  if (isLikelyZhipuVisionModel(d)) return d
  return ZHIPU_DEFAULT_VISION_MODEL
}

export const ZHIPU_UI_LEGEND = '智谱（GLM）'

export const STORAGE_KEY = 'zhiyu_zhipu_settings_v1'

const LEGACY_V3 = 'zhiyu_llm_settings_v3'
const LEGACY_V2 = 'zhiyu_llm_settings_v2'

export function emptyZhipuSettings(): ZhipuSettingsState {
  return { apiKey: '', model: '', baseUrl: '', visionModel: '' }
}

function fromNestedLegacy(o: Record<string, unknown>): ZhipuSettingsState {
  const keys = o.keys as Record<string, unknown> | undefined
  const models = o.models as Record<string, unknown> | undefined
  const baseUrls = o.baseUrls as Record<string, unknown> | undefined
  return {
    apiKey: typeof keys?.zhipu === 'string' ? keys.zhipu : '',
    model: typeof models?.zhipu === 'string' ? models.zhipu : '',
    baseUrl: typeof baseUrls?.zhipu === 'string' ? baseUrls.zhipu : '',
    visionModel: '',
  }
}

/** 从任意历史 JSON 恢复为扁平结构 */
export function normalizeZhipuSettings(raw: unknown): ZhipuSettingsState {
  const e = emptyZhipuSettings()
  if (!raw || typeof raw !== 'object') return e
  const o = raw as Record<string, unknown>
  const keys = o.keys
  if (keys && typeof keys === 'object' && !Array.isArray(keys) && 'zhipu' in keys) {
    return fromNestedLegacy(o)
  }
  return {
    apiKey: typeof o.apiKey === 'string' ? o.apiKey : '',
    model: typeof o.model === 'string' ? o.model : '',
    baseUrl: typeof o.baseUrl === 'string' ? o.baseUrl : '',
    visionModel: typeof o.visionModel === 'string' ? o.visionModel : '',
  }
}

export function parseZhipuSettingsJson(raw: string): ZhipuSettingsState {
  const parsed: unknown = JSON.parse(raw)
  return normalizeZhipuSettings(parsed)
}

/** 首次加载：v1 → 旧 v3/v2 嵌套结构迁移一次并写入新 key */
export function loadZhipuSettingsFromStorage(): ZhipuSettingsState {
  try {
    const v1 = localStorage.getItem(STORAGE_KEY)
    if (v1) return parseZhipuSettingsJson(v1)
    for (const legacyKey of [LEGACY_V3, LEGACY_V2]) {
      const legacy = localStorage.getItem(legacyKey)
      if (legacy) {
        const migrated = parseZhipuSettingsJson(legacy)
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
        } catch {
          /* ignore */
        }
        return migrated
      }
    }
    return emptyZhipuSettings()
  } catch {
    return emptyZhipuSettings()
  }
}
