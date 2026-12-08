import { useMemo, useState } from 'react'
import { Volume2, BookmarkPlus, Check } from 'lucide-react'
import { VOCAB, VOCAB_CATS, VOCAB_BY_WORD, type Word } from '../data/vocab'
import { useStore, addVocab, vocabResult, recordMistake, addAttempt } from '../lib/store'
import { generate } from '../lib/generator'
import { findIssues } from '../lib/writingEval'
import { mastery } from '../lib/srs'
import { shuffle } from '../lib/answer'
import { speak } from '../lib/speech'
import { ExerciseItem } from '../components/Exercise'
import { Explain } from '../components/Explain'
import { Badge, Button, Empty, PageHeader, Panel, Tabs, cx, inputCls } from '../components/ui'

export default function Vocabulary() {
  const [tab, setTab] = useState<'browse' | 'practice' | 'bank'>('browse')
  return (
    <div>
      <PageHeader kicker="Vocabulary Center" title="Academic vocabulary">
        Words organised by topic, CEFR level, target band and frequency, each with Arabic meaning, pronunciation, collocations, word family and the mistakes learners typically make.
      </PageHeader>
      <Tabs value={tab} onChange={setTab} className="mb-6" items={[{ value: 'browse', label: 'Word bank' }, { value: 'practice', label: 'Exercises' }, { value: 'bank', label: 'My Vocabulary Bank' }]} />
      {tab === 'browse' && <Browse />}
      {tab === 'practice' && <Practice />}
      {tab === 'bank' && <MyBank />}
    </div>
  )
}

function Entry({ v }: { v: Word }) {
  const saved = useStore((s) => !!s.vocab[v.word])
  return (
    <article className="rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-3xl">{v.word}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted"><span className="font-mono">{v.ipa}</span><span>{v.pos}</span><Badge tone="accent">{v.cefr}</Badge><Badge>Band {v.band}+</Badge><Badge tone="info">{v.cat}</Badge><span className="text-xs">frequency {'●'.repeat(v.freq)}{'○'.repeat(3 - v.freq)}</span></div>
        </div>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => speak(v.word, { accent: 'en-GB' })}><Volume2 size={14} /> UK</Button>
          <Button size="sm" variant="ghost" onClick={() => speak(v.word, { accent: 'en-US' })}><Volume2 size={14} /> US</Button>
          <Button size="sm" variant={saved ? 'soft' : 'outline'} disabled={saved} onClick={() => addVocab(v.word, 'bank', { en: v.def, ar: v.ar })}>{saved ? <Check size={14} /> : <BookmarkPlus size={14} />}{saved ? 'Saved' : 'Save'}</Button>
        </div>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="space-y-2 text-[14.5px]">
          <p>{v.def}</p>
          <p lang="ar" dir="rtl" className="text-[16px]">{v.ar}</p>
          <ul className="space-y-1 font-serif text-[16px] italic text-ink/90">{v.ex.map((e) => <li key={e}>“{e}”</li>)}</ul>
        </div>
        <dl className="grid grid-cols-[110px_1fr] gap-y-1.5 text-sm">
          <dt className="text-muted">Synonyms</dt><dd>{v.syn.join(', ') || '—'}</dd>
          <dt className="text-muted">Antonyms</dt><dd>{v.ant.join(', ') || '—'}</dd>
          <dt className="text-muted">Collocations</dt><dd>{v.colloc.join(' · ')}</dd>
          <dt className="text-muted">Word family</dt><dd>{v.family.join(', ')}</dd>
          <dt className="text-muted">IELTS use</dt><dd>{v.ielts}</dd>
        </dl>
      </div>
      <Explain label="Common mistake" bi={v.mistake} className="mt-4 rounded-md bg-warn-soft/60 p-3" />
    </article>
  )
}

