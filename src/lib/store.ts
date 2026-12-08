import { useRef, useSyncExternalStore } from 'react'
import type {
  Attempt, Card, ExplainLang, Mistake, PlanTask, Profile, SpeakingSession, TutorMsg, WritingSubmission,
} from './types'
import { uid } from './answer'
import { newCard } from './srs'

export type VocabEntryState = { word: string; added: number; correct: number; wrong: number; source: string }

export type State = {
  version: 1
  profile: Profile
  settings: { explain: ExplainLang; theme: 'light' | 'dark'; reduceMotion: boolean }
  diagnostic: null | {
    at: number
    bands: Record<string, number | null>
    overall: number | null
    cefr: string
    strengths: string[]
    weaknesses: string[]
  }
  attempts: Attempt[]
  mistakes: Mistake[]
  cards: Card[]
  vocab: Record<string, VocabEntryState>
  writing: WritingSubmission[]
  speaking: SpeakingSession[]
  tutor: TutorMsg[]
  notes: Record<string, string>
  lessons: Record<string, { done: boolean; score?: number; at: number }>
  grammar: Record<string, { best: number; attempts: number; mastered: boolean }>
  studyLog: Record<string, number> // yyyy-mm-dd -> seconds
  plan: { generated: number; days: number; intensive: boolean; tasks: PlanTask[] } | null
  drafts: Record<string, unknown> // autosave of in-progress exams / essays
  practiceLevel: Record<string, number> // adaptive difficulty per skill 1..3
  tutorContext: { title: string; body: string } | null
}

const KEY = 'ielts-academy-v1'

export const defaultState = (): State => ({
  version: 1,
  profile: { name: '', examDate: '', targetBand: 6.5, targetCefr: 'B2', dailyMinutes: 45, intensity: 'steady', onboarded: false },
  settings: { explain: 'both', theme: 'light', reduceMotion: false },
  diagnostic: null,
  attempts: [],
  mistakes: [],
  cards: [],
  vocab: {},
  writing: [],
  speaking: [],
  tutor: [],
  notes: {},
  lessons: {},
  grammar: {},
  studyLog: {},
  plan: null,
  drafts: {},
  practiceLevel: {},
  tutorContext: null,
})

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    if (parsed?.version !== 1) return defaultState()
    return { ...defaultState(), ...parsed }
  } catch {
    return defaultState()
  }
}

let state: State = typeof localStorage === 'undefined' ? defaultState() : load()
const listeners = new Set<() => void>()
let saveTimer: ReturnType<typeof setTimeout> | null = null

function persist() {
  if (typeof localStorage === 'undefined') return
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage full: keep in memory */
    }
  }, 150)
}

export function getState() {
  return state
}

export function setState(fn: (s: State) => Partial<State>) {
  state = { ...state, ...fn(state) }
  persist()
  listeners.forEach((l) => l())
}

export function resetState(s: State = defaultState()) {
  state = s
  persist()
  listeners.forEach((l) => l())
}

export function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useStore<T>(sel: (s: State) => T): T {
  // Cache the derived value per state object so selectors that build new arrays
  // (filter/map) return a stable snapshot until the store actually changes.
  const cache = useRef<{ s: State | null; v: T }>({ s: null, v: undefined as T })
  const get = () => {
    if (cache.current.s !== state) cache.current = { s: state, v: sel(state) }
    return cache.current.v
  }
  return useSyncExternalStore(subscribe, get, get)
}

// ---------- domain actions ----------

export function today(d = new Date()) {
  return d.toISOString().slice(0, 10)
}

export function logStudy(seconds: number) {
  if (seconds <= 0) return
  const k = today()
  setState((s) => ({ studyLog: { ...s.studyLog, [k]: (s.studyLog[k] || 0) + Math.round(seconds) } }))
}

export function addAttempt(a: Omit<Attempt, 'id' | 'at'>) {
  const full: Attempt = { ...a, id: uid('att'), at: Date.now() }
  setState((s) => ({ attempts: [...s.attempts, full] }))
  logStudy(a.seconds)
  return full
}

export function recordMistake(m: Omit<Mistake, 'id' | 'at' | 'count' | 'resolved' | 'lastSeen'>) {
  setState((s) => {
    const key = m.prompt + '|' + m.correct
    const existing = s.mistakes.find((x) => x.prompt + '|' + x.correct === key)
    if (existing) {
      return {
        mistakes: s.mistakes.map((x) =>
          x === existing ? { ...x, given: m.given, count: x.count + 1, resolved: false, lastSeen: Date.now() } : x,
        ),
      }
    }
    const full: Mistake = { ...m, id: uid('mis'), at: Date.now(), count: 1, resolved: false, lastSeen: Date.now() }
    const card = newCard({
      deck: 'Mistakes',
      front: m.prompt.slice(0, 220),
      back: m.correct + ' — ' + m.explain.en.slice(0, 260),
      backAr: m.explain.ar.slice(0, 260),
      source: 'mistake:' + full.id,
    })
    return { mistakes: [...s.mistakes, full], cards: [...s.cards, card] }
  })
}

export function resolveMistake(id: string, correct: boolean) {
  setState((s) => ({
    mistakes: s.mistakes.map((m) =>
      m.id === id ? { ...m, resolved: correct, count: correct ? m.count : m.count + 1, lastSeen: Date.now() } : m,
    ),
  }))
}

export function addVocab(word: string, source: string, meaning?: { en?: string; ar?: string }) {
  const w = word.toLowerCase().trim()
  if (!w) return
  setState((s) => {
    if (s.vocab[w]) return {}
    const card = newCard({
      deck: 'Vocabulary Bank',
      front: w,
      back: meaning?.en || 'Look up and write your own definition.',
      backAr: meaning?.ar,
      source: 'vocab:' + w,
    })
    return {
      vocab: { ...s.vocab, [w]: { word: w, added: Date.now(), correct: 0, wrong: 0, source } },
      cards: [...s.cards, card],
    }
  })
}

export function vocabResult(word: string, ok: boolean) {
  const w = word.toLowerCase()
  setState((s) => {
    const v = s.vocab[w] || { word: w, added: Date.now(), correct: 0, wrong: 0, source: 'exercise' }
    return { vocab: { ...s.vocab, [w]: { ...v, correct: v.correct + (ok ? 1 : 0), wrong: v.wrong + (ok ? 0 : 1) } } }
  })
}

export function saveDraft(key: string, value: unknown) {
  setState((s) => ({ drafts: { ...s.drafts, [key]: value } }))
}
export function clearDraft(key: string) {
  setState((s) => {
    const d = { ...s.drafts }
    delete d[key]
    return { drafts: d }
  })
}

export function askTutor(title: string, body: string) {
  setState(() => ({ tutorContext: { title, body } }))
  navigate('tutor')
}

// ---------- router ----------

function readHash() {
  const h = typeof location === 'undefined' ? '' : location.hash.replace(/^#\/?/, '')
  return h || 'dashboard'
}
let route = readHash()
const routeListeners = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    route = readHash()
    routeListeners.forEach((l) => l())
  })
}
export function navigate(r: string) {
  location.hash = '/' + r
}
export function useRoute() {
  return useSyncExternalStore(
    (l) => {
      routeListeners.add(l)
      return () => routeListeners.delete(l)
    },
    () => route,
    () => route,
  )
}
