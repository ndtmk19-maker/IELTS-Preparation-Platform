import { useEffect, useRef, useState } from 'react'
import { READING_MOCK, P1, P2, P3 } from '../data/reading'
import { LISTENING, L1 } from '../data/listening'
import { TASK1, TASK2 } from '../data/writing'
import { CUECARDS, PART1 } from '../data/speaking'
import { evaluateWriting, evaluateSpeech, type Evaluation } from '../lib/writingEval'
import { combineWriting, overallBand, bandToCefr } from '../lib/scoring'
import { addAttempt, navigate, useStore, setState, getState, saveDraft, clearDraft, recordMistake, logStudy } from '../lib/store'
import { QTYPE_LABEL, type ListeningPart, type ReadingPassage, type ResultItem } from '../lib/types'
import { uid, wordCount } from '../lib/answer'
import { ExamRunner, type ExamResult } from '../components/ExamRunner'
import { TaskChart, HBars } from '../components/Charts'
import { SpeakRecorder } from './Speaking'
import { speak } from '../lib/speech'
import { Badge, Button, Disclaimer, PageHeader, Panel, cx, fmtTime } from '../components/ui'

type Sec = 'listening' | 'reading' | 'writing' | 'speaking'
type Plan = { id: string; title: string; sections: Sec[]; listening?: ListeningPart[]; reading?: ReadingPassage[]; lTime?: number; rTime?: number; wTasks?: (1 | 2)[]; speakingShort?: boolean }

const PLANS: Plan[] = [
  { id: 'full', title: 'Complete IELTS Academic test', sections: ['listening', 'reading', 'writing', 'speaking'], listening: LISTENING, reading: READING_MOCK, lTime: 32 * 60, rTime: 60 * 60, wTasks: [1, 2] },
  { id: 'listening', title: 'Listening test (40 questions)', sections: ['listening'], listening: LISTENING, lTime: 32 * 60 },
  { id: 'reading', title: 'Reading test (40 questions)', sections: ['reading'], reading: READING_MOCK, rTime: 60 * 60 },
  { id: 'writing', title: 'Writing test (Task 1 + Task 2)', sections: ['writing'], wTasks: [1, 2] },
  { id: 'speaking', title: 'Speaking test (Parts 1–3)', sections: ['speaking'] },
  { id: 'section-r2', title: 'Section test: Reading Passage 2', sections: ['reading'], reading: [P2], rTime: 20 * 60 },
  { id: 'section-l1', title: 'Section test: Listening Part 1', sections: ['listening'], listening: [L1], lTime: 10 * 60 },
  { id: 'diagnostic', title: 'Short diagnostic test (≈35 min)', sections: ['listening', 'reading', 'writing'], listening: [L1], reading: [P1], lTime: 10 * 60, rTime: 20 * 60, wTasks: [1], speakingShort: true },
  { id: 'timed', title: 'Timed practice: Reading P1 + P3', sections: ['reading'], reading: [P1, P3], rTime: 40 * 60 },
]

type Out = { listening?: ExamResult; reading?: ExamResult; writing?: { t1?: Evaluation; t2?: Evaluation; band: number | null; seconds: number }; speaking?: { band: number | null; words: number } }