function Browse() {
  const [cat, setCat] = useState('all')
  const [cefr, setCefr] = useState('all')
  const [band, setBand] = useState(9)
  const [sort, setSort] = useState<'alpha' | 'freq' | 'band' | 'weak'>('freq')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const bank = useStore((s) => s.vocab)
  const list = useMemo(() => {
    let l = VOCAB.filter((v) => (cat === 'all' || v.cat === cat) && (cefr === 'all' || v.cefr === cefr) && v.band <= band && (!q || v.word.includes(q.toLowerCase()) || v.ar.includes(q)))
    if (sort === 'alpha') l = l.slice().sort((a, b) => a.word.localeCompare(b.word))
    if (sort === 'freq') l = l.slice().sort((a, b) => b.freq - a.freq)
    if (sort === 'band') l = l.slice().sort((a, b) => a.band - b.band)
    if (sort === 'weak') l = l.filter((v) => bank[v.word]?.wrong).sort((a, b) => (bank[b.word]?.wrong || 0) - (bank[a.word]?.wrong || 0))
    return l
  }, [cat, cefr, band, sort, q, bank])
  const sel = 'h-9 rounded-md border border-line bg-surface px-2 text-sm'
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          <input className={inputCls + ' max-w-[180px]'} placeholder="Search (EN/عربي)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search words" />
          <select className={sel} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Topic"><option value="all">All topics</option>{VOCAB_CATS.map((c) => <option key={c}>{c}</option>)}</select>
          <select className={sel} value={cefr} onChange={(e) => setCefr(e.target.value)} aria-label="CEFR"><option value="all">All CEFR</option><option>B1</option><option>B2</option><option>C1</option></select>
          <select className={sel} value={band} onChange={(e) => setBand(+e.target.value)} aria-label="Target band"><option value={9}>Any band</option><option value={6}>Up to 6</option><option value={6.5}>Up to 6.5</option><option value={7}>Up to 7</option></select>
          <select className={sel} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort"><option value="freq">Most frequent</option><option value="band">By band</option><option value="alpha">A–Z</option><option value="weak">My weak words</option></select>
        </div>
        <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto rounded-lg border border-line bg-surface">
          {list.map((v) => (
            <li key={v.word}><button onClick={() => setOpen(v.word)} className={cx('flex w-full items-center gap-3 px-4 py-2.5 text-left', open === v.word ? 'bg-accent-soft' : 'hover:bg-sunken/50')}>
              <span className="flex-1"><span className="font-medium">{v.word}</span> <span className="text-xs text-muted">{v.pos}</span></span>
              <span lang="ar" className="text-sm text-muted">{v.ar.split('؛')[0]}</span>
              {bank[v.word] && <span className="h-1.5 w-1.5 rounded-full bg-accent" title="In your bank" />}
            </button></li>
          ))}
          {list.length === 0 && <li className="p-4 text-sm text-muted">No words match these filters.</li>}
        </ul>
      </div>
      <div className="lg:sticky lg:top-4 lg:self-start">{open ? <Entry v={VOCAB_BY_WORD[open]} /> : <Empty title="Select a word">Choose a word to see its full entry.</Empty>}</div>
    </div>
  )
}

