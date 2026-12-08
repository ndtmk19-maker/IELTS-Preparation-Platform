import { describe, expect, it } from 'vitest'
import { READING, READING_MOCK } from '../data/reading'
import { LISTENING, transcriptText } from '../data/listening'
import { GRAMMAR } from '../data/grammar'
import { VOCAB } from '../data/vocab'
import { TASK1, TASK2, LADDER } from '../data/writing'
import { STRATEGIES } from '../data/strategies'
import { SOURCE_BY_ID } from '../data/sources'
import { normalize, wordCount } from '../lib/answer'
import { generate } from '../lib/generator'
import type { Group } from '../lib/types'

const AR = /[\u0600-\u06FF]/
const LETTER_TYPES = ['mcq', 'heading', 'matchInfo', 'matchFeature', 'sentenceEnding', 'summary', 'map', 'matching', 'tfng', 'ynng']

function checkGroup(gr: Group, source: string, where: string) {
  const src = normalize(source)
  for (const q of gr.questions) {
    const id = `${where} Q${q.n}`
    expect(q.answer.length, id + ' has answer').toBeGreaterThan(0)
    expect(q.explain.en.length, id + ' en').toBeGreaterThan(5)
    expect(AR.test(q.explain.ar), id + ' arabic explanation').toBe(true)
    if (!(q.type === 'tfng' && q.answer[0] === 'NOT GIVEN') && !(q.type === 'ynng' && q.answer[0] === 'NOT GIVEN')) {
      expect(src.includes(normalize(q.evidence)), `${id} evidence "${q.evidence}" is in source`).toBe(true)
    } else {
      expect(src.includes(normalize(q.evidence)), `${id} NG anchor is in source`).toBe(true)
    }
    if (q.type === 'mcq') {
      expect(q.options && q.options.length >= 3, id + ' options').toBe(true)
      const idx = q.answer[0].charCodeAt(0) - 65
      expect(idx >= 0 && idx < (q.options?.length || 0), id + ' answer letter in range').toBe(true)
    } else if (['tfng', 'ynng'].includes(q.type)) {
      expect(q.options).toContain(q.answer[0])
    } else if (LETTER_TYPES.includes(q.type)) {
      expect(gr.options?.map((o) => o.key), id + ' key in shared options').toContain(q.answer[0])
    } else {
      // completion: at least one accepted answer appears verbatim in source and respects word limit
      expect(q.answer.some((a) => src.includes(normalize(a))), `${id} answer "${q.answer[0]}" occurs in source`).toBe(true)
      if (gr.wordLimit) expect(wordCount(q.answer[0]), `${id} within word limit`).toBeLessThanOrEqual(gr.wordLimit + (/\d/.test(q.answer[0]) ? 2 : 0))
    }
  }
  // layout placeholders must match questions
  if (gr.layout) {
    const ph = gr.layout.rows.flat().join(' ').match(/\{\{(\d+)\}\}/g)?.map((m) => +m.slice(2, -2)) || []
    expect(ph.sort((a, b) => a - b), where + ' layout placeholders').toEqual(gr.questions.map((q) => q.n).sort((a, b) => a - b))
  }
}

describe('reading bank', () => {
  it('mock has exactly 40 consecutively numbered questions', () => {
    const nums = READING_MOCK.flatMap((p) => p.groups.flatMap((g) => g.questions.map((q) => q.n)))
    expect(nums).toEqual(Array.from({ length: 40 }, (_, i) => i + 1))
  })
  for (const p of READING) {
    it(`${p.title}: evidence, answers, explanations`, () => {
      const text = p.paragraphs.map((x) => x.text).join(' ')
      p.groups.forEach((g) => checkGroup(g, text, p.id))
    })
  }
  it('covers all 14 official reading question types', () => {
    const types = new Set(READING.flatMap((p) => p.groups.map((g) => g.type)))
    for (const t of ['mcq', 'tfng', 'ynng', 'heading', 'matchInfo', 'matchFeature', 'sentenceEnding', 'sentence', 'summary', 'note', 'table', 'flowchart', 'diagram', 'short']) expect(types.has(t as never), t).toBe(true)
  })
  it('heading answers are unique per group', () => {
    for (const p of READING) for (const g of p.groups.filter((x) => x.type === 'heading')) {
      const a = g.questions.map((q) => q.answer[0])
      expect(new Set(a).size).toBe(a.length)
    }
  })
})

describe('listening bank', () => {
  it('has 4 parts and 40 questions numbered 1–40', () => {
    expect(LISTENING.map((l) => l.part)).toEqual([1, 2, 3, 4])
    const nums = LISTENING.flatMap((p) => p.groups.flatMap((g) => g.questions.map((q) => q.n)))
    expect(nums).toEqual(Array.from({ length: 40 }, (_, i) => i + 1))
  })
  for (const p of LISTENING) {
    it(`Part ${p.part}: audio transcript ↔ questions ↔ key alignment`, () => {
      p.groups.forEach((g) => checkGroup(g, transcriptText(p), p.id))
    })
  }
  it('uses multiple accents', () => {
    const acc = new Set(LISTENING.flatMap((p) => p.segments.map((s) => s.accent)))
    expect(acc.size).toBeGreaterThanOrEqual(4)
  })
})

