export type AiTutorResponse = {
  en: string
  ar: string
  model?: string
}

export type AiWritingReview = {
  band: number
  criteria: {
    key: 'task' | 'coherence' | 'lexical' | 'grammar'
    label: string
    band: number
    feedbackEn: string
    feedbackAr: string
  }[]
  strengths: string[]
  improvements: string[]
  correctedEssay: string
  summaryAr: string
  model?: string
}

async function postAi<T>(payload: Record<string, unknown>): Promise<T | null> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

export function askAiTutor(params: {
  message: string
  context?: { title: string; body: string } | null
  targetBand?: number
  mistakesSummary?: string
}) {
  return postAi<AiTutorResponse>({ mode: 'tutor', ...params })
}

export function askAiWritingReview(params: {
  essay: string
  taskKind: 1 | 2
  taskPrompt: string
}) {
  return postAi<AiWritingReview>({ mode: 'writing', ...params })
}

export type AiWordDefinition = {
  ar: string
  pos?: string
  def?: string
}

export function askAiWordMeaning(params: { word: string; context?: string }) {
  return postAi<AiWordDefinition>({ mode: 'define', ...params })
}

export type AiSpeakingReview = {
  band: number
  criteria: {
    key: 'fluency' | 'lexical' | 'grammar'
    label: string
    band: number
    feedbackEn: string
    feedbackAr: string
  }[]
  strengths: string[]
  improvements: string[]
  sampleUpgrade: string
  summaryAr: string
  model?: string
}

export function askAiSpeakingReview(turns: { part: number; q: string; a: string; seconds: number }[]) {
  return postAi<AiSpeakingReview>({ mode: 'speaking', turns })
}
