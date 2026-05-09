import { copyFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { llmDevProxyPlugin } from './vite.llm-proxy-plugin'

const __dirname = dirname(fileURLToPath(import.meta.url))

/** 与 `VITE_BASE` 一致；GitHub 项目页一般为 `/仓库名/` */
function normalizeViteBase(raw: string | undefined): string {
  if (raw == null || raw.trim() === '' || raw.trim() === '/') return '/'
  let t = raw.trim()
  if (!t.startsWith('/')) t = `/${t}`
  if (!t.endsWith('/')) t = `${t}/`
  return t
}

/** GitHub Pages 将 404 交给静态文件：复制 index 以支持 BrowserRouter 刷新 */
function ghPagesSpaFallbackPlugin(): Plugin {
  return {
    name: 'copy-index-to-404-for-gh-pages',
    closeBundle() {
      const distDir = resolve(__dirname, 'dist')
      const index = resolve(distDir, 'index.html')
      const fallback = resolve(distDir, '404.html')
      if (existsSync(index)) copyFileSync(index, fallback)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: normalizeViteBase(process.env.VITE_BASE),
  plugins: [react(), llmDevProxyPlugin(), ghPagesSpaFallbackPlugin()],
  server: {
    host: true,
  },
  /** 与开发环境同端口，书签可固定；含 LLM 同源代理（见 vite.llm-proxy-plugin） */
  preview: {
    host: true,
    port: 5173,
    strictPort: true,
  },
})
