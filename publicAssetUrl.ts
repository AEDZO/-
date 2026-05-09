/**
 * 将 `public/` 下的资源路径转为带 `import.meta.env.BASE_URL` 的绝对路径，
 * 以支持 GitHub Pages 等子路径部署（如 /repo/）。
 * 已是 http(s) 的外链则原样返回。
 */
export function resolvePublicAssetUrl(url: string): string {
  const t = url.trim()
  if (/^https?:\/\//i.test(t)) return t
  const path = t.startsWith('/') ? t.slice(1) : t
  const base = import.meta.env.BASE_URL
  return `${base}${path}`
}
