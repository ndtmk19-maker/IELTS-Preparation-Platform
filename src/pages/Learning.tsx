import { useState } from 'react'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { STRATEGIES } from '../data/strategies'
import { WRITING_LESSONS } from '../data/writingLessons'
import { KB } from '../data/kb'
import { GRAMMAR } from '../data/grammar'
import { useStore, setState, navigate, addAttempt } from '../lib/store'
import { Explain } from '../components/Explain'
import { Badge, Button, PageHeader, Panel, Meter, cx } from '../components/ui'
import type { Bi } from '../lib/types'

type L = { id: string; title: string; body: Bi; example?: string; steps?: Bi[]; check?: { q: string; options: string[]; a: string; why: Bi }; route?: string }
type Course = { id: string; title: string; level: string; desc: string; lessons: L[] }

const b = (en: string, ar: string): Bi => ({ en, ar })

export const COURSES: Course[] = [
  { id: 'foundations', title: 'IELTS foundations', level: 'Beginner', desc: 'What the test is, how it is scored and how to study for it.', lessons: [
    { id: 'f-format', title: 'The four papers', body: KB.find((k) => k.id === 'kb-format')!.body, check: { q: 'How long is the Reading test?', options: ['40 minutes', '60 minutes', '30 minutes'], a: '60 minutes', why: b('Reading is 60 minutes for 40 questions, with no extra transfer time on computer.', 'القراءة 60 دقيقة لـ 40 سؤالاً، دون وقت إضافي للنقل في الاختبار المحوسب.') } },
    { id: 'f-score', title: 'How bands are calculated', body: KB.find((k) => k.id === 'kb-overall')!.body, check: { q: 'L 6.5, R 6.5, W 5.5, S 6.0 → overall?', options: ['6.0', '6.5', '6.25'], a: '6.0', why: b('24.5 ÷ 4 = 6.125, which rounds down to 6.0 (only .25 and above rounds up to .5).', '24.5 ÷ 4 = 6.125 ويُقرّب إلى 6.0، لأن التقريب للأعلى إلى .5 يبدأ من .25.') } },
    { id: 'f-paraphrase', title: 'Paraphrase: the core skill', body: KB.find((k) => k.id === 'kb-paraphrase')!.body, check: { q: 'Which is a paraphrase of "fell sharply"?', options: ['dropped dramatically', 'fell sharply', 'rose quickly'], a: 'dropped dramatically', why: b('Same meaning, different words.', 'المعنى نفسه بكلمات مختلفة.') } },
    { id: 'f-spelling', title: 'Spelling and word limits', body: KB.find((k) => k.id === 'kb-spelling')!.body, check: { q: '"NO MORE THAN TWO WORDS": is "the hollow stems" acceptable?', options: ['Yes', 'No'], a: 'No', why: b('It is three words, so it exceeds the limit.', 'إنها ثلاث كلمات، فتتجاوز الحد المسموح.') } },
  ] },
  { id: 'reading', title: 'Reading: every question type', level: 'Beginner → Intermediate', desc: 'Method, traps and worked examples for each Reading task.', lessons: STRATEGIES.filter((s) => s.skill === 'Reading').map((s) => ({ id: s.id, title: s.title, body: s.measures, steps: s.steps, example: s.worked.question + ' → ' + s.worked.reasoning.join(' '), route: s.practice?.route })) },
  { id: 'listening', title: 'Listening: every question type', level: 'Beginner → Intermediate', desc: 'Prediction, signposting, distractors and spelling.', lessons: STRATEGIES.filter((s) => s.skill === 'Listening').map((s) => ({ id: s.id, title: s.title, body: s.measures, steps: s.steps, example: s.worked.question + ' → ' + s.worked.reasoning.join(' '), route: s.practice?.route })) },
  { id: 'writing1', title: 'Writing Task 1 step by step', level: 'Intermediate', desc: 'From reading the visual to a complete report.', lessons: WRITING_LESSONS.filter((l) => l.task === 1).map((l) => ({ id: l.id, title: l.title, body: l.body, example: l.example, route: 'writing' })) },
  { id: 'writing2', title: 'Writing Task 2 step by step', level: 'Intermediate', desc: 'Question analysis, planning, PEEL paragraphs and conclusions.', lessons: WRITING_LESSONS.filter((l) => l.task === 2).map((l) => ({ id: l.id, title: l.title, body: l.body, example: l.example, route: 'writing' })) },
  { id: 'speaking', title: 'Speaking: three parts', level: 'Intermediate', desc: 'Extending answers, the long turn and abstract discussion.', lessons: [
    { id: 'sp-1', title: 'Part 1: answer, reason, example', body: KB.find((k) => k.id === 'kb-speaking-tips')!.body, route: 'speaking' },
    { id: 'sp-2', title: 'Part 2: the long turn', body: STRATEGIES.find((s) => s.id === 's-sp2')!.measures, steps: STRATEGIES.find((s) => s.id === 's-sp2')!.steps, route: 'speaking' },
    { id: 'sp-crit', title: 'How speaking is assessed', body: KB.find((k) => k.id === 'kb-speaking-criteria')!.body },
  ] },
  { id: 'band6', title: 'From Band 4–5 to Band 6–6.5', level: 'Targeted', desc: 'The highest-impact changes for B2 learners, in priority order.', lessons: [
    { id: 'b6-overview', title: 'The five biggest gains', body: KB.find((k) => k.id === 'kb-band6')!.body },
    { id: 'b6-grammar', title: 'Eliminate repeated basic errors', body: GRAMMAR.find((g) => g.id === 'g-common-errors')!, route: 'grammar/g-common-errors' } as unknown as L,
    { id: 'b6-tfng', title: 'Master FALSE vs NOT GIVEN', body: KB.find((k) => k.id === 'kb-tfng-ng')!.body, route: 'reading/r-bees?mode=learn' },
    { id: 'b6-overview-w', title: 'Never miss the Task 1 overview', body: KB.find((k) => k.id === 'kb-overview')!.body, route: 'writing/t1-line-cycling' },
    { id: 'b6-time', title: 'Reading time management', body: KB.find((k) => k.id === 'kb-time-reading')!.body, route: 'reading/full?mode=exam' },
  ] },
]