describe('grammar curriculum', () => {
  it('has 19 lessons with full bilingual structure', () => {
    expect(GRAMMAR.length).toBe(19)
    for (const l of GRAMMAR) {
      expect(AR.test(l.ar), l.id).toBe(true)
      expect(l.simple.length && l.academic.length && l.mistakes.length, l.id).toBeTruthy()
      expect(l.exercises.length, l.id).toBeGreaterThanOrEqual(5)
      l.mistakes.forEach((m) => expect(AR.test(m.ar)).toBe(true))
      for (const e of l.exercises) {
        expect(AR.test(e.explain.ar), l.id + ' ' + e.prompt).toBe(true)
        if (e.kind === 'mcq' || e.kind === 'identify') {
          const hits = (e.options || []).filter((o) => o.trim() === e.answer[0].trim()).length
          expect(hits, `${l.id}: "${e.prompt}" answer appears once in options`).toBe(1)
        }
        if (e.kind === 'identify') expect(e.prompt.includes(e.answer[0]), `${l.id}: identify segment in sentence`).toBe(true)
        if (e.kind === 'order') {
          const words = normalize((e.options || []).join(' ')).split(' ').sort()
          expect(normalize(e.answer[0]).split(' ').sort(), `${l.id}: order chunks match answer`).toEqual(words)
        }
      }
    }
  })
  it('no duplicate exercise prompts', () => {
    const ps = GRAMMAR.flatMap((l) => l.exercises.map((e) => normalize(e.prompt + (e.options || []).join())))
    expect(new Set(ps).size).toBe(ps.length)
  })
})

describe('vocabulary bank', () => {
  it('entries are complete and unique', () => {
    const words = VOCAB.map((v) => v.word)
    expect(new Set(words).size).toBe(words.length)
    for (const v of VOCAB) {
      expect(AR.test(v.ar), v.word).toBe(true)
      expect(v.ipa.startsWith('/'), v.word).toBe(true)
      expect(v.ex.length).toBeGreaterThanOrEqual(2)
      expect(v.colloc.length).toBeGreaterThan(0)
    }
  })
  it('covers the 14 required categories', () => {
    const cats = new Set(VOCAB.map((v) => v.cat))
    for (const c of ['Education', 'Business', 'Economics', 'Technology', 'Environment', 'Health', 'Society', 'Science', 'Culture', 'Travel', 'Employment', 'Government', 'Globalization', 'Academic writing']) expect(cats.has(c), c).toBe(true)
  })
  it('generator produces only validated, non-duplicate items', () => {
    for (let i = 0; i < 5; i++) {
      const { items } = generate({ skill: 'vocabulary', topic: 'any', format: 'any', difficulty: 2, count: 30, seed: i / 7 })
      const ps = items.map((x) => normalize(x.prompt))
      expect(new Set(ps).size).toBe(ps.length)
      for (const it of items) if (it.kind === 'mcq') expect(it.options?.filter((o) => o === it.answer[0]).length).toBe(1)
    }
  })
})

describe('writing bank', () => {
  it('chart data is internally consistent', () => {
    for (const t of TASK1) {
      const c = t.chart
      if (c.kind === 'line' || c.kind === 'bar') for (const s of c.series) {
        expect(s.values.length, t.id).toBe(c.xLabels.length)
        expect(Math.max(...s.values), t.id + ' fits axis').toBeLessThanOrEqual(c.yMax)
      }
      if (c.kind === 'pie') for (const p of c.pies) expect(p.slices.reduce((a, b) => a + b.value, 0), t.id + ' pie sums to 100').toBe(100)
      if (c.kind === 'table') for (const r of c.rows) expect(r.length).toBe(c.head.length)
      if (c.kind === 'mixed') {
        expect(c.bars.values.length).toBe(c.xLabels.length)
        expect(Math.max(...c.line.values)).toBeLessThanOrEqual(c.y2Max)
      }
    }
  })
  it('covers all Task 1 and Task 2 types', () => {
    expect(new Set(TASK1.map((t) => t.type)).size).toBe(7)
    expect(new Set(TASK2.map((t) => t.type)).size).toBe(6)
  })
  it('band ladders meet word minimums and run 5–9', () => {
    for (const [id, rungs] of Object.entries(LADDER)) {
      expect(rungs.map((r) => r.band)).toEqual([5, 6, 7, 8, 9])
      const min = id.startsWith('t1') ? 80 : 150 // Band 5-style answers are deliberately under length
      rungs.forEach((r) => expect(wordCount(r.text), id + ' ' + r.band).toBeGreaterThan(min))
    }
  })
  it('line-graph model answers cite numbers that exist in the data', () => {
    const t = TASK1.find((x) => x.id === 't1-line-cycling')!
    const vals = new Set((t.chart as { series: { values: number[] }[] }).series.flatMap((s) => s.values.map(String)))
    for (const r of LADDER['t1-line-cycling'].filter((x) => x.band >= 6)) {
      const pcts = r.text.match(/(\d+)%/g)?.map((x) => x.replace('%', '')) || []
      pcts.forEach((p) => expect(vals.has(p), `band ${r.band} cites ${p}%`).toBe(true))
    }
  })
})

describe('strategies & sources', () => {
  it('every strategy cites registered sources and is bilingual', () => {
    for (const s of STRATEGIES) {
      s.sources.forEach((id) => expect(SOURCE_BY_ID[id], s.id + ' ' + id).toBeTruthy())
      s.steps.forEach((x) => expect(AR.test(x.ar)).toBe(true))
    }
  })
})
