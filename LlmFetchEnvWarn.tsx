import { useEffect } from 'react'
import { getLlmRelayContextHint } from '../utils/llmFetchEnv'

/** 在控制台额外提示 `/__llm/` 环境与 `file://`（与 Failed to fetch 排查一致） */
export function LlmFetchEnvWarn() {
  useEffect(() => {
    const h = getLlmRelayContextHint()
    if (h) console.warn('[植予对话代理]', h)
  }, [])
  return null
}
