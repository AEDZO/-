import { useCallback, useEffect, useRef, useState } from 'react'
import { runPlantTextSkill, runPlantVisionSkill } from '../agentSkills'
import { useLlmSettings } from '../contexts/LlmSettingsContext'
import { type ChatMsg } from '../services/ai'
import { resolveExpertRuntime } from '../services/expertRuntime'
import { LlmSettingsModal } from './LlmSettingsModal'
import { formatExpertCallFailure } from '../utils/llmFailureAdvice'
import { ExpertAssistantBubble } from './ExpertAssistantBubble'

type Bubble = { role: 'user' | 'assistant'; text: string }

type PendingImage = { base64: string; mime: string; previewUrl: string }

export function FloatingExpert() {
  const { settings } = useLlmSettings()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [llmSettingsKey, setLlmSettingsKey] = useState(0)
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [bubbles, setBubbles] = useState<Bubble[]>([
    {
      role: 'assistant',
      text:
        '你好，我是「植予」植物专家。请在「API 设置」中选择 GLM 或 DeepSeek。智谱可发图识别植物和病虫害；DeepSeek 仅文字解答。',
    },
  ])
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null)
  const [footHint, setFootHint] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [cameraModal, setCameraModal] = useState(false)
  const [cameraErr, setCameraErr] = useState<string | null>(null)
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('')
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
  }, [])

  const attachStream = useCallback((stream: MediaStream) => {
    streamRef.current = stream
    const v = videoRef.current
    if (v) {
      v.srcObject = stream
      void v.play().catch(() => {})
    }
  }, [])

  const startCamera = useCallback(
    async (deviceId?: string) => {
      setCameraErr(null)
      stopCamera()
      try {
        const video =
          deviceId && deviceId !== ''
            ? { deviceId: { exact: deviceId } }
            : {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'environment',
              }
        const stream = await navigator.mediaDevices.getUserMedia({
          video,
          audio: false,
        })
        attachStream(stream)
        const list = await navigator.mediaDevices.enumerateDevices()
        const cams = list.filter((d) => d.kind === 'videoinput')
        setVideoDevices(cams)
        const cur = stream.getVideoTracks()[0]?.getSettings()?.deviceId
        if (cur) setSelectedDeviceId(cur)
        else if (cams[0]?.deviceId) setSelectedDeviceId(cams[0].deviceId)
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        setCameraErr(
          msg.includes('Permission') || msg.includes('NotAllowed')
            ? '未获得摄像头权限，请在浏览器地址栏允许摄像头。'
            : `无法打开摄像头：${msg}`,
        )
      }
    },
    [attachStream, stopCamera],
  )

  useEffect(() => {
    if (!cameraModal) stopCamera()
  }, [cameraModal, stopCamera])

  useEffect(() => () => stopCamera(), [stopCamera])

  const closePanel = () => {
    stopCamera()
    setCameraModal(false)
    setOpen(false)
    setPendingImage(null)
    setFootHint(null)
  }

  const clearPendingImage = useCallback(() => {
    setPendingImage(null)
    setFootHint(null)
  }, [])

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      const image = pendingImage

      if (!trimmed && !image) return
      if (image && !trimmed) {
        setFootHint('已添加照片：请先在输入框里说明你的问题，再点发送。')
        return
      }
      setFootHint(null)

      const userText = trimmed
      const apiUserContent = trimmed

      const imageForRequest = image
        ? { base64: image.base64, mime: image.mime }
        : undefined
      setPendingImage(null)

      /** 一发就立刻清空输入框，避免等接口返回期间文字仍留在框内；也不在 finally 里再清（否则会误删等待期间输入的新内容）。 */
      setInput('')
      setBubbles((b) => [...b, { role: 'user', text: userText }, { role: 'assistant', text: '' }])
      setLoading(true)
      let streamStarted = false
      try {
        const history: ChatMsg[] = [
          ...bubbles.map((x) => ({ role: x.role, content: x.text }) as ChatMsg),
          { role: 'user', content: apiUserContent },
        ]

        const runtime = resolveExpertRuntime(settings)
        const appendDelta = (d: string) => {
          if (!d) return
          if (!streamStarted) {
            streamStarted = true
            setLoading(false)
          }
          setBubbles((prev) => {
            const next = [...prev]
            const last = next[next.length - 1]
            if (last?.role === 'assistant') {
              next[next.length - 1] = { role: 'assistant', text: last.text + d }
            }
            return next
          })
        }

        const reply =
          imageForRequest != null
            ? await runPlantVisionSkill({
                messages: history,
                imageBase64: imageForRequest.base64,
                imageMime: imageForRequest.mime,
                runtime,
                onAssistantDelta: appendDelta,
              })
            : await runPlantTextSkill({
                messages: history,
                runtime,
                onAssistantDelta: appendDelta,
              })

        setBubbles((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          if (last?.role === 'assistant') {
            next[next.length - 1] = { role: 'assistant', text: reply }
          }
          return next
        })
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        setBubbles((b) => {
          const next = [...b]
          const last = next[next.length - 1]
          if (last?.role === 'assistant') {
            next[next.length - 1] = {
              role: 'assistant',
              text: formatExpertCallFailure(msg),
            }
            return next
          }
          return [...b, { role: 'assistant', text: formatExpertCallFailure(msg) }]
        })
      } finally {
        setLoading(false)
      }
    },
    [bubbles, settings, pendingImage],
  )

  const captureFromVideo = useCallback(() => {
    const video = videoRef.current
    if (!video || video.videoWidth < 2) {
      setCameraErr('画面未就绪，请稍候再拍。')
      return
    }
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88)
    const raw = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl
    stopCamera()
    setCameraModal(false)
    setFootHint(null)
    setPendingImage({ base64: raw, mime: 'image/jpeg', previewUrl: dataUrl })
  }, [stopCamera])

  const onPickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f || !f.type.startsWith('image/')) return

    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (typeof result !== 'string') return
      const comma = result.indexOf(',')
      const raw = comma >= 0 ? result.slice(comma + 1) : result
      setFootHint(null)
      setPendingImage({ base64: raw, mime: f.type, previewUrl: result })
    }
    reader.readAsDataURL(f)
  }

  const openCameraUi = () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraErr('当前浏览器不支持摄像头（请使用 Chrome / Edge 等，且尽量使用 HTTPS 或 localhost）。')
      setCameraModal(true)
      return
    }
    setCameraModal(true)
    void startCamera()
  }

  const onDeviceChange = (id: string) => {
    setSelectedDeviceId(id)
    void startCamera(id)
  }

  return (
    <>
      <button
        type="button"
        className="float-expert__fab"
        aria-label="打开植物专家"
        onClick={() => setOpen(true)}
      >
        植予专家
      </button>

      {open ? (
        <div className="float-expert__panel" role="dialog" aria-modal="true">
          <div className="float-expert__head">
            <div className="float-expert__head-top">
              <span className="float-expert__title">植物专家</span>
              <span className="float-expert__head-actions">
                <button
                  type="button"
                  className="float-expert__settings"
                  onClick={() => {
                    setLlmSettingsKey((k) => k + 1)
                    setSettingsOpen(true)
                  }}
                >
                  API 设置
                </button>
                <button type="button" className="float-expert__close" onClick={closePanel}>
                  ×
                </button>
              </span>
            </div>
            <p className="float-expert__model-row float-expert__provider-static">
              <span className="float-expert__model-label">
                当前线路：
                {settings.provider === 'deepseek' ? 'DeepSeek（仅文字）' : '智谱 GLM'}
              </span>
            </p>
          </div>
          <div className="float-expert__body">
            {bubbles.map((b, i) =>
              b.role === 'user' ? (
                <div key={i} className="float-expert__bubble float-expert__bubble--user">
                  {b.text}
                </div>
              ) : (
                <ExpertAssistantBubble key={i} text={b.text} />
              ),
            )}
            {loading ? (
              <div className="float-expert__bubble float-expert__bubble--assistant float-expert__loading">
                正在识别…
              </div>
            ) : null}
          </div>
          <div className="float-expert__foot">
            {pendingImage ? (
              <div className="float-expert__attach">
                <img
                  src={pendingImage.previewUrl}
                  alt=""
                  className="float-expert__attach-thumb"
                />
                <span className="float-expert__attach-hint">已添加照片，在下方输入你的问题后点「发送」。</span>
                <button type="button" className="float-expert__attach-remove" onClick={clearPendingImage}>
                  移除
                </button>
              </div>
            ) : null}
            {footHint ? <p className="float-expert__foot-hint">{footHint}</p> : null}
            <div className="float-expert__foot-row">
            <button
              type="button"
              className="float-expert__cam"
              onClick={openCameraUi}
              disabled={settings.provider === 'deepseek'}
              title={
                settings.provider === 'deepseek'
                  ? 'DeepSeek 线路不支持拍照，请切换智谱或只发文字'
                  : undefined
              }
            >
              摄像头
            </button>
            <button
              type="button"
              className="float-expert__cam"
              aria-label="从相册选择图片"
              onClick={() => fileRef.current?.click()}
              disabled={settings.provider === 'deepseek'}
              title={
                settings.provider === 'deepseek'
                  ? 'DeepSeek 线路不支持发图，请切换智谱或只发文字'
                  : undefined
              }
            >
              相册
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="float-expert__file"
              onChange={onPickFile}
            />
            <input
              className="float-expert__input"
              placeholder={
                pendingImage ? '描述你想问的问题，例如：叶片发黄怎么办…' : '问问种植、病害、花语…'
              }
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                if (footHint) setFootHint(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void send(input)
              }}
            />
            <button type="button" className="float-expert__send" onClick={() => void send(input)}>
              发送
            </button>
            </div>
          </div>
        </div>
      ) : null}

      {cameraModal ? (
        <div className="float-expert__cam-overlay" role="presentation">
          <div className="float-expert__cam-dialog">
            <div className="float-expert__cam-title">摄像头拍照</div>
            <video
              ref={videoRef}
              className="float-expert__cam-video"
              playsInline
              muted
              autoPlay
            />
            {cameraErr ? <p className="float-expert__cam-err">{cameraErr}</p> : null}
            {videoDevices.length > 1 ? (
              <label className="float-expert__cam-label">
                摄像头设备
                <select
                  className="float-expert__cam-select"
                  value={selectedDeviceId}
                  onChange={(e) => onDeviceChange(e.target.value)}
                >
                  {videoDevices.map((d) => (
                    <option key={d.deviceId} value={d.deviceId}>
                      {d.label || `摄像头 ${d.deviceId.slice(0, 8)}…`}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <div className="float-expert__cam-actions">
              <button type="button" className="float-expert__cam-cancel" onClick={() => setCameraModal(false)}>
                取消
              </button>
              <button type="button" className="float-expert__cam-shutter" onClick={captureFromVideo}>
                使用这张照片
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <LlmSettingsModal
        key={llmSettingsKey}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </>
  )
}
