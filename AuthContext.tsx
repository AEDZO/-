import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const STORAGE_KEY = 'zhiyu_auth'

type AuthState = {
  token: string | null
  loginWithWeChat: () => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null,
  )

  const loginWithWeChat = useCallback(async () => {
    // 生产环境请对接微信开放平台 OAuth：授权后把 code 换 token
    await new Promise((r) => setTimeout(r, 500))
    const t = `wechat_${Date.now()}`
    localStorage.setItem(STORAGE_KEY, t)
    setToken(t)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setToken(null)
  }, [])

  const value = useMemo(
    () => ({ token, loginWithWeChat, logout }),
    [token, loginWithWeChat, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Hook lives beside Provider — acceptable for react-refresh */
// eslint-disable-next-line react-refresh/only-export-components -- hook paired with Provider
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
