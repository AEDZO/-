import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { resolvePublicAssetUrl } from '../utils/publicAssetUrl'

/** 登录背景图：替换 public/login-bg.png 即可换图 */
const LOGIN_BG = 'login-bg.png'

export function Login() {
  const { loginWithWeChat, token } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (token) navigate('/browse', { replace: true })
  }, [token, navigate])

  return (
    <div className="login">
      <div className="login__bg" aria-hidden>
        <img
          className="login__bg-img"
          src={resolvePublicAssetUrl(LOGIN_BG)}
          alt=""
          decoding="async"
          fetchPriority="high"
        />
      </div>
      <div className="login__scrim" />
      <div className="login__content">
        <p className="login__badge">宁夏 · AI 种植市场</p>
        <h1 className="login__title">植予</h1>
        <p className="login__subtitle">遇见每一种适合这片土地的生命</p>
        <button
          type="button"
          className="login__wx"
          onClick={() => void loginWithWeChat().then(() => navigate('/browse'))}
        >
          <span className="login__wx-icon" aria-hidden />
          微信一键登录
        </button>
        <p className="login__hint">演示模式：点击即可进入应用（正式版接入微信开放平台）</p>
      </div>
    </div>
  )
}