function Practice() {
  const [cat, setCat] = useState('any')
  const [fmt, setFmt] = useState('any')
  const [seed, setSeed] = useState(Math.random())
  const level = useStore((s) => (s.practiceLevel.vocabulary as 1 | 2 | 3) || 2)
  const [special, setSpecial] = useState<'none' | 'match' | 'construct'>('none')
  const [score, setScore] = useState({ c: 0, t: 0 })
  const { items, report } = useMemo(() => generate({ skill: 'vocabulary', topic: cat, format: fmt === 'any' ? 'any' : fmt === 'gap' ? 'gap' : 'mcq', difficulty: level, count: 8, seed }), [cat, fmt, level, seed])
  const filtered = fmt === 'syn' ? items.filter((i) => i.id.startsWith('v-syn')) : fmt === 'tr' ? items.filter((i) => i.id.startsWith('v-tr')) : items
  const sel = 'h-9 rounded-md border border-line bg-surface px-2 text-sm'
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <select className={sel} value={cat} onChange={(e) => { setCat(e.target.value); setSeed(Math.random()) }} aria-label="Topic"><option value="any">All topics</option>{VOCAB_CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <select className={sel} value={special === 'none' ? fmt : special} onChange={(e) => { const v = e.target.value; if (v === 'match' || v === 'construct') setSpecial(v); else { setSpecial('none'); setFmt(v) } setSeed(Math.random()) }} aria-label="Format">
          <option value="any">Mixed formats</option><option value="mcq">Multiple choice</option><option value="syn">Synonyms</option><option value="tr">Translation (Arabic → English)</option><option value="gap">Context, collocation &amp; word family</option><option value="match">Word matching</option><option value="construct">Sentence construction</option>
        </select>
        <Button size="sm" variant="outline" onClick={() => { setSeed(Math.random()); setScore({ c: 0, t: 0 }) }}>New set</Button>
        <span className="ml-auto text-xs text-muted">Adaptive level {level} · {report.passed} items passed validation{report.rejected.length ? `, ${report.rejected.length} rejected` : ''} · score {score.c}/{score.t}</span>
      </div>
      {special === 'match' ? <Matching key={seed} cat={cat} /> : special === 'construct' ? <Construct key={seed} cat={cat} /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((it, i) => (
            <ExerciseItem key={seed + it.id} ex={it} n={i + 1} onAnswer={(ok, given) => {
              setScore((s) => ({ c: s.c + (ok ? 1 : 0), t: s.t + 1 }))
              if (it.word) vocabResult(it.word, ok)
              if (!ok) { recordMistake({ skill: 'vocabulary', category: it.topic, prompt: it.prompt, given, correct: it.answer[0], explain: it.explain, severity: 1, source: 'Vocabulary exercise', retry: it.options ? { kind: 'choice', options: it.options } : { kind: 'text' } }); if (it.word) addVocab(it.word, 'mistake', { en: VOCAB_BY_WORD[it.word]?.def, ar: VOCAB_BY_WORD[it.word]?.ar }) }
              if (score.t + 1 === filtered.length) addAttempt({ skill: 'vocabulary', kind: 'generated', title: 'Vocabulary set', score: score.c + (ok ? 1 : 0), total: filtered.length, seconds: filtered.length * 20 })
            }} />
          ))}
        </div>
      )}
    </div>
  )
}

function Matching({ cat }: { cat: string }) {
  const words = useMemo(() => shuffle(VOCAB.filter((v) => cat === 'any' || v.cat === cat), Math.random()).slice(0, 5), [cat])
  const defs = useMemo(() => shuffle(words, Math.random()), [words])
  const [pick, setPick] = useState<string | null>(null)
  const [matched, setMatched] = useState<Record<string, boolean>>({})
  const [wrong, setWrong] = useState<string | null>(null)
  return (
    <Panel title="Match each word to its definition">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">{words.map((w) => <button key={w.word} disabled={matched[w.word]} onClick={() => setPick(w.word)} className={cx('block w-full rounded-md border px-3 py-2 text-left', matched[w.word] ? 'border-good bg-good-soft' : pick === w.word ? 'border-accent bg-accent-soft' : 'border-line')}>{w.word}</button>)}</div>
        <div className="space-y-2">{defs.map((d) => <button key={d.word} disabled={matched[d.word] || !pick} onClick={() => { if (pick === d.word) { setMatched({ ...matched, [d.word]: true }); vocabResult(d.word, true) } else { setWrong(d.word); vocabResult(pick!, false); setTimeout(() => setWrong(null), 600) } setPick(null) }} className={cx('block w-full rounded-md border px-3 py-2 text-left text-sm', matched[d.word] ? 'border-good bg-good-soft' : wrong === d.word ? 'border-bad bg-bad-soft' : 'border-line')}>{d.def}</button>)}</div>
      </div>
      {Object.keys(matched).length === words.length && <p className="mt-4 text-sm text-good">All matched.</p>}
    </Panel>
  )
}

