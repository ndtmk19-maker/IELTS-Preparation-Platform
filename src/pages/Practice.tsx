import { useMemo, useState } from 'react'
import { GRAMMAR } from '../data/grammar'
import { VOCAB_CATS } from '../data/vocab'
import { READING } from '../data/reading'
import { LISTENING } from '../data/listening'
import { generate } from '../lib/generator'
import { navigate, useStore, setState, recordMistake, addAttempt, vocabResult } from '../lib/store'
import { QTYPE_LABEL, type Mode, type QType, type ReadingPassage, type ListeningPart } from '../lib/types'
import { ExerciseItem } from '../components/Exercise'
import { ExamRunner } from '../components/ExamRunner'
import { Badge, Button, Field, PageHeader, Panel, inputCls, cx, fmtTime } from '../components/ui'
import { LangSwitch } from '../components/Explain'
import { useEffect } from 'react'

type Cfg = { skill: 'grammar' | 'vocabulary' | 'reading' | 'listening'; topic: string; format: string; difficulty: 1 | 2 | 3; count: number; minutes: number; mode: Mode; target: number }

export default function Practice() {
  const levels = useStore((s) => s.practiceLevel)
  const target = useStore((s) => s.profile.targetBand)
  const [cfg, setCfg] = useState<Cfg>({ skill: 'grammar', topic: 'any', format: 'any', difficulty: (levels.grammar as 1 | 2 | 3) || 2, count: 10, minutes: 0, mode: 'practice', target })
  const [session, setSession] = useState<{ cfg: Cfg; seed: number } | null>(null)
  const set = (p: Partial<Cfg>) => setCfg((c) => ({ ...c, ...p }))
  const qtypes = useMemo(() => {
    const src = cfg.skill === 'reading' ? READING : cfg.skill === 'listening' ? LISTENING : []
    return Array.from(new Set((src as (ReadingPassage | ListeningPart)[]).flatMap((u) => u.groups.map((g) => g.type))))
  }, [cfg.skill])

  if (session) return <Session cfg={session.cfg} seed={session.seed} onExit={() => setSession(null)} />

  return (
    <div>
      <PageHeader kicker="Intelligent Practice Center" title="Build a practice session">
        Sessions are assembled from the validated content bank by template-based generators. Every item passes checks for answer uniqueness, duplicates and bilingual explanations before it appears. Difficulty adapts to your results.
      </PageHeader>
      <Panel>
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Skill"><select className={inputCls} value={cfg.skill} onChange={(e) => set({ skill: e.target.value as Cfg['skill'], topic: 'any', format: 'any', difficulty: (levels[e.target.value] as 1 | 2 | 3) || 2 })}><option value="grammar">Grammar</option><option value="vocabulary">Vocabulary</option><option value="reading">Reading</option><option value="listening">Listening</option></select></Field>
          <Field label="Topic">
            <select className={inputCls} value={cfg.topic} onChange={(e) => set({ topic: e.target.value })}>
              <option value="any">Any</option>
              {cfg.skill === 'grammar' && GRAMMAR.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
              {cfg.skill === 'vocabulary' && VOCAB_CATS.map((c) => <option key={c}>{c}</option>)}
              {cfg.skill === 'reading' && Array.from(new Set(READING.map((r) => r.topic))).map((t) => <option key={t}>{t}</option>)}
              {cfg.skill === 'listening' && LISTENING.map((l) => <option key={l.id} value={l.scenario}>{l.scenario}</option>)}
            </select>
          </Field>
          <Field label="Question type / format">
            <select className={inputCls} value={cfg.format} onChange={(e) => set({ format: e.target.value })}>
              <option value="any">Mixed</option>
              {(cfg.skill === 'grammar' || cfg.skill === 'vocabulary') && [['mcq', 'Multiple choice'], ['gap', 'Fill in the blank'], ...(cfg.skill === 'grammar' ? [['correct', 'Sentence correction'], ['identify', 'Error identification'], ['transform', 'Transformation'], ['order', 'Sentence ordering']] : [])].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              {qtypes.map((t) => <option key={t} value={t}>{QTYPE_LABEL[t as QType]}</option>)}
            </select>
          </Field>
          <Field label="Difficulty" hint={`Adaptive suggestion: level ${(levels[cfg.skill] as number) || 2}`}><select className={inputCls} value={cfg.difficulty} onChange={(e) => set({ difficulty: +e.target.value as 1 | 2 | 3 })}><option value={1}>1 · Foundation</option><option value={2}>2 · Intermediate</option><option value={3}>3 · Advanced</option></select></Field>
          <Field label="Target band"><select className={inputCls} value={cfg.target} onChange={(e) => set({ target: +e.target.value })}>{[5, 5.5, 6, 6.5, 7, 7.5, 8].map((b) => <option key={b} value={b}>{b}</option>)}</select></Field>
          {(cfg.skill === 'grammar' || cfg.skill === 'vocabulary') && <Field label="Number of questions"><input type="number" min={3} max={30} className={inputCls} value={cfg.count} onChange={(e) => set({ count: Math.max(3, Math.min(30, +e.target.value)) })} /></Field>}
          <Field label="Time limit (minutes, 0 = none)"><input type="number" min={0} max={90} className={inputCls} value={cfg.minutes} onChange={(e) => set({ minutes: Math.max(0, +e.target.value) })} /></Field>
          <Field label="Mode">
            <select className={inputCls} value={cfg.mode} onChange={(e) => set({ mode: e.target.value as Mode })}><option value="learn">Learning · guided hints</option><option value="practice">Practice · immediate correction</option><option value="exam">Real exam · no help until the end</option></select>
          </Field>
          <div><span className="mb-1.5 block text-[12px] font-medium uppercase tracking-wider text-muted">Explanation language</span><LangSwitch /></div>
        </div>
        <div className="mt-6 flex justify-end"><Button onClick={() => setSession({ cfg, seed: Math.random() })}>Generate session</Button></div>
      </Panel>
    </div>
  )
}

function Session({ cfg, seed, onExit }: { cfg: Cfg; seed: number; onExit: () => void }) {
  if (cfg.skill === 'reading' || cfg.skill === 'listening') {
    const src = (cfg.skill === 'reading' ? READING : LISTENING) as (ReadingPassage | ListeningPart)[]
    const units = src
      .filter((u) => cfg.topic === 'any' || ('topic' in u ? u.topic === cfg.topic : u.scenario === cfg.topic))
      .map((u) => ({ ...u, groups: u.groups.filter((g) => cfg.format === 'any' || g.type === cfg.format) }))
      .filter((u) => u.groups.length)
      .sort((a, b) => Math.abs(('level' in a ? a.level : a.part > 2 ? 3 : 1) - cfg.difficulty) - Math.abs(('level' in b ? b.level : b.part > 2 ? 3 : 1) - cfg.difficulty))
      .slice(0, 2)
    if (!units.length) return <Panel><p className="text-sm">No validated content matches this combination yet. Try another topic or question type.</p><Button className="mt-3" onClick={onExit}>Back</Button></Panel>
    return <ExamRunner units={units} mode={cfg.mode} timeLimit={cfg.minutes ? cfg.minutes * 60 : null} title={`Practice · ${cfg.skill} · ${cfg.format === 'any' ? 'mixed' : QTYPE_LABEL[cfg.format as QType]}`} draftKey={`practice-${seed}`} onExit={onExit} />
  }
  return <ItemSession cfg={cfg} seed={seed} onExit={onExit} />
}

function ItemSession({ cfg, seed, onExit }: { cfg: Cfg; seed: number; onExit: () => void }) {
  const { items, report } = useMemo(() => generate({ skill: cfg.skill as 'grammar' | 'vocabulary', topic: cfg.topic, format: cfg.format, difficulty: cfg.difficulty, count: cfg.count, seed }), [cfg, seed])
  const [res, setRes] = useState<Record<string, boolean>>({})
  const [elapsed, setElapsed] = useState(0)
  const [finished, setFinished] = useState(false)
  const exam = cfg.mode === 'exam'
  const n = Object.keys(res).length
  const correct = Object.values(res).filter(Boolean).length
  useEffect(() => { if (finished) return; const t = setInterval(() => setElapsed((e) => e + 1), 1000); return () => clearInterval(t) }, [finished])
  const finish = () => {
    if (finished) return
    setFinished(true)
    const pct = items.length ? correct / items.length : 0
    addAttempt({ skill: cfg.skill, kind: 'generated', title: `Generated ${cfg.skill} set`, score: correct, total: items.length, seconds: elapsed })
    setState((s) => { const l = (s.practiceLevel[cfg.skill] as number) || 2; return { practiceLevel: { ...s.practiceLevel, [cfg.skill]: pct >= 0.8 ? Math.min(3, l + 1) : pct < 0.5 ? Math.max(1, l - 1) : l } } })
  }
  useEffect(() => { if (cfg.minutes && elapsed >= cfg.minutes * 60) finish() })
  useEffect(() => { if (n === items.length && items.length) finish() }, [n]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div>
      <div className="sticky top-0 z-10 -mx-2 mb-5 flex flex-wrap items-center gap-3 border-b border-line bg-paper/95 px-2 py-3 backdrop-blur">
        <Badge tone="accent">{cfg.mode}</Badge><span className="text-sm">{n}/{items.length} answered{!exam || finished ? ` · ${correct} correct` : ''}</span>
        <span className="font-mono text-sm">{cfg.minutes ? fmtTime(cfg.minutes * 60 - elapsed) + ' left' : fmtTime(elapsed)}</span>
        <span className="text-xs text-muted">{report.passed} validated · {report.rejected.length} rejected by validation</span>
        <div className="ml-auto flex gap-2">{!finished && <Button size="sm" variant="outline" onClick={finish}>Finish</Button>}<Button size="sm" variant="ghost" onClick={onExit}>Exit</Button></div>
      </div>
      {finished && (
        <Panel className="mb-6"><div className="font-serif text-4xl">{correct}/{items.length}</div><p className="mt-1 text-sm text-muted">Difficulty will {correct / Math.max(1, items.length) >= 0.8 ? 'increase' : correct / Math.max(1, items.length) < 0.5 ? 'decrease' : 'stay the same'} next time. Mistakes were saved to your notebook.</p><div className="mt-3 flex gap-2"><Button size="sm" onClick={onExit}>New session</Button><Button size="sm" variant="outline" onClick={() => navigate('mistakes')}>Review mistakes</Button></div></Panel>
      )}
      <div className={cx('grid gap-4 md:grid-cols-2', finished && exam && 'opacity-90')}>
        {items.map((it, i) => (
          <ExerciseItem key={it.id} ex={it} n={i + 1} deferred={exam && !finished} hint={cfg.mode === 'learn'} revealed={finished} onAnswer={(ok, given) => {
            setRes((r) => ({ ...r, [it.id]: ok }))
            if (it.word) vocabResult(it.word, ok)
            if (!ok) recordMistake({ skill: cfg.skill, category: it.topic, prompt: it.prompt, given, correct: it.answer[0], explain: it.explain, severity: 2, source: 'Practice Center', lessonId: it.source === 'grammar' ? it.id.split('-').slice(0, -1).join('-') : undefined, retry: it.options && (it.kind === 'mcq' || it.kind === 'identify') ? { kind: 'choice', options: it.options } : { kind: 'text' } })
          }} />
        ))}
      </div>
    </div>
  )
}
