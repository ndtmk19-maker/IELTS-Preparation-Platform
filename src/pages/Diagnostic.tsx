import { useMemo, useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { navigate, setState, useStore, addAttempt, recordMistake } from '../lib/store'
import { P1 } from '../data/reading'
import { L1 } from '../data/listening'
import { GRAMMAR } from '../data/grammar'
import { generate, checkGrammarAnswer } from '../lib/generator'
import { evaluateWriting, evaluateSpeech } from '../lib/writingEval'
import { bandToCefr, overallBand, percentToBand, toHalf } from '../lib/scoring'
import { generatePlan } from '../lib/planner'
import { ExamRunner, type ExamResult } from '../components/ExamRunner'
import { SpeakRecorder } from './Speaking'
import { Explain } from '../components/Explain'
import { Badge, Button, Disclaimer, Field, PageHeader, Panel, inputCls, cx } from '../components/ui'
import type { ExplainLang } from '../lib/types'

const STEPS = ['Your goals', 'Grammar & vocabulary', 'Reading', 'Listening', 'Writing', 'Speaking', 'Report']

export default function Diagnostic() {
  const profile = useStore((s) => s.profile)
  const explain = useStore((s) => s.settings.explain)
  const [step, setStep] = useState(0)
  const [p, setP] = useState(profile)
  const [lang, setLang] = useState<ExplainLang>(explain)
  const [gv, setGv] = useState<Record<string, string>>({})
  const [gvDone, setGvDone] = useState(false)
  const [rRes, setRRes] = useState<ExamResult | null>(null)
  const [lRes, setLRes] = useState<ExamResult | null>(null)
  const [essay, setEssay] = useState('')
  const [speech, setSpeech] = useState<{ a: string; seconds: number } | null>(null)

  const items = useMemo(() => {
    const g = GRAMMAR.filter((_, i) => i % 3 === 0).map((l) => ({ ...l.exercises.find((e) => e.kind === 'mcq')!, id: l.id, source: 'grammar', topic: l.title })).filter((x) => x.prompt)
    const v = generate({ skill: 'vocabulary', topic: 'any', format: 'mcq', difficulty: 2, count: 5, seed: 0.42 }).items
    return [...g.slice(0, 6), ...v]
  }, [])
  const readingUnit = useMemo(() => ({ ...P1, groups: [P1.groups[0], P1.groups[2]] }), [])
  const listeningUnit = useMemo(() => ({ ...L1, groups: [L1.groups[0]] }), [])

  const gvScore = items.filter((it) => (it.kind === 'mcq' ? gv[it.id + it.prompt] === it.answer[0] : checkGrammarAnswer(it, gv[it.id + it.prompt] || ''))).length
  const writingEval = essay.trim() ? evaluateWriting(essay, { kind: 2, keywords: ['technology', 'education', 'students'], type: 'opinion', minWords: 80 }) : null
  const speechEval = speech ? evaluateSpeech([{ part: 1, ...speech }]) : null

  const bands = {
    listening: lRes ? lRes.band : null,
    reading: rRes ? rRes.band : null,
    writing: writingEval && writingEval.words >= 40 ? writingEval.band : null,
    speaking: speechEval?.band ?? null,
  }
  const overall = overallBand([bands.listening, bands.reading, bands.writing, bands.speaking])
  const known = Object.values(bands).filter((b): b is number => b != null)
  const partial = known.length ? toHalf(known.reduce((a, b) => a + b, 0) / known.length) : null
  const gvBand = percentToBand(gvScore / items.length)

  const finish = () => {
    const entries = Object.entries(bands)
    const strengths = entries.filter(([, b]) => b != null && b >= p.targetBand).map(([k]) => k)
    const weaknesses = entries.filter(([, b]) => b == null || b < p.targetBand).map(([k]) => k)
    items.forEach((it) => {
      const g = gv[it.id + it.prompt] || ''
      const ok = it.kind === 'mcq' ? g === it.answer[0] : checkGrammarAnswer(it, g)
      if (!ok) recordMistake({ skill: it.source === 'grammar' ? 'grammar' : 'vocabulary', category: it.topic, prompt: it.prompt, given: g || '(no answer)', correct: it.answer[0], explain: it.explain, severity: 2, source: 'Diagnostic', lessonId: it.source === 'grammar' ? it.id : undefined, retry: it.options ? { kind: 'choice', options: it.options } : { kind: 'text' } })
    })
    addAttempt({ skill: 'grammar', kind: 'diagnostic', title: 'Diagnostic: grammar & vocabulary', score: gvScore, total: items.length, seconds: 0 })
    const np = { ...p, onboarded: true }
    setState((s) => {
      const next = { ...s, profile: np, diagnostic: { at: Date.now(), bands: { ...bands, grammarVocab: gvBand }, overall, cefr: bandToCefr(overall ?? partial), strengths, weaknesses } }
      const days = (() => { if (!np.examDate) return 30; const d = Math.ceil((new Date(np.examDate).getTime() - Date.now()) / 86400000); return Math.max(1, Math.min(30, d)) })()
      const plan = generatePlan(next, np, days)
      return { profile: np, settings: { ...s.settings, explain: lang }, diagnostic: next.diagnostic, plan: { generated: Date.now(), days, intensive: plan.intensive, tasks: plan.tasks } }
    })
    setStep(6)
  }

  return (
    <div>
      <PageHeader kicker="Placement assessment · about 25 minutes" title="Diagnostic assessment">
        A short version of each paper estimates your starting level. Every step except goals is optional; skip what you cannot do now.
      </PageHeader>
      <ol className="mb-8 flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
        {STEPS.map((t, i) => (
          <li key={t} className={cx('flex items-center gap-2', i === step ? 'font-semibold text-ink' : i < step ? 'text-accent' : 'text-muted')}>
            <span className={cx('flex h-5 w-5 items-center justify-center rounded-full border text-[10px]', i < step ? 'border-accent bg-accent text-accent-ink' : i === step ? 'border-ink' : 'border-line')}>{i < step ? <Check size={11} /> : i + 1}</span>{t}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <Panel>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Your name (optional)"><input className={inputCls} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
            <Field label="Exam date" hint="Used for your countdown and plan length."><input type="date" className={inputCls} value={p.examDate} onChange={(e) => setP({ ...p, examDate: e.target.value })} /></Field>
            <Field label="Target IELTS band">
              <select className={inputCls} value={p.targetBand} onChange={(e) => setP({ ...p, targetBand: +e.target.value })}>{[5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((b) => <option key={b} value={b}>{b.toFixed(1)}</option>)}</select>
            </Field>
            <Field label="Target CEFR level"><select className={inputCls} value={p.targetCefr} onChange={(e) => setP({ ...p, targetCefr: e.target.value })}>{['B1', 'B2', 'C1', 'C2'].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Daily study time (minutes)"><input type="number" min={10} max={300} className={inputCls} value={p.dailyMinutes} onChange={(e) => setP({ ...p, dailyMinutes: Math.max(10, +e.target.value) })} /></Field>
            <Field label="Learning intensity"><select className={inputCls} value={p.intensity} onChange={(e) => setP({ ...p, intensity: e.target.value as typeof p.intensity })}><option value="light">Light</option><option value="steady">Steady</option><option value="intensive">Intensive</option></select></Field>
            <Field label="Explanation language"><select className={inputCls} value={lang} onChange={(e) => setLang(e.target.value as ExplainLang)}><option value="both">English + Arabic (recommended)</option><option value="en">English only</option><option value="ar">Arabic only</option></select></Field>
          </div>
          <div className="mt-6 flex justify-end"><Button onClick={() => { setState((s) => ({ profile: { ...p, onboarded: s.profile.onboarded }, settings: { ...s.settings, explain: lang } })); setStep(1) }}>Start assessment <ArrowRight size={16} /></Button></div>
        </Panel>
      )}

      {step === 1 && (
        <Panel title={`Grammar & vocabulary · ${items.length} questions`}>
          <ol className="space-y-5">
            {items.map((it, i) => {
              const key = it.id + it.prompt
              const g = gv[key]
              const ok = gvDone && g === it.answer[0]
              return (
                <li key={key}>
                  <div className="mb-2 text-sm"><span className="mr-2 font-mono text-muted">{i + 1}.</span>{it.prompt}</div>
                  <div className="flex flex-wrap gap-2">
                    {it.options!.map((o) => (
                      <button key={o} disabled={gvDone} onClick={() => setGv({ ...gv, [key]: o })} className={cx('rounded-md border px-3 py-1.5 text-sm', g === o ? 'border-accent bg-accent-soft' : 'border-line hover:border-ink/40', gvDone && o === it.answer[0] && 'border-good bg-good-soft', gvDone && g === o && !ok && 'border-bad bg-bad-soft')}>{o}</button>
                    ))}
                  </div>
                  {gvDone && !ok && <Explain bi={it.explain} className="mt-2" />}
                </li>
              )
            })}
          </ol>
          <div className="mt-6 flex items-center justify-between">
            {gvDone ? <span className="text-sm">Score: <b>{gvScore}/{items.length}</b></span> : <span />}
            {!gvDone ? <Button onClick={() => setGvDone(true)}>Check answers</Button> : <Button onClick={() => setStep(2)}>Next: Reading <ArrowRight size={16} /></Button>}
          </div>
        </Panel>
      )}

      {step === 2 && (
        <div>
          {!rRes ? (
            <ExamRunner embedded units={[readingUnit]} mode="exam" timeLimit={15 * 60} title="Diagnostic · Reading (9 questions, 15 min)" draftKey="diag-reading" onFinish={setRRes} />
          ) : (
            <Panel><p className="text-sm">Reading: {rRes.score}/{rRes.total} → estimated band {rRes.band} (scaled from a short set; low confidence).</p><div className="mt-4 flex justify-end"><Button onClick={() => setStep(3)}>Next: Listening <ArrowRight size={16} /></Button></div></Panel>
          )}
          {!rRes && <div className="mt-3 text-right"><Button variant="ghost" onClick={() => setStep(3)}>Skip reading</Button></div>}
        </div>
      )}

      {step === 3 && (
        <div>
          {!lRes ? (
            <ExamRunner embedded units={[listeningUnit]} mode="exam" timeLimit={8 * 60} title="Diagnostic · Listening Part 1 (6 questions)" draftKey="diag-listening" onFinish={setLRes} />
          ) : (
            <Panel><p className="text-sm">Listening: {lRes.score}/{lRes.total} → estimated band {lRes.band} (short set; low confidence).</p><div className="mt-4 flex justify-end"><Button onClick={() => setStep(4)}>Next: Writing <ArrowRight size={16} /></Button></div></Panel>
          )}
          {!lRes && <div className="mt-3 text-right"><Button variant="ghost" onClick={() => setStep(4)}>Skip listening</Button></div>}
        </div>
      )}

      {step === 4 && (
        <Panel title="Writing · one paragraph (80–150 words)">
          <p className="mb-3 font-serif text-lg">Some people think technology has made education better for students. Do you agree? Write one paragraph giving your opinion with a reason and an example.</p>
          <textarea value={essay} onChange={(e) => setEssay(e.target.value)} className="h-48 w-full resize-y rounded-md border border-line bg-surface p-3 font-serif text-[16px] leading-relaxed outline-none focus:border-accent" aria-label="Your paragraph" />
          <div className="mt-2 flex items-center justify-between text-sm text-muted"><span>{writingEval?.words ?? 0} words</span>
            <div className="flex gap-2"><Button variant="ghost" onClick={() => setStep(5)}>Skip</Button><Button disabled={(writingEval?.words ?? 0) < 40} onClick={() => setStep(5)}>Next: Speaking <ArrowRight size={16} /></Button></div>
          </div>
        </Panel>
      )}

      {step === 5 && (
        <Panel title="Speaking · one question (optional)">
          <p className="mb-3 font-serif text-lg">Describe your hometown. What do you like about it, and how has it changed in recent years?</p>
          <p className="mb-4 text-sm text-muted">Speak for about a minute. Your browser&apos;s speech recognition creates a transcript; you can type if your browser does not support it.</p>
          <SpeakRecorder question="Describe your hometown. What do you like about it, and how has it changed in recent years?" onDone={(a, seconds) => setSpeech({ a, seconds })} />
          {speech && <p className="mt-3 text-sm text-muted">Captured {speech.a.split(/\s+/).length} words.</p>}
          <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={finish}>Skip and see report</Button><Button disabled={!speech} onClick={finish}>See my report <ArrowRight size={16} /></Button></div>
        </Panel>
      )}

      {step === 6 && (
        <div className="space-y-6">
          <Disclaimer>These are AI-assisted and rule-based estimates from a short assessment. They are not official IELTS scores and have low confidence until you complete full practice tests.</Disclaimer>
          <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-6">
            <div className="bg-surface p-5 md:col-span-2"><div className="text-[11px] uppercase tracking-wider text-muted">{overall != null ? 'Estimated overall' : 'Partial estimate'}</div><div className="font-serif text-6xl">{(overall ?? partial)?.toFixed(1) ?? '—'}</div><div className="mt-1 text-sm">CEFR <b>{bandToCefr(overall ?? partial)}</b></div></div>
            {(['listening', 'reading', 'writing', 'speaking'] as const).map((k) => (
              <div key={k} className="bg-surface p-5"><div className="text-[11px] uppercase tracking-wider text-muted">{k}</div><div className="font-serif text-3xl">{bands[k]?.toFixed(1) ?? '—'}</div><div className="text-xs text-muted">{bands[k] == null ? 'skipped / not enough data' : 'estimate'}</div></div>
            ))}
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Strengths and priorities">
              <p className="text-sm"><b>Grammar & vocabulary:</b> {gvScore}/{items.length} correct (indicator ≈ band {gvBand}).</p>
              <p className="mt-2 text-sm"><b>Strengths:</b> {Object.entries(bands).filter(([, b]) => b != null && b >= p.targetBand).map(([k]) => k).join(', ') || 'none at target yet'}</p>
              <p className="mt-1 text-sm"><b>Priorities:</b> {Object.entries(bands).filter(([, b]) => b == null || b < p.targetBand).map(([k]) => k).join(', ') || '—'}</p>
              {writingEval && <p className="mt-2 text-sm"><b>Writing:</b> {writingEval.recommendations[0]?.en}</p>}
              {speechEval && <p className="mt-2 text-sm"><b>Speaking:</b> {speechEval.criteria[0].reasons[0]?.en || speechEval.note.en}</p>}
            </Panel>
            <Panel title="Recommended next steps">
              <ul className="space-y-2 text-sm">
                {items.filter((it) => gv[it.id + it.prompt] !== it.answer[0] && it.source === 'grammar').slice(0, 3).map((it) => (
                  <li key={it.id}><button className="text-accent hover:underline" onClick={() => navigate('grammar/' + it.id)}>Grammar lesson: {it.topic}</button></li>
                ))}
                <li><button className="text-accent hover:underline" onClick={() => navigate('learning/band6')}>Course: from Band 5 to 6.5</button></li>
                <li><button className="text-accent hover:underline" onClick={() => navigate('plan')}>Your personalised study plan is ready</button> <Badge tone="accent">generated</Badge></li>
              </ul>
            </Panel>
          </div>
          <div className="flex gap-2"><Button onClick={() => navigate('plan')}>Open study plan</Button><Button variant="outline" onClick={() => navigate('dashboard')}>Go to dashboard</Button></div>
        </div>
      )}
    </div>
  )
}