export default function Mock() {
  const history = useStore((s) => s.attempts.filter((a) => a.kind === 'mock'))
  const resume = useStore((s) => s.drafts['mock-run'] as { planId: string; idx: number; out: Out } | undefined)
  const [run, setRun] = useState<{ plan: Plan; idx: number; out: Out } | null>(null)
  const [custom, setCustom] = useState<Record<Sec, boolean>>({ listening: true, reading: true, writing: false, speaking: false })

  if (run) return <Runner run={run} setRun={setRun} />
  const start = (plan: Plan) => { const r = { plan, idx: 0, out: {} }; saveDraft('mock-run', { planId: plan.id, idx: 0, out: {} }); setRun(r) }
  return (
    <div>
      <PageHeader kicker="Mock Examination Simulator" title="Mock exams">
        Computer-delivered format: Listening (≈30 min, 40 questions) → Reading (60 min, 40 questions) → Writing (60 min) → Speaking (11–14 min). Sections auto-submit when time expires, answers are saved continuously, and an interrupted mock can be resumed.
      </PageHeader>
      {resume && PLANS.find((p) => p.id === resume.planId) && (
        <div className="mb-6 flex items-center justify-between rounded-lg border border-info/40 bg-info-soft px-4 py-3 text-sm text-info">
          An unfinished mock was found ({PLANS.find((p) => p.id === resume.planId)!.title}, section {resume.idx + 1}).
          <div className="flex gap-2"><Button size="sm" onClick={() => setRun({ plan: PLANS.find((p) => p.id === resume.planId)!, idx: resume.idx, out: resume.out })}>Resume</Button><Button size="sm" variant="ghost" onClick={() => clearDraft('mock-run')}>Discard</Button></div>
        </div>
      )}
      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
        {PLANS.map((p) => (
          <button key={p.id} onClick={() => start(p)} className={cx('group bg-surface p-5 text-left hover:bg-sunken/50', p.id === 'full' && 'md:col-span-3 md:py-7')}>
            <div className="flex gap-1">{p.sections.map((s) => <Badge key={s}>{s}</Badge>)}</div>
            <div className={cx('mt-2 font-serif group-hover:text-accent', p.id === 'full' ? 'text-3xl' : 'text-lg')}>{p.title}</div>
            {p.id === 'full' && <p className="mt-1 text-sm text-muted">About 2 h 45 min. Use full screen and a quiet room. Listening plays once.</p>}
          </button>
        ))}
      </div>
      <Panel title="Custom examination" className="mt-6">
        <div className="flex flex-wrap items-center gap-4">
          {(['listening', 'reading', 'writing', 'speaking'] as Sec[]).map((s) => <label key={s} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={custom[s]} onChange={(e) => setCustom({ ...custom, [s]: e.target.checked })} className="accent-[var(--accent)]" />{s}</label>)}
          <Button size="sm" disabled={!Object.values(custom).some(Boolean)} onClick={() => start({ id: 'custom', title: 'Custom examination', sections: (['listening', 'reading', 'writing', 'speaking'] as Sec[]).filter((s) => custom[s]), listening: LISTENING, reading: READING_MOCK, lTime: 32 * 60, rTime: 3600, wTasks: [1, 2] })}>Start custom exam</Button>
        </div>
      </Panel>
      {history.length > 0 && (
        <Panel title="Examination history" className="mt-6">
          <ul className="divide-y divide-line text-sm">{history.slice().reverse().map((h) => <li key={h.id} className="flex gap-4 py-2"><span className="w-32 text-muted">{new Date(h.at).toLocaleDateString('en-GB')}</span><span className="flex-1">{h.title}</span><span className="font-mono">{h.band != null ? '≈ ' + h.band.toFixed(1) : '—'}</span></li>)}</ul>
        </Panel>
      )}
    </div>
  )
}

function Runner({ run, setRun }: { run: { plan: Plan; idx: number; out: Out }; setRun: (r: { plan: Plan; idx: number; out: Out } | null) => void }) {
  const sec = run.plan.sections[run.idx]
  const advance = (patch: Out) => {
    const out = { ...run.out, ...patch }
    const idx = run.idx + 1
    saveDraft('mock-run', { planId: run.plan.id, idx, out })
    setRun({ ...run, idx, out })
  }
  if (!sec) return <Report plan={run.plan} out={run.out} onClose={() => { clearDraft('mock-run'); setRun(null) }} />
  const header = <div className="mb-4 flex items-center gap-3 text-sm text-muted"><span className="font-mono">Section {run.idx + 1} of {run.plan.sections.length}</span>{run.plan.sections.map((s, i) => <Badge key={s} tone={i === run.idx ? 'accent' : i < run.idx ? 'good' : 'neutral'}>{s}</Badge>)}<Button size="sm" variant="ghost" className="ml-auto" onClick={() => setRun(null)}>Pause (resume later)</Button></div>
  if (sec === 'listening') return <div>{header}<ExamRunner embedded units={run.plan.listening!} mode="exam" timeLimit={run.plan.lTime!} title="Mock · Listening" draftKey={'mock-L-' + run.plan.id} onFinish={(r) => advance({ listening: r })} /></div>
  if (sec === 'reading') return <div>{header}<ExamRunner embedded units={run.plan.reading!} mode="exam" timeLimit={run.plan.rTime!} title="Mock · Reading" draftKey={'mock-R-' + run.plan.id} onFinish={(r) => advance({ reading: r })} /></div>
  if (sec === 'writing') return <div>{header}<WritingSection tasks={run.plan.wTasks || [1, 2]} onDone={(w) => advance({ writing: w })} /></div>
  return <div>{header}<SpeakingSection onDone={(s) => advance({ speaking: s })} /></div>
}

