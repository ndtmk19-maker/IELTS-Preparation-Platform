import { useMemo, useState } from 'react'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { GRAMMAR, GRAMMAR_BY_ID, type GLesson } from '../data/grammar'
import { navigate, useStore, setState, recordMistake, addAttempt, askTutor } from '../lib/store'
import { shuffle } from '../lib/answer'
import { ExerciseItem } from '../components/Exercise'
import { Explain } from '../components/Explain'
import { Badge, Button, Meter, PageHeader, Panel, cx } from '../components/ui'

export default function Grammar({ sub }: { sub?: string }) {
  const progress = useStore((s) => s.grammar)
  const mistakes = useStore((s) => s.mistakes)
  const lesson = sub ? GRAMMAR_BY_ID[sub] : null
  if (lesson) return <Lesson l={lesson} />
  const recommended = Array.from(new Set(mistakes.filter((m) => !m.resolved && m.lessonId).map((m) => m.lessonId!))).filter((id) => GRAMMAR_BY_ID[id])
  const levels: GLesson['level'][] = ['Foundation', 'Intermediate', 'Advanced']
  return (
    <div>
      <PageHeader kicker="Grammar Learning Center" title="Grammar for IELTS">
        A progressive curriculum from sentence basics to Band 7+ structures. Every lesson explains the rule in English and Arabic, shows simple and academic examples, highlights typical errors and ends with an assessment.
      </PageHeader>
      {recommended.length > 0 && (
        <Panel title="Recommended from your mistakes" className="mb-8">
          <div className="flex flex-wrap gap-2">{recommended.map((id) => <Button key={id} size="sm" variant="soft" onClick={() => navigate('grammar/' + id)}>{GRAMMAR_BY_ID[id].title} <Badge tone="bad">{mistakes.filter((m) => m.lessonId === id && !m.resolved).reduce((a, m) => a + m.count, 0)}</Badge></Button>)}</div>
          <p className="mt-2 text-xs text-muted">Detected in your Writing, Speaking and exercises.</p>
        </Panel>
      )}
      <div className="space-y-10">
        {levels.map((lv, li) => (
          <section key={lv}>
            <div className="mb-3 flex items-baseline gap-3"><span className="font-mono text-sm text-accent">0{li + 1}</span><h2 className="font-serif text-2xl">{lv}</h2></div>
            <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
              {GRAMMAR.filter((g) => g.level === lv).map((g) => {
                const p = progress[g.id]
                return (
                  <li key={g.id} className="bg-surface">
                    <button onClick={() => navigate('grammar/' + g.id)} className="flex w-full items-center gap-4 p-4 text-left hover:bg-sunken/50">
                      <div className="flex-1"><div className="font-medium">{g.title}</div><div className="mt-0.5 text-xs text-muted">{g.objectives[0]}</div></div>
                      {p?.mastered ? <Badge tone="good">mastered</Badge> : p ? <Badge tone="warn">best {Math.round(p.best * 100)}%</Badge> : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

function Structure({ text, show }: { text: string; show: boolean }) {
  const parts = text.split(/(\[\[.*?\]\])/)
  return <>{parts.map((p, i) => p.startsWith('[[') ? <span key={i} className={cx('rounded px-0.5 transition-colors', show && 'bg-mark font-medium')}>{p.slice(2, -2) === 'Ø' ? (show ? '∅' : '') : p.slice(2, -2)}</span> : <span key={i}>{p}</span>)}</>
}

function Lesson({ l }: { l: GLesson }) {
  const [show, setShow] = useState(true)
  const [stage, setStage] = useState<'learn' | 'assess' | 'result'>('learn')
  const [score, setScore] = useState({ c: 0, t: 0 })
  const [log, setLog] = useState<Record<string, { ok: boolean; given: string }>>({})
  const [assessKey, setAssessKey] = useState(0)
  const assess = useMemo(() => shuffle(l.exercises, Math.random()), [l, assessKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const guided = l.exercises.filter((e) => e.level === 1).slice(0, 2)
  const independent = l.exercises.filter((e) => !guided.includes(e))
  const idx = GRAMMAR.findIndex((g) => g.id === l.id)
  const next = GRAMMAR[idx + 1]

  const onAns = (ex: GLesson['exercises'][number]) => (ok: boolean, given: string) => {
    if (!ok) recordMistake({ skill: 'grammar', category: l.title, prompt: ex.prompt, given, correct: ex.answer[0], explain: ex.explain, rule: l.formula, severity: 2, source: 'Grammar: ' + l.title, lessonId: l.id, retry: ex.options && (ex.kind === 'mcq' || ex.kind === 'identify') ? { kind: 'choice', options: ex.options } : { kind: 'text' } })
  }
  const onAssess = (ex: GLesson['exercises'][number]) => (ok: boolean, given: string) => {
    onAns(ex)(ok, given)
    setLog((lg) => ({ ...lg, [ex.prompt]: { ok, given } }))
    setScore((s) => {
      const n = { c: s.c + (ok ? 1 : 0), t: s.t + 1 }
      if (n.t === assess.length) {
        const pct = n.c / n.t
        setState((st) => {
          const prev = st.grammar[l.id]
          return { grammar: { ...st.grammar, [l.id]: { best: Math.max(prev?.best || 0, pct), attempts: (prev?.attempts || 0) + 1, mastered: (prev?.mastered || false) || pct >= 0.8 } } }
        })
        addAttempt({ skill: 'grammar', kind: 'lesson', title: 'Grammar assessment: ' + l.title, score: n.c, total: n.t, seconds: n.t * 40 })
        setTimeout(() => setStage('result'), 400)
      }
      return n
    })
  }

  return (
    <div>
      <button onClick={() => navigate('grammar')} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft size={14} /> All lessons</button>
      <PageHeader kicker={`Grammar · ${l.level} · lesson ${idx + 1} of ${GRAMMAR.length}`} title={l.title} actions={<Button variant="outline" onClick={() => askTutor('Grammar: ' + l.title, l.en + '\n' + l.formula)}>Ask the tutor</Button>}>
        <ul className="list-disc pl-5">{l.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
      </PageHeader>

      {stage === 'learn' && (
        <div className="space-y-8">
          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <Panel title="Explanation"><Explain bi={{ en: l.en, ar: l.ar }} /></Panel>
            <Panel title="Pattern" aside={<button onClick={() => setShow(!show)} className="inline-flex items-center gap-1 text-xs text-accent">{show ? <EyeOff size={13} /> : <Eye size={13} />} {show ? 'Hide' : 'Show'} structure</button>}>
              <p className="rounded-md bg-ink px-3 py-2 font-mono text-[13px] text-paper">{l.formula}</p>
              <div className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted">Simple examples</div>
              <ul className="mt-1 space-y-1 font-serif text-[17px]">{l.simple.map((e) => <li key={e}><Structure text={e} show={show} /></li>)}</ul>
              <div className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted">Academic (IELTS) examples</div>
              <ul className="mt-1 space-y-1 font-serif text-[17px]">{l.academic.map((e) => <li key={e}><Structure text={e} show={show} /></li>)}</ul>
            </Panel>
          </div>
          <Panel title="Common mistakes">
            <ul className="grid gap-4 md:grid-cols-2">
              {l.mistakes.map((m) => (
                <li key={m.wrong} className="rounded-md border border-line p-3">
                  <p className="font-serif text-[16px] text-bad line-through decoration-1">{m.wrong}</p>
                  <p className="font-serif text-[16px] text-good">{m.right}</p>
                  <Explain bi={{ en: m.en, ar: m.ar }} className="mt-2" />
                </li>
              ))}
            </ul>
          </Panel>
          <section>
            <h2 className="mb-3 font-serif text-2xl">Guided practice</h2>
            <div className="grid gap-4 md:grid-cols-2">{guided.map((ex, i) => <ExerciseItem key={ex.prompt} ex={ex} n={i + 1} hint onAnswer={onAns(ex)} />)}</div>
          </section>
          <section>
            <h2 className="mb-3 font-serif text-2xl">Independent practice</h2>
            <div className="grid gap-4 md:grid-cols-2">{independent.map((ex, i) => <ExerciseItem key={ex.prompt} ex={ex} n={guided.length + i + 1} onAnswer={onAns(ex)} />)}</div>
          </section>
          <div className="flex items-center gap-3 border-t border-line pt-6"><Button onClick={() => { setScore({ c: 0, t: 0 }); setAssessKey((k) => k + 1); setStage('assess') }}>Take the final assessment</Button><span className="text-sm text-muted">80% or more marks the lesson as mastered.</span></div>
        </div>
      )}

      {stage === 'assess' && (
        <div>
          <div className="mb-4 flex items-center gap-3"><span className="text-sm">Assessment: {score.t}/{assess.length} answered</span><div className="w-40"><Meter value={score.t} max={assess.length} /></div></div>
          <div className="grid gap-4 md:grid-cols-2">{assess.map((ex, i) => <ExerciseItem key={assessKey + ex.prompt} ex={ex} n={i + 1} deferred onAnswer={onAssess(ex)} />)}</div>
        </div>
      )}

      {stage === 'result' && (
        <Panel>
          <div className="font-serif text-5xl">{Math.round((score.c / score.t) * 100)}%</div>
          <p className="mt-2 text-sm">{score.c >= score.t * 0.8 ? 'Mastered. This lesson is now part of your spaced review.' : 'Not yet mastered. Review the mistakes below; they were added to your Mistake Notebook and flashcards.'}</p>
          <ol className="mt-4 space-y-3">
            {assess.map((ex, i) => {
              const r = log[ex.prompt]
              return (
                <li key={ex.prompt} className={cx('rounded-md border p-3 text-sm', r?.ok ? 'border-good/40' : 'border-bad/40 bg-bad-soft/30')}>
                  <div><span className="mr-2 font-mono text-muted">{i + 1}.</span>{ex.prompt}</div>
                  <div className="mt-1 text-xs">Your answer: <span className="font-mono">{r?.given || '—'}</span>{!r?.ok && <> · Correct: <span className="font-mono text-good">{ex.answer[0]}</span></>}</div>
                  {!r?.ok && <Explain bi={ex.explain} className="mt-2" />}
                </li>
              )
            })}
          </ol>
          <div className="mt-6 flex gap-2"><Button variant="outline" onClick={() => { setLog({}); setStage('learn') }}>Back to lesson</Button>{next && <Button onClick={() => { setLog({}); setStage('learn'); navigate('grammar/' + next.id) }}>Next: {next.title}</Button>}</div>
        </Panel>
      )}
    </div>
  )
}