function Construct({ cat }: { cat: string }) {
  const [w] = useState(() => shuffle(VOCAB.filter((v) => cat === 'any' || v.cat === cat), Math.random())[0])
  const [s, setS] = useState('')
  const [fb, setFb] = useState<null | { ok: boolean; msgs: string[] }>(null)
  const check = () => {
    const lower = s.toLowerCase()
    const forms = [w.word, ...w.family.map((f) => f.split(' ')[0])].map((x) => x.toLowerCase())
    const msgs: string[] = []
    const uses = forms.some((f) => lower.includes(f.slice(0, Math.max(4, f.length - 2))))
    if (!uses) msgs.push(`Use "${w.word}" (or a form from its family) in your sentence.`)
    if (s.trim().split(/\s+/).length < 7) msgs.push('Write a full sentence of at least 7 words.')
    const colloc = w.colloc.find((c) => lower.includes(c.toLowerCase()))
    if (colloc) msgs.push(`Good: you used the collocation "${colloc}".`)
    findIssues(s, 2).forEach((i) => msgs.push(`Check "${i.text}": ${i.explain.en}`))
    const ok = uses && s.trim().split(/\s+/).length >= 7
    vocabResult(w.word, ok)
    setFb({ ok, msgs })
  }
  return (
    <Panel title="Sentence construction">
      <p className="text-sm text-muted">Write an IELTS-style sentence using:</p>
      <p className="mt-1 font-serif text-3xl">{w.word} <span className="text-base text-muted">({w.pos}) — {w.def}</span></p>
      <p className="mt-1 text-sm text-muted">Try a collocation: {w.colloc.join(', ')}</p>
      <textarea value={s} onChange={(e) => setS(e.target.value)} className="mt-3 h-24 w-full rounded-md border border-line bg-surface p-3 outline-none focus:border-accent" aria-label="Your sentence" />
      <Button size="sm" variant="soft" onClick={check} disabled={!s.trim()}>Check my sentence</Button>
      {fb && <ul className={cx('mt-3 space-y-1 text-sm', fb.ok ? 'text-good' : 'text-bad')}>{fb.msgs.map((m) => <li key={m}>• {m}</li>)}{fb.ok && fb.msgs.length === 0 && <li>Looks good. Compare with: “{w.ex[0]}”</li>}</ul>}
    </Panel>
  )
}

function MyBank() {
  const vocab = useStore((s) => s.vocab)
  const cards = useStore((s) => s.cards.filter((c) => c.deck === 'Vocabulary Bank'))
  const words = Object.values(vocab).sort((a, b) => b.added - a.added)
  if (!words.length) return <Empty title="Your bank is empty">Save words from the word bank, select words in passages, or get vocabulary questions wrong: they are added automatically.</Empty>
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted"><th className="px-4 py-2">Word</th><th>Meaning</th><th>Source</th><th>Accuracy</th><th>Mastery</th></tr></thead>
        <tbody>
          {words.map((w) => {
            const card = cards.find((c) => c.source === 'vocab:' + w.word)
            const v = VOCAB_BY_WORD[w.word]
            const total = w.correct + w.wrong
            return (
              <tr key={w.word} className="border-b border-line last:border-0">
                <td className="px-4 py-2 font-medium">{w.word}</td>
                <td className="max-w-xs truncate text-muted">{v ? <span lang="ar">{v.ar}</span> : card?.back}</td>
                <td className="text-xs text-muted">{w.source}</td>
                <td className="font-mono text-xs">{total ? `${w.correct}/${total}` : '—'}</td>
                <td>{card ? <Badge tone={mastery(card) === 'mastered' ? 'good' : mastery(card) === 'new' ? 'neutral' : 'warn'}>{mastery(card)}</Badge> : '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