function WritingSection({ tasks, onDone }: { tasks: (1 | 2)[]; onDone: (w: Out['writing']) => void }) {
  const d = (getState().drafts['mock-W'] as { t1: string; t2: string; elapsed: number; tab: 1 | 2 } | undefined) || { t1: '', t2: '', elapsed: 0, tab: tasks[0] }
  const [t1, setT1] = useState(d.t1)
  const [t2, setT2] = useState(d.t2)
  const [tab, setTab] = useState<1 | 2>(d.tab)
  const [elapsed, setElapsed] = useState(d.elapsed)
  const limit = tasks.length === 2 ? 3600 : 1200
  const task1 = TASK1[2], task2 = TASK2[2]
  const done = useRef(false)
  useEffect(() => { const t = setInterval(() => setElapsed((e) => e + 1), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { saveDraftThrottled({ t1, t2, elapsed, tab }) }, [t1, t2, elapsed, tab])
  const submit = () => {
    if (done.current) return
    done.current = true
    clearDraft('mock-W')
    const e1 = tasks.includes(1) && t1.trim() ? evaluateWriting(t1, { kind: 1, keywords: task1.keywords }) : undefined
    const e2 = tasks.includes(2) && t2.trim() ? evaluateWriting(t2, { kind: 2, keywords: task2.keywords, type: task2.type }) : undefined
    const t1b = tasks.includes(1) ? e1?.band ?? 0 : null
    const t2b = tasks.includes(2) ? e2?.band ?? 0 : null
    ;[e1, e2].forEach((e, i) => e && setState((s) => ({ writing: [...s.writing, { id: uid('w'), at: Date.now(), taskId: i === 0 ? task1.id : task2.id, task: (i + 1) as 1 | 2, text: i === 0 ? t1 : t2, band: e.band, criteria: Object.fromEntries(e.criteria.map((c) => [c.key, c.band])), seconds: elapsed }] })))
    e2?.issues.filter((x) => x.kind === 'grammar').slice(0, 5).forEach((x) => recordMistake({ skill: 'writing', category: x.rule, prompt: `Mock writing: "${x.text}"`, given: x.text, correct: x.suggestion || '', explain: x.explain, severity: 2, source: 'Mock writing', lessonId: x.lesson, retry: { kind: 'text' } }))
    logStudy(elapsed)
    onDone({ t1: e1, t2: e2, band: combineWriting(t1b, t2b), seconds: elapsed })
  }
  useEffect(() => { if (elapsed >= limit) submit() })
  const cur = tab === 1 ? t1 : t2
  return (
    <div className="flex min-h-[80vh] flex-col rounded-lg border border-line bg-surface">
      <div className="flex items-center gap-3 border-b border-line px-4 py-2">
        {tasks.map((t) => <button key={t} onClick={() => setTab(t)} className={cx('rounded px-3 py-1 text-sm font-medium', tab === t ? 'bg-ink text-paper' : 'text-muted')}>Task {t}</button>)}
        <span className={cx('ml-auto rounded bg-sunken px-3 py-1 font-mono', limit - elapsed < 300 && 'bg-bad-soft text-bad')}>{fmtTime(limit - elapsed)}</span>
        <Button size="sm" onClick={submit}>Submit writing</Button>
      </div>
      <div className="grid flex-1 lg:grid-cols-2">
        <div className="space-y-4 overflow-y-auto border-line p-5 lg:border-r">
          <p className="font-serif text-[17px]">{tab === 1 ? task1.prompt : task2.prompt}</p>
          {tab === 1 && <TaskChart chart={task1.chart} title={task1.title} />}
          <p className="text-xs text-muted">Suggested: about 20 minutes on Task 1 and 40 minutes on Task 2. Task 2 carries more weight.</p>
        </div>
        <div className="flex flex-col p-5">
          <textarea spellCheck={false} value={cur} onChange={(e) => (tab === 1 ? setT1 : setT2)(e.target.value)} aria-label={`Task ${tab} answer`} className="flex-1 resize-none rounded-md border border-line bg-paper p-4 font-serif text-[17px] leading-[1.8] outline-none focus:border-accent" />
          <div className="mt-2 font-mono text-sm text-muted">Word count: {wordCount(cur)}</div>
        </div>
      </div>
    </div>
  )
}
let wTimer: ReturnType<typeof setTimeout> | null = null
function saveDraftThrottled(v: unknown) { if (wTimer) clearTimeout(wTimer); wTimer = setTimeout(() => saveDraft('mock-W', v), 600) }

function SpeakingSection({ onDone }: { onDone: (s: Out['speaking']) => void }) {
  const [script] = useState(() => { const t = PART1[Math.floor(Math.random() * PART1.length)]; const c = CUECARDS[Math.floor(Math.random() * CUECARDS.length)]; return [...t.questions.slice(0, 3).map((q) => ({ part: 1, q, max: 60 })), { part: 2, q: c.title + ' You should say: ' + c.bullets.join('; ') + '.', max: 120 }, ...c.part3.slice(0, 3).map((q) => ({ part: 3, q, max: 90 }))] })
  const [i, setI] = useState(0)
  const [turns, setTurns] = useState<{ part: number; a: string; seconds: number }[]>([])
  const cur = script[i]
  useEffect(() => { const t = setTimeout(() => speak(cur.q, { accent: 'en-GB', gender: 'f' }), 300); return () => clearTimeout(t) }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Panel title={`Speaking · Part ${cur.part} · ${i + 1}/${script.length}`}>
      <p className="font-serif text-2xl">{cur.q}</p>
      {cur.part === 2 && <p className="mt-2 text-sm text-muted">Take up to one minute to think, then press the microphone and speak for up to two minutes.</p>}
      <div className="mt-4"><SpeakRecorder key={i} examMode question={cur.q} maxSeconds={cur.max} onDone={(a, s) => {
        const nt = [...turns, { part: cur.part, a, seconds: s }]
        setTurns(nt)
        if (i + 1 < script.length) { setI(i + 1) } else { const ev = evaluateSpeech(nt); onDone({ band: ev.band, words: ev.words }) }
      }} /></div>
      <Button size="sm" variant="ghost" className="mt-3" onClick={() => { const ev = evaluateSpeech(turns); onDone({ band: ev.band, words: ev.words }) }}>Skip remaining speaking</Button>
    </Panel>
  )
}

function Report({ plan, out, onClose }: { plan: Plan; out: Out; onClose: () => void }) {
  const saved = useRef(false)
  const L = out.listening?.band ?? null, R = out.reading?.band ?? null, W = out.writing?.band ?? null, S = out.speaking?.band ?? null
  const overall = overallBand([L, R, W, S])
  const items: ResultItem[] = [...(out.listening?.items || []), ...(out.reading?.items || [])]
  const byType: Record<string, { c: number; t: number }> = {}
  items.forEach((i) => { const k = QTYPE_LABEL[i.type]; byType[k] = byType[k] || { c: 0, t: 0 }; byType[k].t++; if (i.correct) byType[k].c++ })
  const rows = Object.entries(byType).map(([label, v]) => ({ label, value: v.c / v.t, sub: `${v.c}/${v.t}` })).sort((a, b) => a.value - b.value)
  useEffect(() => {
    if (saved.current) return
    saved.current = true
    const parts = [L, R, W, S].filter((b) => b != null) as number[]
    addAttempt({ skill: plan.sections.length === 1 ? (plan.sections[0] as 'reading') : 'reading', kind: 'mock', title: plan.title, score: items.filter((i) => i.correct).length, total: items.length, band: overall ?? (parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : undefined), seconds: (out.listening?.seconds || 0) + (out.reading?.seconds || 0) + (out.writing?.seconds || 0), items, meta: { L, R, W, S } })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const timeRows = [['Listening', out.listening?.seconds, plan.lTime], ['Reading', out.reading?.seconds, plan.rTime], ['Writing', out.writing?.seconds, 3600]].filter(([, s]) => s != null) as [string, number, number][]
  return (
    <div className="space-y-6">
      <PageHeader kicker="Post-examination report" title={plan.title} actions={<Button onClick={onClose}>Close report</Button>} />
      <Disclaimer>Estimated scores from this platform&apos;s mock exam. This is not an official IELTS result or certification. Listening/Reading use published raw-score anchors; Writing and Speaking use rule-based estimators.</Disclaimer>
      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-5">
        <div className="bg-surface p-5"><div className="text-[11px] uppercase tracking-wider text-muted">Overall (est.)</div><div className="font-serif text-6xl">{overall?.toFixed(1) ?? '—'}</div><div className="text-xs text-muted">{overall != null ? 'CEFR ' + bandToCefr(overall) : 'needs all four skills'}</div></div>
        {[['Listening', L, out.listening && `${out.listening.score}/${out.listening.total}`], ['Reading', R, out.reading && `${out.reading.score}/${out.reading.total}`], ['Writing', W, out.writing && `T1 ${out.writing.t1?.band ?? '—'} · T2 ${out.writing.t2?.band ?? '—'}`], ['Speaking', S, out.speaking && `${out.speaking.words} words`]].map(([k, b, sub]) => (
          <div key={k as string} className="bg-surface p-5"><div className="text-[11px] uppercase tracking-wider text-muted">{k}</div><div className="font-serif text-3xl">{b != null ? (b as number).toFixed(1) : '—'}</div><div className="text-xs text-muted">{(sub as string) || 'not taken'}</div></div>
        ))}
      </div>
      {items.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Question-type performance"><HBars rows={rows} /></Panel>
          <Panel title="Answers">
            <dl className="grid grid-cols-3 gap-3 text-center">
              <div><dt className="text-xs text-muted">Correct</dt><dd className="font-serif text-3xl text-good">{items.filter((i) => i.correct).length}</dd></div>
              <div><dt className="text-xs text-muted">Incorrect</dt><dd className="font-serif text-3xl text-bad">{items.filter((i) => !i.correct && i.given).length}</dd></div>
              <div><dt className="text-xs text-muted">Unanswered</dt><dd className="font-serif text-3xl text-muted">{items.filter((i) => !i.given).length}</dd></div>
            </dl>
            <div className="mt-5 text-[11px] uppercase tracking-wider text-muted">Time management</div>
            <ul className="mt-2 space-y-1 text-sm">{timeRows.map(([k, s, lim]) => <li key={k} className="flex justify-between"><span>{k}</span><span className="font-mono">{fmtTime(s)} / {fmtTime(lim)}{s >= lim ? ' · time expired (auto-submitted)' : s < lim * 0.6 ? ' · finished early: use spare time to check' : ''}</span></li>)}</ul>
          </Panel>
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Strengths & weaknesses">
          <p className="text-sm"><b>Strongest question types:</b> {rows.slice(-3).reverse().filter((r) => r.value >= 0.6).map((r) => r.label).join(', ') || '—'}</p>
          <p className="mt-2 text-sm"><b>Weakest question types:</b> {rows.filter((r) => r.value < 0.6).slice(0, 4).map((r) => r.label).join(', ') || '—'}</p>
          {out.writing?.t2 && <p className="mt-2 text-sm"><b>Writing:</b> {out.writing.t2.recommendations[0]?.en}</p>}
        </Panel>
        <Panel title="Recommended follow-up">
          <ul className="space-y-2 text-sm">
            {rows.filter((r) => r.value < 0.6).slice(0, 3).map((r) => <li key={r.label}><button className="text-accent hover:underline" onClick={() => navigate('strategies')}>Strategy: {r.label}</button></li>)}
            <li><button className="text-accent hover:underline" onClick={() => navigate('mistakes')}>Review the mistakes from this exam (with bilingual explanations)</button></li>
            {out.writing && <li><button className="text-accent hover:underline" onClick={() => navigate('writing/history')}>Open your writing feedback</button></li>}
            <li><button className="text-accent hover:underline" onClick={() => navigate('plan')}>Update your study plan</button></li>
          </ul>
        </Panel>
      </div>
      {items.length > 0 && (
        <Panel title="Every question">
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((i) => <div key={i.qid} className={cx('flex justify-between rounded px-2 py-1 text-xs', i.correct ? 'bg-good-soft' : 'bg-bad-soft')}><span className="font-mono">{i.qid.split(':')[0].startsWith('l-') ? 'L' : 'R'}{i.n}</span><span className="truncate px-2">{i.given || '—'}</span><span className="font-mono">{i.correct ? '✓' : i.answer.split(' — ')[0]}</span></div>)}
          </div>
          <p className="mt-2 text-xs text-muted">Full explanations with evidence for every incorrect answer are in the Mistake Notebook.</p>
        </Panel>
      )}
    </div>
  )
}
