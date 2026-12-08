import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Clock, RotateCcw, MessageCircleQuestion, Sparkles } from 'lucide-react'
import { TASK1, TASK2, LADDER, type Task1, type Task2 } from '../data/writing'
import { WRITING_LESSONS } from '../data/writingLessons'
import { GRAMMAR_BY_ID } from '../data/grammar'
import { evaluateWriting, type Evaluation, type Issue } from '../lib/writingEval'
import { askAiWritingReview, type AiWritingReview } from '../lib/aiClient'
import { navigate, useStore, setState, saveDraft, clearDraft, getState, recordMistake, logStudy, askTutor } from '../lib/store'
import { getQuery } from '../lib/query'
import { shuffle, uid, wordCount } from '../lib/answer'
import { TaskChart, TrendChart } from '../components/Charts'
import { Explain } from '../components/Explain'
import { Badge, Button, Disclaimer, PageHeader, Panel, Tabs, cx, fmtTime } from '../components/ui'

const T2LABEL: Record<Task2['type'], string> = { opinion: 'Opinion', discussion: 'Discussion', advantages: 'Advantages & disadvantages', problem: 'Problem & solution', causes: 'Causes & effects', twopart: 'Two-part question' }

export default function Writing({ sub }: { sub?: string }) {
  const [tab, setTab] = useState<'tasks' | 'lessons' | 'builder' | 'history'>('tasks')
  const history = useStore((s) => s.writing)
  const t1 = TASK1.find((t) => t.id === sub)
  const t2 = TASK2.find((t) => t.id === sub)
  if (t1 || t2) return <Workspace task={(t1 || t2)!} kind={t1 ? 1 : 2} />

  return (
    <div>
      <PageHeader kicker="Skill · Academic Writing" title="Writing">
        Task 1 (at least 150 words, ~20 minutes) and Task 2 (at least 250 words, ~40 minutes; carries more weight). The evaluator applies the four public criteria with transparent rules and shows exactly what to change.
      </PageHeader>
      <Tabs value={tab} onChange={setTab} className="mb-6" items={[{ value: 'tasks', label: 'Tasks' }, { value: 'lessons', label: 'Lessons' }, { value: 'builder', label: 'Sentence & paragraph builder' }, { value: 'history', label: `History (${history.length})` }]} />
      {tab === 'tasks' && (
        <div className="grid gap-8 lg:grid-cols-2">
          <section>
            <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-muted">Task 1 · visual report</h2>
            <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
              {TASK1.map((t) => (
                <li key={t.id}><button onClick={() => navigate('writing/' + t.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-sunken/50"><Badge tone="info">{t.type}</Badge><span className="flex-1 text-sm">{t.title}</span>{history.some((h) => h.taskId === t.id) && <Badge tone="good">done</Badge>}<ArrowRight size={14} className="text-muted" /></button></li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-muted">Task 2 · essay</h2>
            <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
              {TASK2.map((t) => (
                <li key={t.id}><button onClick={() => navigate('writing/' + t.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-sunken/50"><Badge tone="accent">{T2LABEL[t.type]}</Badge><span className="flex-1 truncate text-sm">{t.topic}: {t.prompt.split('.')[0]}.</span>{history.some((h) => h.taskId === t.id) && <Badge tone="good">done</Badge>}<ArrowRight size={14} className="text-muted" /></button></li>
              ))}
            </ul>
          </section>
        </div>
      )}
      {tab === 'lessons' && (
        <div className="grid gap-8 lg:grid-cols-2">
          {[1, 2].map((task) => (
            <section key={task}>
              <h2 className="mb-3 font-serif text-2xl">Task {task}</h2>
              <ol className="space-y-4">
                {WRITING_LESSONS.filter((l) => l.task === task).map((l, i) => (
                  <li key={l.id} className="rounded-lg border border-line bg-surface p-4">
                    <div className="font-mono text-[11px] text-accent">Step {i + 1}</div>
                    <div className="font-medium">{l.title}</div>
                    <Explain bi={l.body} className="mt-2" />
                    <p className="mt-2 rounded bg-sunken px-3 py-2 font-serif text-[15px] italic">{l.example}</p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
      {tab === 'builder' && <Builders />}
      {tab === 'history' && <History />}
    </div>
  )
}

// ---------- guided builders ----------
function Builders() {
  const task = TASK1[0]
  const c = task.chart as Extract<Task1['chart'], { kind: 'line' }>
  const [city, setCity] = useState(c.series[0].name)
  const [verb, setVerb] = useState('rose')
  const [from, setFrom] = useState(c.xLabels[0])
  const [to, setTo] = useState(c.xLabels[c.xLabels.length - 1])
  const [v1, setV1] = useState('')
  const [v2, setV2] = useState('')
  const [res, setRes] = useState<string | null>(null)
  const check = () => {
    const s = c.series.find((x) => x.name === city)!
    const a = s.values[c.xLabels.indexOf(from)], b = s.values[c.xLabels.indexOf(to)]
    const dir = b > a ? 'rose' : b < a ? 'fell' : 'remained stable'
    const okDir = (verb === 'rose' || verb === 'increased' || verb === 'climbed') ? dir === 'rose' : verb === 'fell' || verb === 'declined' ? dir === 'fell' : dir === 'remained stable'
    const okNums = +v1 === a && +v2 === b
    setRes(okDir && okNums && c.xLabels.indexOf(from) < c.xLabels.indexOf(to) ? `Accurate: "${city} ${verb} from ${a}% in ${from} to ${b}% in ${to}."` : `Check the data: ${city} was ${a}% in ${from} and ${b}% in ${to}, so it ${dir}.`)
  }
  const para = LADDER['t1-line-cycling'][2].text.split('\n\n')[2].split(/(?<=\.)\s+/)
  const [order, setOrder] = useState(() => shuffle(para.map((_, i) => i), 0.37))
  const [checked, setChecked] = useState(false)
  const sel = 'h-9 rounded border border-line bg-surface px-2 text-sm'
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Sentence builder · accurate trend sentences">
        <TaskChart chart={task.chart} title={task.title} />
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm leading-10">
          <select className={sel} value={city} onChange={(e) => setCity(e.target.value)}>{c.series.map((s) => <option key={s.name}>{s.name}</option>)}</select>
          <select className={sel} value={verb} onChange={(e) => setVerb(e.target.value)}>{['rose', 'increased', 'climbed', 'fell', 'declined', 'remained stable'].map((v) => <option key={v}>{v}</option>)}</select>
          from <input className={sel + ' w-16'} value={v1} onChange={(e) => setV1(e.target.value)} aria-label="start value" />% in
          <select className={sel} value={from} onChange={(e) => setFrom(e.target.value)}>{c.xLabels.map((x) => <option key={x}>{x}</option>)}</select>
          to <input className={sel + ' w-16'} value={v2} onChange={(e) => setV2(e.target.value)} aria-label="end value" />% in
          <select className={sel} value={to} onChange={(e) => setTo(e.target.value)}>{c.xLabels.map((x) => <option key={x}>{x}</option>)}</select>
        </div>
        <Button size="sm" variant="soft" className="mt-2" onClick={check}>Check against the data</Button>
        {res && <p className={cx('mt-3 text-sm', res.startsWith('Accurate') ? 'text-good' : 'text-bad')}>{res}</p>}
      </Panel>
      <Panel title="Paragraph builder · logical order">
        <p className="mb-3 text-sm text-muted">Reorder the sentences of a Band 7-style body paragraph (illustrative). Good paragraphs move from the general point to specific data.</p>
        <ol className="space-y-2">
          {order.map((idx, pos) => (
            <li key={idx} className={cx('flex items-start gap-2 rounded border p-2 text-sm', checked ? (idx === pos ? 'border-good bg-good-soft' : 'border-bad bg-bad-soft') : 'border-line bg-surface')}>
              <div className="flex flex-col">
                <button aria-label="Move up" disabled={pos === 0} onClick={() => { const o = order.slice(); [o[pos - 1], o[pos]] = [o[pos], o[pos - 1]]; setOrder(o); setChecked(false) }} className="text-muted disabled:opacity-30">▲</button>
                <button aria-label="Move down" disabled={pos === order.length - 1} onClick={() => { const o = order.slice(); [o[pos + 1], o[pos]] = [o[pos], o[pos + 1]]; setOrder(o); setChecked(false) }} className="text-muted disabled:opacity-30">▼</button>
              </div>
              <span>{para[idx]}</span>
            </li>
          ))}
        </ol>
        <Button size="sm" variant="soft" className="mt-3" onClick={() => setChecked(true)}>Check order</Button>
      </Panel>
    </div>
  )
}

// ---------- workspace ----------
type WDraft = { text: string; plan: Record<string, string>; elapsed: number; parentId?: string }

function Workspace({ task, kind }: { task: Task1 | Task2; kind: 1 | 2 }) {
  const timed = getQuery().get('mode') === 'exam'
  const key = 'writing-' + task.id
  const d = (getState().drafts[key] as WDraft | undefined) || { text: '', plan: {}, elapsed: 0 }
  const [text, setText] = useState(d.text)
  const [plan, setPlan] = useState<Record<string, string>>(d.plan)
  const [elapsed, setElapsed] = useState(d.elapsed)
  const [parentId, setParentId] = useState(d.parentId)
  const [ev, setEv] = useState<Evaluation | null>(null)
  const limit = kind === 1 ? 20 * 60 : 40 * 60
  const words = wordCount(text)
  const min = kind === 1 ? 150 : 250

  useEffect(() => { if (ev) return; const t = setInterval(() => setElapsed((e) => e + 1), 1000); return () => clearInterval(t) }, [ev])
  useEffect(() => { if (ev) return; const t = setTimeout(() => saveDraft(key, { text, plan, elapsed, parentId }), 400); return () => clearTimeout(t) }, [text, plan, elapsed, ev, key, parentId])
  useEffect(() => { if (timed && !ev && elapsed >= limit && words > 0) submit() }) // auto-submit in timed mode

  function submit() {
    const e = evaluateWriting(text, { kind, keywords: task.keywords, type: 'type' in task && kind === 2 ? (task as Task2).type : undefined })
    setEv(e)
    clearDraft(key)
    logStudy(elapsed)
    const sub = { id: uid('w'), at: Date.now(), taskId: task.id, task: kind, text, band: e.band, criteria: Object.fromEntries(e.criteria.map((c) => [c.key, c.band])), parentId, seconds: elapsed }
    setState((s) => ({ writing: [...s.writing, sub] }))
    e.issues.filter((i) => i.kind === 'grammar' || i.kind === 'punctuation' || i.kind === 'cohesion').slice(0, 8).forEach((i) => recordMistake({ skill: 'writing', category: i.lesson ? GRAMMAR_BY_ID[i.lesson]?.title || i.rule : i.rule, prompt: `Writing (${task.id}): "${i.text}"`, given: i.text, correct: i.suggestion || 'see explanation', explain: i.explain, rule: i.rule, severity: i.kind === 'grammar' ? 2 : 1, source: 'Writing evaluator', lessonId: i.lesson, retry: { kind: 'text' } }))
  }

  const title = 'title' in task ? task.title : (task as Task2).topic + ' · ' + T2LABEL[(task as Task2).type]
  return (
    <div>
      <PageHeader kicker={`Writing Task ${kind}${timed ? ' · timed exam mode' : ''}`} title={title} actions={<>
        <Button variant="ghost" onClick={() => navigate('writing')}>All tasks</Button>
        {!ev && !timed && <Button variant="outline" onClick={() => navigate(`writing/${task.id}?mode=exam`)}><Clock size={14} /> Timed mode</Button>}
      </>} />
      {!ev ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          <div className="space-y-4">
            <div className="rounded-lg border border-line bg-surface p-5"><p className="font-serif text-[17px] leading-relaxed">{task.prompt}</p></div>
            {kind === 1 && <TaskChart chart={(task as Task1).chart} title={(task as Task1).title} />}
            {kind === 2 && !timed && (
              <Panel title="Planning workspace">
                <div className="mb-3 text-xs text-muted">The question requires you to: {(task as Task2).parts.join(' · ')}</div>
                {[['position', 'Your position / thesis'], ['idea1', 'Main idea 1 → explanation → example'], ['idea2', 'Main idea 2 → explanation → example'], ['conclusion', 'Conclusion in one sentence']].map(([k, l]) => (
                  <label key={k} className="mb-3 block"><span className="mb-1 block text-xs font-medium text-muted">{l}</span><textarea value={plan[k] || ''} onChange={(e) => setPlan({ ...plan, [k]: e.target.value })} className="h-16 w-full rounded border border-line bg-paper p-2 text-sm outline-none focus:border-accent" /></label>
                ))}
                <details className="text-sm"><summary className="cursor-pointer text-accent">Idea bank for this topic</summary>{(task as Task2).ideas.map((g) => <div key={g.side} className="mt-2"><b>{g.side}:</b> {g.points.join('; ')}</div>)}<div className="mt-2 text-muted">Structure: {(task as Task2).structure.join(' → ')}</div></details>
              </Panel>
            )}
          </div>
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className={cx('font-mono', words < min ? 'text-warn' : 'text-good')}>{words} words {words < min && `(min ${min})`}</span>
              <span className={cx('font-mono', timed && limit - elapsed < 120 && 'text-bad')}>{timed ? fmtTime(Math.max(0, limit - elapsed)) + ' left' : fmtTime(elapsed)}</span>
            </div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={!timed} aria-label="Your answer" placeholder={kind === 1 ? 'Introduction (paraphrase)…\n\nOverall, …\n\nBody paragraph 1…\n\nBody paragraph 2…' : 'Introduction and thesis…\n\nBody paragraph 1…\n\nBody paragraph 2…\n\nConclusion…'} className="min-h-[460px] flex-1 resize-y rounded-lg border border-line bg-surface p-5 font-serif text-[17px] leading-[1.8] outline-none focus:border-accent" />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted">Autosaved{parentId ? ' · rewrite of a previous submission' : ''}</span>
              <Button disabled={words < 20} onClick={submit}>Submit for evaluation</Button>
            </div>
          </div>
        </div>
      ) : (
        <Report ev={ev} text={text} task={task} kind={kind} onRewrite={() => { const last = getState().writing.filter((w) => w.taskId === task.id).slice(-1)[0]; setParentId(last?.id); setEv(null); setElapsed(0) }} />
      )}
    </div>
  )
}

function Highlighted({ text, issues, onPick, picked }: { text: string; issues: Issue[]; onPick: (i: number) => void; picked: number | null }) {
  const out: React.ReactNode[] = []
  let pos = 0
  issues.forEach((iss, i) => {
    out.push(text.slice(pos, iss.start))
    out.push(<mark key={i} tabIndex={0} role="button" aria-label={`${iss.kind} issue: ${iss.text}`} onClick={() => onPick(i)} onKeyDown={(e) => e.key === 'Enter' && onPick(i)} className={cx('cursor-pointer rounded-sm bg-transparent text-inherit', 'err-' + iss.kind, picked === i && 'ring-2 ring-accent')}>{iss.text}</mark>)
    pos = iss.end
  })
  out.push(text.slice(pos))
  return <div className="whitespace-pre-wrap font-serif text-[17px] leading-[1.9]">{out}</div>
}

function Report({ ev, text, task, kind, onRewrite }: { ev: Evaluation; text: string; task: Task1 | Task2; kind: 1 | 2; onRewrite: () => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  const [view, setView] = useState<'original' | 'minimal' | 'corrected' | 'models'>('original')
  const [aiReview, setAiReview] = useState<AiWritingReview | null>(null)
  const [aiLoading, setAiLoading] = useState(true)
  const subs = useStore((s) => s.writing.filter((w) => w.taskId === task.id))
  const ladder = LADDER[task.id]
  const prev = subs.length >= 2 ? subs[subs.length - 2] : null
  const legend: [string, string][] = [['grammar', 'Grammar'], ['vocabulary', 'Vocabulary'], ['spelling', 'Spelling'], ['punctuation', 'Punctuation'], ['cohesion', 'Cohesion'], ['style', 'Style / register']]
  const iss = picked != null ? ev.issues[picked] : null

  useEffect(() => {
    let active = true
    setAiLoading(true)
    askAiWritingReview({ essay: text, taskKind: kind, taskPrompt: task.prompt }).then((res) => {
      if (!active) return
      setAiReview(res)
      setAiLoading(false)
    })
    return () => { active = false }
  }, [text, kind, task.prompt])

  return (
    <div className="space-y-6">
      <Disclaimer>Heuristic estimate produced by a transparent rule-based evaluator that applies the public IELTS criteria. It is not an examiner score, does not award above Band 8, and cannot judge ideas as a human examiner would.</Disclaimer>
      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-5">
        <div className="bg-surface p-5"><div className="text-[11px] uppercase tracking-wider text-muted">Estimated Task {kind} band</div><div className="font-serif text-6xl">{ev.band.toFixed(1)}</div>{prev && <div className={cx('text-xs', ev.band >= prev.band ? 'text-good' : 'text-bad')}>{ev.band >= prev.band ? '+' : ''}{(ev.band - prev.band).toFixed(1)} vs previous</div>}</div>
        {ev.criteria.map((c) => <div key={c.key} className="bg-surface p-5"><div className="text-[11px] uppercase tracking-wider text-muted">{c.label}</div><div className="font-serif text-3xl">{c.band.toFixed(1)}</div></div>)}
      </div>

      {aiLoading && (
        <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">
          <Sparkles size={15} className="animate-pulse text-accent" />
          <span>Running Gemini AI examiner review…</span>
        </div>
      )}
      {aiReview && (
        <Panel title="Gemini AI examiner review" aside={<Badge tone="accent">Estimated Band {aiReview.band?.toFixed?.(1) ?? aiReview.band}</Badge>}>
          <div className="space-y-4">
            {aiReview.summaryAr && (
              <p dir="rtl" className="rounded-md bg-sunken px-3 py-2.5 text-sm leading-relaxed text-ink">{aiReview.summaryAr}</p>
            )}
            <div className="grid gap-3 md:grid-cols-2">
              {aiReview.criteria?.map((c) => (
                <div key={c.key} className="rounded-md border border-line p-3">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                    <span>{c.label}</span>
                    <span className="font-serif text-base text-ink">{c.band?.toFixed?.(1) ?? c.band}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-ink">{c.feedbackEn}</p>
                  {c.feedbackAr && <p dir="rtl" className="mt-1 text-xs text-muted">{c.feedbackAr}</p>}
                </div>
              ))}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {aiReview.strengths?.length > 0 && (
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-good">Strengths</div>
                  <ul className="list-disc space-y-1 pl-4 text-sm">{aiReview.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
              )}
              {aiReview.improvements?.length > 0 && (
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-warn">Priority improvements</div>
                  <ul className="list-disc space-y-1 pl-4 text-sm">{aiReview.improvements.map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
              )}
            </div>
            {aiReview.correctedEssay && (
              <details className="rounded-md border border-line bg-paper p-3 text-sm">
                <summary className="cursor-pointer font-medium text-accent">View AI-improved Band 7.5+ version</summary>
                <div className="mt-2 whitespace-pre-wrap font-serif text-[16px] leading-relaxed text-ink">{aiReview.correctedEssay}</div>
              </details>
            )}
          </div>
        </Panel>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Your text" aside={<Tabs value={view} onChange={setView} items={[{ value: 'original', label: 'Marked' }, { value: 'minimal', label: 'Minimal fixes' }, { value: 'corrected', label: 'Corrected' }, ...(ladder ? [{ value: 'models' as const, label: 'Band 5–9 models' }] : [])]} />}>
          {view === 'original' && <>
            <div className="mb-3 flex flex-wrap gap-3 text-xs">{legend.map(([k, l]) => <span key={k} className={'err-' + k}>{l}</span>)}</div>
            <Highlighted text={text} issues={ev.issues} onPick={setPicked} picked={picked} />
            {ev.issues.length === 0 && <p className="mt-3 text-sm text-muted">No rule-detectable errors. That does not guarantee the text is error-free.</p>}
          </>}
          {view === 'minimal' && <><p className="mb-2 text-xs text-muted">Only grammar, spelling and punctuation corrections applied: your ideas and wording are unchanged.</p><div className="whitespace-pre-wrap font-serif text-[17px] leading-[1.9]">{ev.minimalText}</div></>}
          {view === 'corrected' && <><p className="mb-2 text-xs text-muted">All automatic suggestions applied, including vocabulary and register upgrades. Study the differences; do not memorise.</p><div className="whitespace-pre-wrap font-serif text-[17px] leading-[1.9]">{ev.correctedText}</div></>}
          {view === 'models' && ladder && <ModelLadder ladder={ladder} />}
        </Panel>
        <div className="space-y-6">
          <Panel title={iss ? `Issue: ${iss.kind}` : 'Select a marked phrase'}>
            {iss ? (
              <div>
                <p className="text-sm"><span className="font-mono text-bad line-through">{iss.text}</span>{iss.suggestion && <> → <span className="font-mono text-good">{iss.suggestion}</span></>}</p>
                <Explain bi={iss.explain} className="mt-3" />
                <div className="mt-3 flex flex-wrap gap-2">
                  {iss.lesson && <Button size="sm" variant="soft" onClick={() => navigate('grammar/' + iss.lesson)}>Lesson: {GRAMMAR_BY_ID[iss.lesson]?.title}</Button>}
                  <Button size="sm" variant="ghost" onClick={() => askTutor('Writing correction', `I wrote: "${iss.text}". Suggested: "${iss.suggestion || ''}". ${iss.explain.en}`)}><MessageCircleQuestion size={13} /> Ask tutor</Button>
                </div>
              </div>
            ) : <p className="text-sm text-muted">{ev.issues.length} issue(s) found. Click a highlighted phrase to see why it is marked and how to fix it.</p>}
          </Panel>
          <Panel title="How to raise your band">
            <div className="space-y-3">{ev.recommendations.map((r, i) => <Explain key={i} bi={r} />)}</div>
          </Panel>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {ev.criteria.map((c) => (
          <Panel key={c.key} title={`${c.label} · ${c.band.toFixed(1)}`}>
            <ul className="space-y-3">{c.reasons.map((r, i) => <li key={i}><Explain bi={r} /></li>)}</ul>
          </Panel>
        ))}
      </div>

      <Panel title="Analysis details">
        <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div><dt className="text-muted">Word count</dt><dd className="font-mono">{ev.words}</dd></div>
          <div><dt className="text-muted">Paragraphs / sentences</dt><dd className="font-mono">{ev.paragraphs} / {ev.sentences}</dd></div>
          <div><dt className="text-muted">Complex sentences</dt><dd className="font-mono">{Math.round(ev.complexRatio * 100)}%</dd></div>
          <div><dt className="text-muted">Lexical variety</dt><dd className="font-mono">{Math.round(ev.ttr * 100)}%</dd></div>
          <div className="sm:col-span-2"><dt className="text-muted">Linking words</dt><dd>{ev.linkers.map((l) => `${l.word}×${l.count}`).join(', ') || '—'}</dd></div>
          <div className="sm:col-span-2"><dt className="text-muted">Repetition</dt><dd>{ev.repetition.map((r) => `${r.word}×${r.count}${r.alternatives.length ? ' (try: ' + r.alternatives.slice(0, 3).join(', ') + ')' : ''}`).join('; ') || 'none flagged'}</dd></div>
          <div className="sm:col-span-2"><dt className="text-muted">Task coverage (prompt terms used)</dt><dd>{ev.coverage.found.join(', ') || '—'}{ev.coverage.missing.length > 0 && <span className="text-warn"> · missing: {ev.coverage.missing.join(', ')}</span>}</dd></div>
          <div className="sm:col-span-2"><dt className="text-muted">Structure</dt><dd>{kind === 1 ? `Overview: ${ev.structure.overview ? 'yes' : 'missing'}` : `Position: ${ev.structure.position ? 'clear' : 'unclear'} · Examples: ${ev.structure.examples ? 'yes' : 'no'} · Conclusion: ${ev.structure.conclusion ? 'yes' : 'no'}`}</dd></div>
          {kind === 1 && <div className="sm:col-span-4"><dt className="text-muted">Key features a strong answer covers (from the data)</dt><dd>{(task as Task1).keyFeatures.join(' · ')}</dd></div>}
        </dl>
      </Panel>

      {subs.length >= 2 && (
        <Panel title="Improvement on this task"><TrendChart label="Band per submission" yMin={3} yMax={9} points={subs.map((s, i) => ({ x: '#' + (i + 1), y: s.band }))} format={(v) => v.toFixed(1)} /></Panel>
      )}
      <div className="flex gap-2"><Button onClick={onRewrite}><RotateCcw size={14} /> Rewrite and resubmit</Button><Button variant="outline" onClick={() => navigate('writing')}>Another task</Button></div>
    </div>
  )
}

function ModelLadder({ ladder }: { ladder: { band: number; text: string; notes: { en: string; ar: string } }[] }) {
  const [b, setB] = useState(6)
  const m = ladder.find((x) => x.band === b)!
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2"><span className="text-xs text-muted">Illustrative, not officially scored:</span>{ladder.map((x) => <button key={x.band} onClick={() => setB(x.band)} className={cx('rounded px-2.5 py-1 font-mono text-sm', b === x.band ? 'bg-ink text-paper' : 'bg-sunken')}>Band {x.band}-style</button>)}</div>
      <Explain bi={m.notes} className="mb-3 rounded-md bg-sunken p-3" />
      <div className="whitespace-pre-wrap font-serif text-[16.5px] leading-[1.85]">{m.text}</div>
    </div>
  )
}

function History() {
  const subs = useStore((s) => s.writing)
  const rows = useMemo(() => subs.slice().reverse(), [subs])
  if (!subs.length) return <p className="text-sm text-muted">No submissions yet. Choose a task to begin.</p>
  return (
    <div className="space-y-6">
      {subs.length >= 2 && <Panel title="Writing band over time"><TrendChart label="Writing band" yMin={3} yMax={9} points={subs.map((s) => ({ x: new Date(s.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' T' + s.task, y: s.band }))} format={(v) => v.toFixed(1)} /></Panel>}
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {rows.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-4 px-5 py-3 text-sm">
            <span className="w-28 text-muted">{new Date(s.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
            <Badge tone={s.task === 1 ? 'info' : 'accent'}>Task {s.task}</Badge>
            <span className="flex-1 truncate">{s.text.slice(0, 90)}…</span>
            {s.parentId && <Badge>rewrite</Badge>}
            <span className="font-mono">≈ {s.band.toFixed(1)}</span>
            <Button size="sm" variant="ghost" onClick={() => navigate('writing/' + s.taskId)}>Open task</Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
