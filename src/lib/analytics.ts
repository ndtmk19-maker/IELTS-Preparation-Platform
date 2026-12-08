import type { State } from './store'
import type { Skill } from './types'
import { bandToCefr, combineWriting, overallBand, percentToBand, rawToBand, toHalf } from './scoring'
import { mastery } from './srs'

export type Estimate = { band: number | null; n: number; basis: string }

export function skillEstimate(s: State, skill: 'listening' | 'reading' | 'writing' | 'speaking'): Estimate {
  if (skill === 'writing') {
    const t1 = s.writing.filter((w) => w.task === 1).slice(-3)
    const t2 = s.writing.filter((w) => w.task === 2).slice(-3)
    const avg = (a: { band: number }[]) => (a.length ? toHalf(a.reduce((x, y) => x + y.band, 0) / a.length) : null)
    const n = t1.length + t2.length
    const fromDiag = s.diagnostic?.bands.writing ?? null
    const band = combineWriting(avg(t1), avg(t2)) ?? fromDiag
    return { band, n: n + (fromDiag != null && !n ? 1 : 0), basis: n ? `${n} recent essay(s), heuristic evaluator` : fromDiag != null ? 'diagnostic paragraph' : 'no essays yet' }
  }
  if (skill === 'speaking') {
    const ss = s.speaking.filter((x) => x.band != null).slice(-3)
    const fromDiag = s.diagnostic?.bands.speaking ?? null
    if (!ss.length) return { band: fromDiag, n: fromDiag != null ? 1 : 0, basis: fromDiag != null ? 'diagnostic' : 'no speaking sessions yet' }
    return { band: toHalf(ss.reduce((a, b) => a + (b.band as number), 0) / ss.length), n: ss.length, basis: `${ss.length} session(s), 3 of 4 criteria` }
  }
  // Listening / reading: weight recent attempts with at least 10 questions
  const atts = s.attempts.filter((a) => a.skill === skill && a.total >= 10).slice(-5)
  if (!atts.length) {
    const d = s.diagnostic?.bands[skill] ?? null
    return { band: d, n: d != null ? 1 : 0, basis: d != null ? 'diagnostic mini-test (low confidence)' : 'no attempts with ≥10 questions yet' }
  }
  const score = atts.reduce((a, b) => a + b.score, 0)
  const total = atts.reduce((a, b) => a + b.total, 0)
  return { band: rawToBand(Math.round((score / total) * 40), skill), n: atts.length, basis: `${score}/${total} correct across ${atts.length} attempt(s)` }
}

export function overview(s: State) {
  const L = skillEstimate(s, 'listening')
  const R = skillEstimate(s, 'reading')
  const W = skillEstimate(s, 'writing')
  const S = skillEstimate(s, 'speaking')
  const overall = overallBand([L.band, R.band, W.band, S.band])
  const known = [L, R, W, S].filter((e) => e.band != null) as { band: number }[]
  const partial = known.length ? toHalf(known.reduce((a, b) => a + b.band, 0) / known.length) : null
  return { L, R, W, S, overall, partial, cefr: bandToCefr(overall ?? partial), complete: known.length === 4 }
}

export function streak(s: State): number {
  let n = 0
  const d = new Date()
  for (;;) {
    const k = d.toISOString().slice(0, 10)
    if (s.studyLog[k]) n++
    else if (n > 0 || k !== new Date().toISOString().slice(0, 10)) break
    d.setDate(d.getDate() - 1)
    if (n > 400) break
  }
  return n
}

export function accuracyBy<T extends string>(s: State, key: (type: string) => T | null) {
  const map: Record<string, { c: number; t: number }> = {}
  for (const a of s.attempts) for (const it of a.items || []) {
    const k = key(it.type)
    if (!k) continue
    map[k] = map[k] || { c: 0, t: 0 }
    map[k].t++
    if (it.correct) map[k].c++
  }
  return map
}

export function grammarMastery(s: State, total: number) {
  const m = Object.values(s.grammar).filter((g) => g.mastered).length
  return { mastered: m, total, pct: total ? m / total : 0 }
}

export function vocabMastery(s: State) {
  const cards = s.cards.filter((c) => c.deck === 'Vocabulary Bank')
  const counts = { new: 0, learning: 0, review: 0, mastered: 0 }
  cards.forEach((c) => counts[mastery(c)]++)
  return { ...counts, total: cards.length }
}

export function daysUntil(date: string): number | null {
  if (!date) return null
  const t = new Date(date + 'T09:00:00').getTime()
  return Math.ceil((t - Date.now()) / 86400000)
}

export function practiceBandFromPct(pct: number) {
  return percentToBand(pct)
}

export function weakestSkills(s: State): Skill[] {
  const o = overview(s)
  const list: [Skill, number | null][] = [['listening', o.L.band], ['reading', o.R.band], ['writing', o.W.band], ['speaking', o.S.band]]
  // unknown skills are treated as priorities so they get assessed
  return list.sort((a, b) => (a[1] ?? -1) - (b[1] ?? -1)).map((x) => x[0])
}
