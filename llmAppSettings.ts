/**
 * 应用级 LLM 配置：智谱与 DeepSeek 二选一（`provider`），不会混用。
 */
import {
  emptyZhipuSettings,
  normalizeZhipuSettings,
  parseZhipuSettingsJson,
  type ZhipuSettingsState,
} from './zhipuSettings'

export type LlmProviderId = 'zhipu' | 'deepseek'

export type DeepSeekSettingsState = {
  apiKey: string
  model: string
  /** 可空则用默认完整 chat/completions URL */
  baseUrl: string
}

export type AppLlmSettings = {
  provider: LlmProviderId
  zhipu: ZhipuSettingsState
  deepseek: DeepSeekSettingsState
}

export const APP_LLM_STORAGE_KEY = 'zhiyu_llm_app_v1'

/** 仅智谱扁平配置的旧版 localStorage key（迁移读一次） */
const LEGACY_ZHIPU_ONLY_KEY = 'zhiyu_zhipu_settings_v1'
const LEGACY_V3 = 'zhiyu_llm_settings_v3'
const LEGACY_V2 = 'zhiyu_llm_settings_v2'

export function emptyDeepSeekSettings(): DeepSeekSettingsState {
  return { apiKey: '', model: '', baseUrl: '' }
}

export function emptyAppLlmSettings(): AppLlmSettings {
  return {
    provider: 'zhipu',
    zhipu: emptyZhipuSettings(),
    deepseek: emptyDeepSeekSettings(),
  }
}

export function normalizeDeepSeekSettings(raw: unknown): DeepSeekSettingsState {
  const e = emptyDeepSeekSettings()
  if (!raw || typeof raw !== 'object') return e
  const o = raw as Record<string, unknown>
  return {
    apiKey: typeof o.apiKey === 'string' ? o.apiKey : '',
    model: typeof o.model === 'string' ? o.model : '',
    baseUrl: typeof o.baseUrl === 'string' ? o.baseUrl : '',
  }
}

export function normalizeAppLlmSettings(raw: unknown): AppLlmSettings {
  const e = emptyAppLlmSettings()
  if (!raw || typeof raw !== 'object') return e
  const o = raw as Record<string, unknown>

  if (o.provider === 'deepseek' || o.provider === 'zhipu') {
    return {
      provider: o.provider,
      zhipu: normalizeZhipuSettings(o.zhipu),
      deepseek: normalizeDeepSeekSettings(o.deepseek),
    }
  }

  if (
    typeof o.zhipu !== 'object' &&
    ('apiKey' in o || 'model' in o || 'baseUrl' in o || 'visionModel' in o)
  ) {
    return { ...e, provider: 'zhipu', zhipu: normalizeZhipuSettings(o) }
  }

  return e
}

function tryMigrateLegacyZhipuOnly(): AppLlmSettings | null {
  try {
    const legacy = localStorage.getItem(LEGACY_ZHIPU_ONLY_KEY)
    if (legacy) {
      const z = parseZhipuSettingsJson(legacy)
      return { ...emptyAppLlmSettings(), provider: 'zhipu', zhipu: z }
    }
  } catch {
    /* ignore */
  }
  for (const key of [LEGACY_V3, LEGACY_V2]) {
    try {
      const legacy = localStorage.getItem(key)
      if (legacy) {
        const z = parseZhipuSettingsJson(legacy)
        return { ...emptyAppLlmSettings(), provider: 'zhipu', zhipu: z }
      }
    } catch {
      /* ignore */
    }
  }
  return null
}

export function loadAppLlmSettingsFromStorage(): AppLlmSettings {
  try {
    const raw = localStorage.getItem(APP_LLM_STORAGE_KEY)
    if (raw) return normalizeAppLlmSettings(JSON.parse(raw) as unknown)
  } catch {
    /* ignore */
  }
  return tryMigrateLegacyZhipuOnly() ?? emptyAppLlmSettings()
}
