import { useMemo, useState } from 'react'
import { READING, READING_MOCK } from '../data/reading'
import { navigate, useStore, addAttempt, recordMistake } from '../lib/store'
import { getQuery } from '../lib/query'
import { normalize, shuffle } from '../lib/answer'
import { QTYPE_LABEL, type Mode } from '../lib/types'
import { ExamRunner } from '../components/ExamRunner'
import { ModeButtons } from '../components/ModePicker'
import { Explain } from '../components/Explain'
import { Badge, Button, PageHeader, Panel, Tabs, cx, fmtTime } from '../components/ui'
import { P2 } from '../data/reading'
import { useEffect } from 'react'

export default function Reading({ sub }: { sub?: string }) {
  const mode = (getQuery().get('mode') as Mode) || 'practice'
  const attempts = useStore((s) => s.attempts.filter((a) => a.skill === 'reading'))
  const [tab, setTab] = useState<'passages' | 'skills'>('passages')

  if (sub === 'full') return <ExamRunner units={READING_MOCK} mode={mode} timeLimit={mode === 'exam' ? 3600 : null} title="Academic Reading · full test (3 passages, 40 questions)" draftKey={'reading-full-' + mode} onExit={() => navigate('reading')} />
  const passage = READING.find((p) => p.id === sub)
  if (passage) return <ExamRunner units={[passage]} mode={mode} timeLimit={mode === 'exam' ? 20 * 60 : null} title={`Reading · ${passage.title}`} draftKey={`reading-${passage.id}-${mode}`} onExit={() => navigate('reading')} />

  return (
    <div>
      <PageHeader kicker="Skill · Academic Reading" title="Reading" actions={<Button onClick={() => navigate('reading/full?mode=exam')}>Full Reading test · 60 min</Button>}>
        Split-screen passages with highlighting, notes, flagging and evidence-based explanations. Learning mode adds glossary words with Arabic meanings; exam mode removes all help.
      </PageHeader>
      <Tabs value={tab} onChange={setTab} className="mb-6" items={[{ value: 'passages', label: 'Passages' }, { value: 'skills', label: 'Skill trainers' }]} />
      {tab === 'passages' ? (
        <div className="divide-y divide-line rounded-lg border border-line bg-surface">
          {READING.map((p) => {
            const best = attempts.filter((a) => a.title.includes(p.title)).sort((a, b) => b.score - a.score)[0]
            const types = Array.from(new Set(p.groups.map((g) => QTYPE_LABEL[g.type])))
            return (
              <div key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-5">
                <div className="min-w-[240px] flex-1">
                  <div className="flex items-center gap-2 text-xs text-muted"><span className="font-mono">Level {p.level}</span>·<span>{p.topic}</span>·<span>{p.groups.reduce((a, g) => a + g.questions.length, 0)} questions</span>{best && <Badge tone="good">best {best.score}/{best.total}</Badge>}</div>
                  <div className="mt-1 font-serif text-xl">{p.title}</div>
                  <div className="mt-1 text-xs text-muted">{types.join(' · ')}</div>
                </div>
                <ModeButtons onPick={(m) => navigate(`reading/${p.id}?mode=${m}`)} />
              </div>
            )
          })}
        </div>
      ) : <ReadingSkills />}
    </div>
  )
}

function ReadingSkills() {
  const [t, setT] = useState<'skim' | 'scan' | 'para' | 'tfng' | 'keys'>('skim')
  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <nav className="flex flex-row flex-wrap gap-1 lg:flex-col" aria-label="Skill trainers">
        {[['skim', 'Skimming for main ideas'], ['scan', 'Scanning for details'], ['keys', 'Identifying keywords'], ['para', 'Recognising paraphrase'], ['tfng', 'TRUE / FALSE / NOT GIVEN & inference']].map(([id, l]) => (
          <button key={id} onClick={() => setT(id as typeof t)} className={cx('rounded-md px-3 py-2 text-left text-sm', t === id ? 'bg-ink text-paper' : 'hover:bg-sunken')}>{l}</button>
        ))}
        <button onClick={() => navigate('strategies')} className="rounded-md px-3 py-2 text-left text-sm text-accent hover:bg-sunken">Time management guide →</button>
      </nav>
      <div>{t === 'skim' ? <Skim /> : t === 'scan' ? <Scan /> : t === 'para' ? <Para /> : t === 'tfng' ? <TFNGDrill /> : <Keywords />}</div>
    </div>
  )
}