export default function Learning({ sub }: { sub?: string }) {
  const lessons = useStore((s) => s.lessons)
  const course = COURSES.find((c) => c.id === sub)
  if (course) return <CourseView c={course} />
  return (
    <div>
      <PageHeader kicker="Learning Center" title="Courses">Structured courses that teach how to approach every part of IELTS: what each task measures, how to recognise it, a step-by-step method, timing, traps and worked examples.</PageHeader>
      <ol className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
        {COURSES.map((c, i) => {
          const done = c.lessons.filter((l) => lessons[l.id]?.done).length
          return (
            <li key={c.id} className="bg-surface">
              <button onClick={() => navigate('learning/' + c.id)} className="group flex h-full w-full flex-col p-6 text-left hover:bg-sunken/50">
                <div className="flex items-center gap-2"><span className="font-mono text-xs text-accent">0{i + 1}</span><Badge>{c.level}</Badge>{c.id === 'band6' && <Badge tone="accent">recommended for B2</Badge>}</div>
                <div className="mt-2 font-serif text-2xl group-hover:text-accent">{c.title}</div>
                <p className="mt-1 flex-1 text-sm text-muted">{c.desc}</p>
                <div className="mt-4 flex items-center gap-3 text-xs text-muted"><span>{done}/{c.lessons.length} lessons</span><div className="w-32"><Meter value={done} max={c.lessons.length} /></div></div>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function CourseView({ c }: { c: Course }) {
  const lessons = useStore((s) => s.lessons)
  const [i, setI] = useState(() => Math.max(0, c.lessons.findIndex((l) => !lessons[l.id]?.done)))
  const [pick, setPick] = useState<string | null>(null)
  const l = c.lessons[i]
  const raw = l.body as unknown as { en?: string; ar?: string }
  const body: Bi = raw.en !== undefined && raw.ar !== undefined ? (raw as Bi) : b('', '')
  const complete = () => {
    setState((s) => ({ lessons: { ...s.lessons, [l.id]: { done: true, at: Date.now(), score: pick ? (pick === l.check?.a ? 1 : 0) : undefined } } }))
    if (l.check && pick) addAttempt({ skill: 'reading', kind: 'lesson', title: 'Lesson check: ' + l.title, score: pick === l.check.a ? 1 : 0, total: 1, seconds: 120 })
    setPick(null)
    if (i + 1 < c.lessons.length) setI(i + 1)
  }
  return (
    <div>
      <button onClick={() => navigate('learning')} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft size={14} /> All courses</button>
      <PageHeader kicker={c.title} title={l.title} />
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <ol className="space-y-1">
          {c.lessons.map((x, j) => (
            <li key={x.id}><button onClick={() => { setI(j); setPick(null) }} className={cx('flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm', j === i ? 'bg-ink text-paper' : 'hover:bg-sunken')}>{lessons[x.id]?.done ? <CheckCircle2 size={14} className={j === i ? '' : 'text-good'} /> : <span className="w-3.5 font-mono text-[11px]">{j + 1}</span>}<span className="flex-1">{x.title}</span></button></li>
          ))}
        </ol>
        <div className="space-y-6">
          {body.en ? <Panel title="Explanation"><Explain bi={body} /></Panel> : l.route ? <Panel title="Lesson"><p className="text-sm">This lesson is taught in the Grammar Learning Center.</p><Button className="mt-3" size="sm" onClick={() => navigate(l.route!)}>Open lesson</Button></Panel> : null}
          {l.steps && <Panel title="Step-by-step method"><ol className="space-y-3">{l.steps.map((s, j) => <li key={j} className="flex gap-3"><span className="font-mono text-sm text-accent">{j + 1}</span><Explain bi={s} className="flex-1" /></li>)}</ol></Panel>}
          {l.example && <Panel title="Worked example"><p className="font-serif text-[16.5px] leading-relaxed">{l.example}</p></Panel>}
          {l.check && (
            <Panel title="Check your understanding">
              <p className="text-sm">{l.check.q}</p>
              <div className="mt-3 flex flex-wrap gap-2">{l.check.options.map((o) => <button key={o} disabled={!!pick} onClick={() => setPick(o)} className={cx('rounded-md border px-3 py-1.5 text-sm', pick && o === l.check!.a ? 'border-good bg-good-soft' : pick === o ? 'border-bad bg-bad-soft' : 'border-line')}>{o}</button>)}</div>
              {pick && <Explain bi={l.check.why} className="mt-3" />}
            </Panel>
          )}
          <div className="flex flex-wrap gap-2">
            <Button onClick={complete} disabled={!!l.check && !pick}>{lessons[l.id]?.done ? 'Next lesson' : 'Mark complete'}</Button>
            {l.route && <Button variant="outline" onClick={() => navigate(l.route!)}>Guided practice</Button>}
          </div>
        </div>
      </div>
    </div>
  )
}
