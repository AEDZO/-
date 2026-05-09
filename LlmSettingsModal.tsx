import { useEffect, useRef, useState } from 'react'
import { useLlmSettings } from '../contexts/LlmSettingsContext'
import {
  DEEPSEEK_DEFAULT_CHAT_COMPLETIONS,
  DEEPSEEK_DEFAULT_MODEL,
} from '../services/deepseek'
import type { AppLlmSettings, LlmProviderId } from '../types/llmAppSettings'
import {
  ZHIPU_DEFAULT_CHAT_COMPLETIONS,
  ZHIPU_DEFAULT_MODEL,
  ZHIPU_DEFAULT_VISION_MODEL,
  ZHIPU_UI_LEGEND,
} from '../types/zhipuSettings'

type Props = {
  open: boolean
  onClose: () => void
}

export function LlmSettingsModal({ open, onClose }: Props) {
  const { settings, save } = useLlmSettings()
  const [draft, setDraft] = useState<AppLlmSettings>(settings)
  const prevOpenRef = useRef(false)

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setDraft(settings)
    }
    prevOpenRef.current = open
  }, [open, settings])

  if (!open) return null

  const onSave = () => {
    save(draft)
    onClose()
  }

  const setProvider = (provider: LlmProviderId) => {
    setDraft((d) => ({ ...d, provider }))
  }

  return (
    <div className="llm-settings-overlay" role="dialog" aria-modal="true" aria-labelledby="llm-settings-title">
      <div className="llm-settings-dialog">
        <div className="llm-settings-head">
          <h2 id="llm-settings-title">大模型 API 设置</h2>
          <button type="button" className="llm-settings-close" onClick={onClose} aria-label="关闭">
            ×
          </button>
        </div>
        <p className="llm-settings-hint">
          同一时间只使用下面选中的一条线路，对话与推理不会混用两家 API。未填项在运行时从 .env.local 读取对应{' '}
          <code>VITE_*</code>。开发环境下 Chat 请求会走同源 <code>/__llm/</code> 转发（除非设置{' '}
          <code>VITE_LLM_DIRECT_URL=true</code>）。
        </p>

        <fieldset className="llm-settings-provider llm-settings-provider--route">
          <legend>当前使用的线路（二选一）</legend>
          <div className="llm-settings-radios">
            <label className="llm-settings-radio">
              <input
                type="radio"
                name="llm-provider"
                checked={draft.provider === 'zhipu'}
                onChange={() => setProvider('zhipu')}
              />
              <span>智谱 GLM（支持发图识物）</span>
            </label>
            <label className="llm-settings-radio">
              <input
                type="radio"
                name="llm-provider"
                checked={draft.provider === 'deepseek'}
                onChange={() => setProvider('deepseek')}
              />
              <span>DeepSeek（仅文字对话）</span>
            </label>
          </div>
        </fieldset>

        <fieldset
          className="llm-settings-provider"
          disabled={draft.provider !== 'zhipu'}
          aria-disabled={draft.provider !== 'zhipu'}
        >
          <legend>{ZHIPU_UI_LEGEND}{draft.provider !== 'zhipu' ? '（未选用）' : ''}</legend>
          <p className="llm-settings-hint llm-settings-hint--nested">
            官方对话地址 <code>{ZHIPU_DEFAULT_CHAT_COMPLETIONS}</code>；仅填到 open 根路径时会自动规范为完整 chat/completions。
          </p>
          <p className="llm-settings-vision-tip">
            <strong>发图</strong>单独使用「识图模型」。留空时：对话模型像多模态则沿用，否则默认{' '}
            <code>{ZHIPU_DEFAULT_VISION_MODEL}</code>。
          </p>
          <label className="llm-settings-row">
            <span>API Key</span>
            <input
              type="password"
              autoComplete="off"
              placeholder="或 .env.local：VITE_ZHIPU_API_KEY"
              value={draft.zhipu.apiKey}
              onChange={(e) => setDraft((d) => ({ ...d, zhipu: { ...d.zhipu, apiKey: e.target.value } }))}
            />
          </label>
          <label className="llm-settings-row">
            <span>模型名</span>
            <input
              type="text"
              placeholder={ZHIPU_DEFAULT_MODEL}
              value={draft.zhipu.model}
              onChange={(e) => setDraft((d) => ({ ...d, zhipu: { ...d.zhipu, model: e.target.value } }))}
            />
          </label>
          <label className="llm-settings-row">
            <span>识图模型</span>
            <input
              type="text"
              placeholder={`可空，默认 ${ZHIPU_DEFAULT_VISION_MODEL}`}
              value={draft.zhipu.visionModel}
              onChange={(e) =>
                setDraft((d) => ({ ...d, zhipu: { ...d.zhipu, visionModel: e.target.value } }))
              }
            />
          </label>
          <label className="llm-settings-row">
            <span>API 地址</span>
            <input
              type="url"
              placeholder={ZHIPU_DEFAULT_CHAT_COMPLETIONS}
              value={draft.zhipu.baseUrl}
              onChange={(e) => setDraft((d) => ({ ...d, zhipu: { ...d.zhipu, baseUrl: e.target.value } }))}
            />
          </label>
        </fieldset>

        <fieldset
          className="llm-settings-provider"
          disabled={draft.provider !== 'deepseek'}
          aria-disabled={draft.provider !== 'deepseek'}
        >
          <legend>DeepSeek{draft.provider !== 'deepseek' ? '（未选用）' : ''}</legend>
          <p className="llm-settings-hint llm-settings-hint--nested">
            OpenAI 兼容地址 <code>{DEEPSEEK_DEFAULT_CHAT_COMPLETIONS}</code>。控制台见{' '}
            <a href="https://platform.deepseek.com" target="_blank" rel="noreferrer">
              platform.deepseek.com
            </a>
            。
          </p>
          <p className="llm-settings-vision-tip">
            DeepSeek 当前线路<strong>不支持</strong>上传/摄像头图片；需要识图请切换智谱。
          </p>
          <label className="llm-settings-row">
            <span>API Key</span>
            <input
              type="password"
              autoComplete="off"
              placeholder="或 .env.local：VITE_DEEPSEEK_API_KEY"
              value={draft.deepseek.apiKey}
              onChange={(e) =>
                setDraft((d) => ({ ...d, deepseek: { ...d.deepseek, apiKey: e.target.value } }))
              }
            />
          </label>
          <label className="llm-settings-row">
            <span>模型名</span>
            <input
              type="text"
              placeholder={DEEPSEEK_DEFAULT_MODEL}
              value={draft.deepseek.model}
              onChange={(e) =>
                setDraft((d) => ({ ...d, deepseek: { ...d.deepseek, model: e.target.value } }))
              }
            />
          </label>
          <label className="llm-settings-row">
            <span>API 地址</span>
            <input
              type="url"
              placeholder={DEEPSEEK_DEFAULT_CHAT_COMPLETIONS}
              value={draft.deepseek.baseUrl}
              onChange={(e) =>
                setDraft((d) => ({ ...d, deepseek: { ...d.deepseek, baseUrl: e.target.value } }))
              }
            />
          </label>
        </fieldset>

        <div className="llm-settings-actions">
          <button type="button" className="llm-settings-btn secondary" onClick={onClose}>
            取消
          </button>
          <button type="button" className="llm-settings-btn primary" onClick={onSave}>
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
