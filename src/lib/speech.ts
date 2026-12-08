import type { Accent, Segment } from './types'

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

type SR = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

export function getRecognition(): SR | null {
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
  const C = w.SpeechRecognition || w.webkitSpeechRecognition
  return C ? new C() : null
}
export const sttSupported = () =>
  typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)

let voicesCache: SpeechSynthesisVoice[] = []
export function voices(): SpeechSynthesisVoice[] {
  if (!ttsSupported()) return []
  const v = speechSynthesis.getVoices()
  if (v.length) voicesCache = v
  return voicesCache
}
if (ttsSupported()) speechSynthesis.onvoiceschanged = () => voices()

const FEMALE = /female|woman|samantha|karen|serena|moira|tessa|victoria|susan|zira|libby|sonia|natasha|catherine|hazel|kate|fiona|aria|jenny|emma/i
const MALE = /male|man|daniel|alex|fred|oliver|george|ryan|thomas|guy|william|arthur|james|lee|david|mark/i

export function pickVoice(accent: Accent, gender: 'f' | 'm'): { voice: SpeechSynthesisVoice | null; exact: boolean } {
  const v = voices().filter((x) => x.lang.replace('_', '-').startsWith('en'))
  const sameAccent = v.filter((x) => x.lang.replace('_', '-') === accent)
  const pool = sameAccent.length ? sameAccent : v
  const g = pool.filter((x) => (gender === 'f' ? FEMALE : MALE).test(x.name))
  return { voice: g[0] || pool[0] || null, exact: sameAccent.length > 0 }
}

export function speak(
  text: string,
  opts: { accent?: Accent; gender?: 'f' | 'm'; rate?: number; onEnd?: () => void; onBoundary?: (charIndex: number) => void } = {},
) {
  if (!ttsSupported()) {
    opts.onEnd?.()
    return
  }
  const u = new SpeechSynthesisUtterance(text)
  const { voice } = pickVoice(opts.accent || 'en-GB', opts.gender || 'f')
  if (voice) u.voice = voice
  u.lang = voice?.lang || opts.accent || 'en-GB'
  u.rate = opts.rate || 1
  // second speaker in same accent gets a slightly different pitch for distinction
  u.pitch = opts.gender === 'm' ? 0.9 : 1.05
  u.onend = () => opts.onEnd?.()
  u.onerror = () => opts.onEnd?.()
  if (opts.onBoundary) u.onboundary = (e) => opts.onBoundary!(e.charIndex)
  speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (ttsSupported()) speechSynthesis.cancel()
}

export function estimateSeconds(segments: Segment[], rate = 1) {
  const words = segments.reduce((a, s) => a + s.text.split(/\s+/).length, 0)
  return Math.round(words / (2.5 * rate))
}
