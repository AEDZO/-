/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ZHIPU_API_KEY?: string
  readonly VITE_ZHIPU_API_URL?: string
  readonly VITE_ZHIPU_MODEL?: string
  /** 发图时优先于界面「识图模型」；可与 VITE_ZHIPU_MODEL（文字）不同，例如 glm-4.6v */
  readonly VITE_ZHIPU_VISION_MODEL?: string
  /** 设为 false 则请求不带 thinking（纯文本默认开启；发图请求代码侧也会关闭） */
  readonly VITE_ZHIPU_THINKING?: string
  /** 设为 true 才把智谱 reasoning_content 拼进回复（默认关闭，只显示正文） */
  readonly VITE_ZHIPU_SHOW_REASONING?: string
  /** 直连 LLM 上游（默认走同源 /__llm/ 代理避免 CORS） */
  readonly VITE_LLM_DIRECT_URL?: string
  /** DeepSeek（与智谱在「API 设置」中二选一） */
  readonly VITE_DEEPSEEK_API_KEY?: string
  readonly VITE_DEEPSEEK_API_URL?: string
  readonly VITE_DEEPSEEK_MODEL?: string
  /** Kindwise Plant.id 物种识别兜底（发图失败时自动使用，见 plantIdIdentify.ts） */
  readonly VITE_PLANT_ID_API_KEY?: string
  /** 为 true 时智谱识图失败也会尝试 Plant.id */
  readonly VITE_PLANT_ID_FALLBACK_ALWAYS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
