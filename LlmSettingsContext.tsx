import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AppLlmSettings } from '../types/llmAppSettings'
import { APP_LLM_STORAGE_KEY, loadAppLlmSettingsFromStorage } from '../types/llmAppSettings'

type Ctx = {
  settings: AppLlmSettings
  setSettings: (
    s: AppLlmSettings | ((p: AppLlmSettings) => AppLlmSettings),
  ) => void
  save: (next: AppLlmSettings) => void
}

const LlmCtx = createContext<Ctx | null>(null)

export function LlmSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppLlmSettings>(loadAppLlmSettingsFromStorage)

  const save = useCallback((next: AppLlmSettings) => {
    setSettings(next)
    try {
      localStorage.setItem(APP_LLM_STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* ignore quota */
    }
  }, [])

  const value = useMemo(() => ({ settings, setSettings, save }), [settings, save])

  return <LlmCtx.Provider value={value}>{children}</LlmCtx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- hook colocated with provider
export function useLlmSettings() {
  const c = useContext(LlmCtx)
  if (!c) throw new Error('useLlmSettings needs LlmSettingsProvider')
  return c
}
