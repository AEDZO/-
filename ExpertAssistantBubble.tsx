import { PLANT_ID_REPLY_HEADLINE } from '../agentSkills/plantVisionSkill'

/** 拆分 URL（保守匹配，末尾标点留在文字中） */
function linkifyText(text: string): React.ReactNode {
  const parts: React.ReactNode[] = []
  const re = /(https?:\/\/[^\s<]+[^\s<.,;:!?)])/gu
  let pos = 0
  let m: RegExpExecArray | null
  let key = 0
  while ((m = re.exec(text)) !== null) {
    if (m.index > pos) parts.push(text.slice(pos, m.index))
    parts.push(
      <a key={key++} href={m[1]} target="_blank" rel="noopener noreferrer" className="float-expert__link">
        {m[1]}
      </a>,
    )
    pos = re.lastIndex
  }
  if (pos < text.length) parts.push(text.slice(pos))
  return parts.length ? parts : text
}

function splitPlantIdHybrid(text: string): { preamble: string; body: string } | null {
  const i = text.indexOf(PLANT_ID_REPLY_HEADLINE)
  if (i < 0) return null
  const preamble = text.slice(0, i).trimEnd()
  const body = text.slice(i + PLANT_ID_REPLY_HEADLINE.length).replace(/^[\s\n\r]+/, '')
  return { preamble, body }
}

type Props = { text: string }

/**
 * 助手气泡：普通回复直接链接化；Plant.id 兜底时拆分「提示」「候选列表」两区样式。
 */
export function ExpertAssistantBubble({ text }: Props) {
  const hybrid = splitPlantIdHybrid(text)

  if (!hybrid) {
    return (
      <div className="float-expert__bubble float-expert__bubble--assistant">{linkifyText(text)}</div>
    )
  }

  return (
    <div className="float-expert__bubble float-expert__bubble--assistant float-expert__bubble--plantid">
      <span className="float-expert__pill float-expert__pill--muted">Plant.id · 兜底识图</span>
      {hybrid.preamble ? <p className="float-expert__warn-cap">{hybrid.preamble}</p> : null}
      <div className="float-expert__plantid-card">
        <div className="float-expert__plantid-card-inner">{linkifyText(hybrid.body)}</div>
      </div>
    </div>
  )
}