function Skim() {
  const headings = P2.groups[0]
  const [i, setI] = useState(0)
  const [left, setLeft] = useState(25)
  const [pick, setPick] = useState<string | null>(null)
  const q = headings.questions[i]
  const para = P2.paragraphs[i]
  useEffect(() => { setLeft(25); setPick(null) }, [i])
  useEffect(() => { if (pick || left <= 0) return; const t = setTimeout(() => setLeft((l) => l - 1), 1000); return () => clearTimeout(t) }, [left, pick])
  return (
    <Panel title={`Skimming · paragraph ${i + 1} of ${P2.paragraphs.length}`} aside={<span className="font-mono text-sm">{fmtTime(left)}</span>}>
      <p className="mb-3 text-sm text-muted">Read the first and last sentences quickly (25 seconds), then choose the heading that expresses the main idea.</p>
      <p className={cx('font-serif text-[17px] leading-relaxed transition', left <= 0 && !pick && 'blur-sm select-none')}>{para.text}</p>
      <div className="mt-4 grid gap-1.5">
        {headings.options!.map((o) => (
          <button key={o.key} disabled={!!pick} onClick={() => setPick(o.key)} className={cx('rounded border px-3 py-1.5 text-left text-sm', pick && o.key === q.answer[0] ? 'border-good bg-good-soft' : pick === o.key ? 'border-bad bg-bad-soft' : 'border-line hover:border-ink/40')}><span className="mr-2 font-mono text-accent">{o.key}</span>{o.text}</button>
        ))}
      </div>
      {pick && <><Explain bi={q.explain} className="mt-4" /><Button size="sm" className="mt-3" onClick={() => setI((i + 1) % P2.paragraphs.length)}>Next paragraph</Button></>}
    </Panel>
  )
}

function Scan() {
  const targets = useMemo(() => shuffle(READING.flatMap((p) => p.groups.flatMap((g) => g.questions.filter((q) => /\d|[A-Z][a-z]+ [A-Z]/.test(q.evidence)).map((q) => ({ p, q })))), Math.random()).slice(0, 6), [])
  const [i, setI] = useState(0)
  const [start] = useState(Date.now())
  const [found, setFound] = useState<number | null>(null)
  const [wrong, setWrong] = useState(0)
  const t = targets[i]
  const key = (t.q.evidence.match(/\d[\d,.]*|[A-Z][a-zé]+(?: [A-Z][a-zé]+)*/) || [t.q.evidence])[0]
  const sentences = t.p.paragraphs.flatMap((p) => p.text.split(/(?<=[.!?])\s+/))
  return (
    <Panel title={`Scanning · target ${i + 1} of ${targets.length}`}>
      <p className="mb-3 text-sm">Find and click the sentence that contains <b className="rounded bg-mark px-1">{key}</b>. Do not read every word: move your eyes looking only for the shape of the target.</p>
      <div className="max-h-[420px] overflow-y-auto rounded-md border border-line p-4 font-serif text-[16px] leading-relaxed">
        {sentences.map((s, j) => (
          <span key={j} onClick={() => { if (found !== null) return; if (s.includes(key)) setFound(Math.round((Date.now() - start) / 1000)); else setWrong((w) => w + 1) }} className={cx('cursor-pointer rounded hover:bg-sunken', found !== null && s.includes(key) && 'evidence')}>{s} </span>
        ))}
      </div>
      {found !== null && (
        <div className="mt-3 flex items-center gap-3 text-sm"><Badge tone="good">Found</Badge><span>{wrong} wrong click(s). This sentence answers: “{t.q.prompt}” ({QTYPE_LABEL[t.q.type]})</span>
          <Button size="sm" onClick={() => { setFound(null); setWrong(0); setI((i + 1) % targets.length) }}>Next</Button></div>
      )}
    </Panel>
  )
}

function Para() {
  const pairs = useMemo(() => READING.flatMap((p) => p.groups.flatMap((g) => g.questions)).filter((q) => q.paraphrase.includes('→')).map((q) => { const [a, b] = q.paraphrase.split(';')[0].split('→').map((x) => x.trim()); return { a, b, q } }).filter((x) => x.a && x.b), [])
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const cur = pairs[i % pairs.length]
  const opts = useMemo(() => shuffle([cur.b, ...shuffle(pairs.filter((p) => p.b !== cur.b), i + 0.3).slice(0, 3).map((p) => p.b)], i + 0.7), [i]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Panel title="Recognising paraphrase">
      <p className="text-sm text-muted">Which question wording paraphrases the text?</p>
      <p className="mt-2 font-serif text-2xl">“{cur.a}”</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {opts.map((o) => <button key={o} disabled={!!pick} onClick={() => setPick(o)} className={cx('rounded-md border px-3 py-2 text-left text-sm', pick && o === cur.b ? 'border-good bg-good-soft' : pick === o ? 'border-bad bg-bad-soft' : 'border-line hover:border-ink/40')}>{o}</button>)}
      </div>
      {pick && <><Explain bi={cur.q.explain} className="mt-4" /><Button size="sm" className="mt-3" onClick={() => { setPick(null); setI(i + 1) }}>Next</Button></>}
    </Panel>
  )
}

