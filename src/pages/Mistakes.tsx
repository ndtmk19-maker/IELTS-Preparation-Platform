import { useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useStore, resolveMistake, navigate, setState, askTutor } from '../lib/store'
import { normalize } from '../lib/answer'
import { GRAMMAR_BY_ID } from '../data/grammar'
import { Explain } from '../components/Explain'
import { Badge, Button, Empty, PageHeader, Panel, cx, inputCls } from '../components/ui'
import type { Mistake } from '../lib/types'

const DAY = 86400000
/** Spaced re-check: a mistake becomes due again 1, 3, 7 days after it was last seen depending on frequency. */
export const isDue = (m: Mistake) => !m.resolved || Date.now() - m.lastSeen > [7, 3, 1][Math.min(2, m.count - 1)] * DAY * 4

export default function Mistakes() {
  const all = useStore((s) => s.mistakes)
  const [skill, setSkill] = useState('all')
  const [cat, setCat] = useState('all')
  const [status, setStatus] = useState<'open' | 'resolved' | 'all'>('open')
  const [sort, setSort] = useState<'recent' | 'frequent' | 'severe'>('recent')
  const [revise, setRevise] = useState<Mistake[] | null>(null)
  const cats = Array.from(new Set(all.map((m) => m.category)))
  const list = useMemo(() => {
    const l = all.filter((m) => (skill === 'all' || m.skill === skill) && (cat === 'all' || m.category === cat) && (status === 'all' || (status === 'open' ? !m.resolved : m.resolved)))
    return l.slice().sort((a, b) => sort === 'recent' ? b.lastSeen - a.lastSeen : sort === 'frequent' ? b.count - a.count : b.severity - a.severity)
  }, [all, skill, cat, status, sort])
  if (revise) return <Revision items={revise} onEnd={() => setRevise(null)} />
  const byCat = Object.entries(all.filter((m) => !m.resolved).reduce<Record<string, number>>((a, m) => ({ ...a, [m.category]: (a[m.category] || 0) + m.count }), {})).sort((a, b) => b[1] - a[1]).slice(0, 6)
  const sel = 'h-9 rounded-md border border-line bg-surface px-2 text-sm'
  return (
    <div>
      <PageHeader kicker="Intelligent Mistake Notebook" title="Mistake Notebook" actions={<Button disabled={!list.filter((m) => !m.resolved).length} onClick={() => setRevise(list.filter((m) => !m.resolved).slice(0, 15))}><RotateCcw size={14} /> Revise filtered ({Math.min(15, list.filter((m) => !m.resolved).length)})</Button>}>
        Every incorrect answer across the platform is recorded with your answer, the correct answer, and a bilingual explanation. Answer a mistake correctly in a revision session to mark it as corrected; recurring items come back for spaced review.
      </PageHeader>
      {all.length === 0 ? <Empty title="No mistakes recorded yet">Complete any exercise, test or writing task. Mistakes appear here automatically.</Empty> : (
        <>
          <div className="mb-6 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
            <div className="bg-surface p-4"><div className="text-[11px] uppercase tracking-wider text-muted">Open</div><div className="font-serif text-3xl">{all.filter((m) => !m.resolved).length}</div></div>
            <div className="bg-surface p-4"><div className="text-[11px] uppercase tracking-wider text-muted">Corrected</div><div className="font-serif text-3xl text-good">{all.filter((m) => m.resolved).length}</div></div>
            <div className="bg-surface p-4 sm:col-span-2"><div className="text-[11px] uppercase tracking-wider text-muted">Most frequent problem areas</div><div className="mt-1 flex flex-wrap gap-1.5">{byCat.map(([c, n]) => <button key={c} onClick={() => setCat(c)}><Badge tone="bad">{c} ×{n}</Badge></button>)}</div></div>
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            <select className={sel} value={skill} onChange={(e) => setSkill(e.target.value)} aria-label="Skill"><option value="all">All skills</option>{['listening', 'reading', 'writing', 'speaking', 'grammar', 'vocabulary'].map((s) => <option key={s}>{s}</option>)}</select>
            <select className={sel} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category"><option value="all">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
            <select className={sel} value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Status"><option value="open">Open</option><option value="resolved">Corrected</option><option value="all">All</option></select>
            <select className={sel} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort"><option value="recent">Most recent</option><option value="frequent">Most frequent</option><option value="severe">Most severe</option></select>
          </div>
          <ul className="space-y-3">
            {list.map((m) => (
              <li key={m.id}>
                <details className="group rounded-lg border border-line bg-surface">
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
                    <Badge tone={m.resolved ? 'good' : 'bad'}>{m.resolved ? 'corrected' : m.skill}</Badge>
                    <span className="text-xs text-muted">{m.category}</span>
                    <span className="flex-1 truncate text-sm">{m.prompt}</span>
                    {m.count > 1 && <span className="font-mono text-xs text-bad">×{m.count}</span>}
                    <span className="text-xs text-muted">{new Date(m.lastSeen).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                  </summary>
                  <div className="border-t border-line px-4 py-4">
                    <p className="text-[15px]">{m.prompt}</p>
                    <dl className="mt-3 grid grid-cols-[120px_1fr] gap-y-1 text-sm">
                      <dt className="text-muted">Your answer</dt><dd className="font-mono text-bad">{m.given}</dd>
                      <dt className="text-muted">Correct answer</dt><dd className="font-mono text-good">{m.correct}</dd>
                      {m.rule && <><dt className="text-muted">Rule / clue</dt><dd>{m.rule}</dd></>}
                      <dt className="text-muted">Source</dt><dd>{m.source}</dd>
                    </dl>
                    <Explain bi={m.explain} className="mt-3" />
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.lessonId && GRAMMAR_BY_ID[m.lessonId] && <Button size="sm" variant="soft" onClick={() => navigate('grammar/' + m.lessonId)}>Lesson: {GRAMMAR_BY_ID[m.lessonId].title}</Button>}
                      <Button size="sm" variant="outline" onClick={() => setRevise([m])}>Retry now</Button>
                      <Button size="sm" variant="ghost" onClick={() => askTutor('Mistake: ' + m.category, `${m.prompt}\nMy answer: ${m.given}\nCorrect: ${m.correct}\n${m.explain.en}`)}>Ask tutor</Button>
                      <Button size="sm" variant="ghost" onClick={() => setState((s) => ({ mistakes: s.mistakes.filter((x) => x.id !== m.id) }))}>Delete</Button>
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function Revision({ items, onEnd }: { items: Mistake[]; onEnd: () => void }) {
  const [i, setI] = useState(0)
  const [v, setV] = useState('')
  const [res, setRes] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const m = items[i]
  if (!m) return <Panel><div className="font-serif text-4xl">{score}/{items.length}</div><p className="mt-1 text-sm text-muted">Correct answers marked those mistakes as corrected. Missed items stay open and their count increases.</p><Button className="mt-4" onClick={onEnd}>Back to notebook</Button></Panel>
  const correctKey = m.correct.split(' — ')[0]
  const check = (given: string) => {
    const ok = normalize(given) === normalize(correctKey) || normalize(given) === normalize(m.correct)
    setRes(ok)
    if (ok) setScore((s) => s + 1)
    resolveMistake(m.id, ok)
  }
  return (
    <Panel title={`Revision ${i + 1} of ${items.length}`}>
      <p className="text-xs text-muted">{m.category} · from {m.source}</p>
      <p className="mt-2 text-[16px]">{m.prompt}</p>
      {m.retry?.kind === 'choice' && m.retry.options ? (
        <div className="mt-4 flex flex-wrap gap-2">{m.retry.options.map((o) => <button key={o} disabled={res !== null} onClick={() => { setV(o); check(o) }} className={cx('rounded-md border px-3 py-1.5 text-sm', res !== null && normalize(o) === normalize(correctKey) ? 'border-good bg-good-soft' : v === o && res === false ? 'border-bad bg-bad-soft' : 'border-line')}>{o}</button>)}</div>
      ) : (
        <div className="mt-4 flex gap-2"><input className={inputCls} value={v} disabled={res !== null} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && check(v)} aria-label="Your answer" /><Button variant="soft" disabled={res !== null || !v.trim()} onClick={() => check(v)}>Check</Button></div>
      )}
      {res !== null && (
        <div className="mt-4">
          <p className={cx('text-sm font-medium', res ? 'text-good' : 'text-bad')}>{res ? 'Corrected.' : `Answer: ${m.correct}`}</p>
          <Explain bi={m.explain} className="mt-2" />
          <Button size="sm" className="mt-3" onClick={() => { setI(i + 1); setV(''); setRes(null) }}>Next</Button>
        </div>
      )}
    </Panel>
  )
}
