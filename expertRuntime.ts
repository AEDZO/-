import type { AppLlmSettings } from '../types/llmAppSettings'
import type { DeepSeekRuntimeConfig } from './deepseek'
import { resolveDeepSeekRuntime } from './deepseek'
import type { ZhipuRuntimeConfig } from './zhipu'
import { resolveZhipuRuntime } from './zhipu'

/** 专家对话运行时：同一时间只有一种 provider，与 AppLlmSettings.provider 一致 */
export type ExpertRuntime =
  | { provider: 'zhipu'; zhipu: ZhipuRuntimeConfig }
  | { provider: 'deepseek'; deepseek: DeepSeekRuntimeConfig }

export function resolveExpertRuntime(settings: AppLlmSettings): ExpertRuntime {
  if (settings.provider === 'deepseek') {
    return { provider: 'deepseek', deepseek: resolveDeepSeekRuntime(settings.deepseek) }
  }
  return { provider: 'zhipu', zhipu: resolveZhipuRuntime(settings.zhipu) }
}