function TFNGDrill() {
  const items = useMemo(() => READING.flatMap((p) => p.groups.filter((g) => g.type === 'tfng' || g.type === 'ynng').flatMap((g) => g.questions.map((q) => ({ q, p, g })))), [])
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const { q, p } = items[i % items.length]
  return (
    <Panel title={`T/F/NG and Y/N/NG drill · ${score} correct`}>
      <p className="text-xs text-muted">{p.title} · {q.type === 'ynng' ? "Writer's views (Y/N/NG)" : 'Facts (T/F/NG)'}</p>
      <p className="mt-2 font-serif text-xl">{q.prompt}</p>
      <details className="mt-2 text-sm text-muted"><summary className="cursor-pointer">Show the relevant part of the text</summary><p className="mt-1 italic">…{p.paragraphs.find((x) => normalize(x.text).includes(normalize(q.evidence)))?.text}</p></details>
      <div className="mt-4 flex gap-2">
        {q.options!.map((o) => <button key={o} disabled={!!pick} onClick={() => { setPick(o); if (o === q.answer[0]) setScore(score + 1); else recordMistake({ skill: 'reading', category: QTYPE_LABEL[q.type], prompt: q.prompt, given: o, correct: q.answer[0], explain: q.explain, severity: 1, source: 'T/F/NG drill', retry: { kind: 'choice', options: q.options } }) }} className={cx('rounded-md border px-4 py-2 text-sm font-medium', pick && o === q.answer[0] ? 'border-good bg-good-soft' : pick === o ? 'border-bad bg-bad-soft' : 'border-line hover:border-ink/40')}>{o}</button>)}
      </div>
      {pick && <><Explain bi={q.explain} className="mt-4" /><Button size="sm" className="mt-3" onClick={() => { setPick(null); if ((i + 1) % items.length === 0) addAttempt({ skill: 'reading', kind: 'practice', title: 'T/F/NG drill', score, total: items.length, seconds: 0 }); setI(i + 1) }}>Next statement</Button></>}
    </Panel>
  )
}

const QUALIFIERS = new Set(['all', 'most', 'some', 'only', 'never', 'always', 'more', 'less', 'usually', 'often', 'first', 'every', 'should', 'may', 'might'])
function Keywords() {
  const qs = useMemo(() => READING.flatMap((p) => p.groups.flatMap((g) => g.questions)).filter((q) => q.prompt.split(' ').length > 6), [])
  const [i, setI] = useState(0)
  const [sel, setSel] = useState<Set<number>>(new Set())
  const [shown, setShown] = useState(false)
  const q = qs[i % qs.length]
  const words = q.prompt.split(' ')
  const ideal = new Set(words.map((w, j) => [w, j] as const).filter(([w]) => /^\d|^[A-Z]/.test(w) && w !== words[0] || QUALIFIERS.has(w.toLowerCase().replace(/\W/g, '')) || (w.length > 7)).map(([, j]) => j))
  return (
    <Panel title="Identifying keywords">
      <p className="mb-3 text-sm text-muted">Click the words you would underline before searching the text: names, numbers, specific nouns and qualifiers (only, most, more).</p>
      <p className="text-xl leading-loose">{words.map((w, j) => <button key={j} onClick={() => setSel((s) => { const n = new Set(s); n.has(j) ? n.delete(j) : n.add(j); return n })} className={cx('mr-1 rounded px-1', sel.has(j) && 'bg-mark', shown && ideal.has(j) && 'ring-2 ring-accent')}>{w}</button>)}</p>
      <div className="mt-4 flex gap-2"><Button size="sm" variant="outline" onClick={() => setShown(true)}>Compare with suggested keywords</Button><Button size="sm" onClick={() => { setI(i + 1); setSel(new Set()); setShown(false) }}>Next question</Button></div>
      {shown && <p className="mt-3 text-sm text-muted">Suggested keywords are outlined. Good keywords are easy to find in the passage (names, numbers) or change the meaning (qualifiers). Then expect them to be paraphrased: “{q.paraphrase || q.evidence}”.</p>}
    </Panel>
  )
}
