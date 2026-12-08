import { describe, expect, it } from 'vitest'
import { evaluateWriting, evaluateSpeech, findIssues } from '../lib/writingEval'
import { LADDER, TASK2, TASK1 } from '../data/writing'
import { tutorReply } from '../lib/tutor'
import { defaultState } from '../lib/store'
import { generatePlan } from '../lib/planner'

const t2 = TASK2[0]
const spec2 = { kind: 2 as const, keywords: t2.keywords, type: t2.type }

describe('writing evaluator', () => {
  it('detects and corrects common errors', () => {
    const issues = findIssues('The number of cars are increasing. He go to work. Governments should to act. I made my homework.', 2)
    const rules = issues.map((i) => i.rule)
    expect(rules).toEqual(expect.arrayContaining(['number-of', 'sva-3rd', 'modal-to', 'make-do']))
  })
  it('does not flag a comma after an introductory if-clause as a comma splice', () => {
    expect(findIssues('If university is free, they will study more.', 2).some((i) => i.rule === 'comma-splice')).toBe(false)
    expect(findIssues('Tourism creates jobs, it also harms nature.', 2).some((i) => i.rule === 'comma-splice')).toBe(true)
  })
  it('minimal version fixes grammar', () => {
    const ev = evaluateWriting('The number of cars are increasing. Although it is useful, but it is costly.', spec2)
    expect(ev.minimalText).toContain('is increasing')
    expect(ev.minimalText).not.toMatch(/, but it is costly/)
  })
  it('orders illustrative band ladder answers sensibly (lower rung < higher rung)', () => {
    const bands = LADDER['t2-opinion-uni'].map((r) => evaluateWriting(r.text, spec2).band)
    expect(bands[0]).toBeLessThan(bands[2])
    expect(bands[0]).toBeLessThan(bands[4])
    expect(bands[1]).toBeLessThanOrEqual(bands[4])
  })
  it('task 1 without an overview is capped', () => {
    const t = TASK1[0]
    const ev = evaluateWriting(LADDER['t1-line-cycling'][0].text, { kind: 1, keywords: t.keywords })
    expect(ev.structure.overview).toBe(false)
    expect(ev.criteria[0].band).toBeLessThanOrEqual(5)
  })
  it('penalises very short answers', () => {
    expect(evaluateWriting('Education is good.', spec2).band).toBe(0)
  })
})

describe('speech analysis', () => {
  it('never scores pronunciation from text', () => {
    const ev = evaluateSpeech([{ part: 1, a: 'Um I I like reading because it helps me relax and um you know it is something I do every evening after work when I have time to sit quietly at home with a cup of tea and a good novel that I enjoy very much because the stories are interesting and I learn new words', seconds: 30 }])
    expect(ev.criteria.find((c) => c.key === 'p')!.band).toBeNull()
    expect(ev.fillers.length).toBeGreaterThan(0)
    expect(ev.repeats.length).toBeGreaterThan(0)
  })
  it('returns null band with insufficient speech', () => {
    expect(evaluateSpeech([{ part: 1, a: 'Yes I do.', seconds: 3 }]).band).toBeNull()
  })
})

describe('tutor safeguards', () => {
  const s = defaultState()
  it('answers official scoring questions with an official source label', () => {
    const r = tutorReply('How is the overall band score rounded?', s)
    expect(r.grounded).toBe(true)
    expect(r.refs[0]).toMatch(/Official IELTS specification/)
  })
  it('refuses to guess outside the knowledge base', () => {
    const r = tutorReply('Who will win the football world cup?', s)
    expect(r.grounded).toBe(false)
  })
  it('handles Arabic questions', () => {
    const r = tutorReply('كيف يتم حساب الدرجة الكلية؟', s)
    expect(r.grounded).toBe(true)
  })
  it('looks up vocabulary', () => {
    expect(tutorReply('what does mitigate mean', s).text.ar).toMatch(/يخفّف/)
  })
  it('generates a quiz', () => {
    expect(tutorReply('quiz me on conditionals', s).quiz?.length).toBe(3)
  })
})

describe('study planner', () => {
  const s = defaultState()
  it('builds plans for every supported duration', () => {
    for (const d of [1, 3, 5, 7, 14, 30]) {
      const p = generatePlan(s, s.profile, d)
      expect(new Set(p.tasks.map((t) => t.day)).size).toBe(d)
      expect(p.intensive).toBe(d <= 14)
    }
  })
  it('schedules a mock exam before the exam in short plans', () => {
    const p = generatePlan(s, s.profile, 7)
    expect(p.tasks.some((t) => t.skill === 'mock')).toBe(true)
  })
})
