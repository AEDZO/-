import type { CSSProperties } from 'react'
import { resolvePublicAssetUrl } from '../utils/publicAssetUrl'

type Props = {
  imageUrl: string
  children: React.ReactNode
  overlay?: number
  /** 第二图层（照片）在 cover 下的对齐，竖图主页常用 center 38% */
  backgroundPosition?: string
}

export function PageBackground({
  imageUrl,
  children,
  overlay = 0.42,
  backgroundPosition,
}: Props) {
  const style: CSSProperties = {
    ['--bg-url' as string]: `url(${resolvePublicAssetUrl(imageUrl)})`,
    ['--bg-overlay' as string]: String(overlay),
    ...(backgroundPosition ? { ['--bg-pos' as string]: backgroundPosition } : {}),
  }

  return (
    <div className="page-bg" style={style}>
      <div className="page-bg__inner">{children}</div>
    </div>
  )
}
