export type Bi = { en: string; ar: string }
export type ExplainLang = 'en' | 'ar' | 'both'
export type Mode = 'learn' | 'practice' | 'exam'
export type Skill = 'listening' | 'reading' | 'writing' | 'speaking' | 'grammar' | 'vocabulary'

export type QType =
  | 'mcq'
  | 'tfng'
  | 'ynng'
  | 'heading'
  | 'matchInfo'
  | 'matchFeature'
  | 'sentenceEnding'
  | 'sentence'
  | 'summary'
  | 'note'
  | 'table'
  | 'flowchart'
  | 'diagram'
  | 'short'
  | 'form'
  | 'map'
  | 'matching'

export const QTYPE_LABEL: Record<QType, string> = {
  mcq: 'Multiple Choice',
  tfng: 'True / False / Not Given',
  ynng: 'Yes / No / Not Given',
  heading: 'Matching Headings',
  matchInfo: 'Matching Information',
  matchFeature: 'Matching Features',
  sentenceEnding: 'Matching Sentence Endings',
  sentence: 'Sentence Completion',
  summary: 'Summary Completion',
  note: 'Note Completion',
  table: 'Table Completion',
  flowchart: 'Flowchart Completion',
  diagram: 'Diagram Label Completion',
  short: 'Short Answer Questions',
  form: 'Form Completion',
  map: 'Map / Plan Labelling',
  matching: 'Matching',
}

export type Question = {
  id: string
  n: number // question number in the section
  type: QType
  prompt: string
  options?: string[] // for MCQ (letters derived)
  answer: string[] // accepted answers (first is canonical)
  evidence: string // exact substring of the passage / transcript
  paraphrase: string // how the question paraphrases the evidence
  distractor?: string // the main trap
  explain: Bi
}

export type Group = {
  id: string
  type: QType
  instructions: string
  wordLimit?: number // max words per answer (completion types)
  options?: { key: string; text: string }[] // shared list (headings, features, endings, map letters)
  layout?: { kind: 'lines' | 'table' | 'flow'; title?: string; rows: string[][] } // placeholders {{n}}
  visual?: MapSpec
  questions: Question[]
}

export type MapSpec = {
  title: string
  width: number
  height: number
  shapes: { x: number; y: number; w: number; h: number; label?: string; letter?: string; tone?: 'fixed' | 'slot' }[]
  notes?: { x: number; y: number; text: string }[]
}

export type ReadingPassage = {
  id: string
  title: string
  topic: string
  level: 1 | 2 | 3
  paragraphs: { label: string; text: string }[]
  groups: Group[]
  glossary: string[] // words to support lookups in learning mode
}

export type Segment = { speaker: string; accent: Accent; gender: 'f' | 'm'; text: string }
export type Accent = 'en-GB' | 'en-US' | 'en-AU' | 'en-NZ'

export type ListeningPart = {
  id: string
  part: 1 | 2 | 3 | 4
  title: string
  context: string
  scenario: string
  audioUrl?: string
  segments: Segment[]
  groups: Group[]
}

export type ResultItem = {
  qid: string
  n: number
  type: QType
  given: string
  correct: boolean
  answer: string
}

export type Attempt = {
  id: string
  at: number
  skill: Skill
  kind: 'practice' | 'exam' | 'mock' | 'diagnostic' | 'lesson' | 'generated'
  title: string
  score: number
  total: number
  band?: number
  seconds: number
  items?: ResultItem[]
  meta?: Record<string, unknown>
}

export type Mistake = {
  id: string
  at: number
  skill: Skill
  category: string // question type, grammar rule or vocab category
  prompt: string
  given: string
  correct: string
  explain: Bi
  rule?: string
  severity: 1 | 2 | 3
  count: number
  resolved: boolean
  lastSeen: number
  source: string
  retry?: { kind: 'choice' | 'text'; options?: string[] }
  lessonId?: string
}

export type Card = {
  id: string
  deck: string
  front: string
  back: string
  backAr?: string
  ease: number
  interval: number
  reps: number
  due: number
  lapses: number
  created: number
  source?: string
}

export type WritingSubmission = {
  id: string
  at: number
  taskId: string
  task: 1 | 2
  text: string
  band: number
  criteria: Record<string, number>
  parentId?: string
  seconds: number
}

export type SpeakingSession = {
  id: string
  at: number
  mode: string
  turns: { part: number; q: string; a: string; seconds: number; recordingId?: string; typed?: boolean }[]
  band: number | null
  criteria: Record<string, number | null>
}

export type TutorMsg = { role: 'user' | 'tutor'; text: string; ar?: string; at: number; refs?: string[] }

export type Profile = {
  name: string
  examDate: string
  targetBand: number
  targetCefr: string
  dailyMinutes: number
  intensity: 'light' | 'steady' | 'intensive'
  onboarded: boolean
}

export type PlanTask = {
  id: string
  day: number
  date: string
  skill: Skill | 'mock' | 'strategy'
  title: string
  minutes: number
  route: string
  done: boolean
  why: string
}
