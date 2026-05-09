import { chatWithExpert, chatWithExpertStream, type ChatMsg } from '../services/ai'
import type { ExpertRuntime } from '../services/expertRuntime'

/** 纯文本专家对话入参 */
export type PlantTextSkillRequest = {
  messages: ChatMsg[]
  runtime: ExpertRuntime
  /** 若提供：走流式输出，逐段回调正文增量 */
  onAssistantDelta?: (chunk: string) => void
}

/**
 * 植物专家 **文本技能**：与视觉技能成对，统一从 `agentSkills` 进入专家对话。
 */
export async function runPlantTextSkill(req: PlantTextSkillRequest): Promise<string> {
  if (req.onAssistantDelta) {
    return chatWithExpertStream(req.messages, undefined, req.runtime, req.onAssistantDelta)
  }
  return chatWithExpert(req.messages, undefined, req.runtime)
}
