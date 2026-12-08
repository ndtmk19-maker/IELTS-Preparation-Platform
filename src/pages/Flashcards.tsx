import { useEffect, useMemo, useState } from 'react'
import { Plus, Volume2 } from 'lucide-react'
import { useStore, setState, logStudy } from '../lib/store'
import { newCard, review, mastery } from '../lib/srs'
import { speak } from '../lib/speech'
import { SPEAKING_PHRASES } from '../data/speaking'
import { STRATEGIES } from '../data/strategies'
import { GRAMMAR } from '../data/grammar'
import { VOCAB } from '../data/vocab'
import { Badge, Button, Empty, Field, PageHeader, Panel, Meter, inputCls, cx } from '../components/ui'
import type { Card } from '../lib/types'

const BUILTIN: Record<string, () => Card[]> = {
  'Academic vocabulary': () => VOCAB.filter((v) => v.freq >= 2).map((v) => newCard({ deck: 'Academic vocabulary', front: v.word, back: v.def + ' · ' + v.colloc[0], backAr: v.ar, source: 'builtin' })),
  Synonyms: () => VOCAB.filter((v) => v.syn.length).map((v) => newCard({ deck: 'Synonyms', front: `Synonym of "${v.word}"?`, back: v.syn.join(', '), source: 'builtin' })),
  'Grammar rules': () => GRAMMAR.map((g) => newCard({ deck: 'Grammar rules', front: g.title + ': pattern?', back: g.formula, backAr: g.mistakes[0].ar, source: 'builtin' })),
  'Common IELTS mistakes': () => GRAMMAR.flatMap((g) => g.mistakes).map((m) => newCard({ deck: 'Common IELTS mistakes', front: `Correct this: ${m.wrong}`, back: m.right + ' — ' + m.en, backAr: m.ar, source: 'builtin' })),
  'Speaking expressions': () => SPEAKING_PHRASES.map((p) => newCard({ deck: 'Speaking expressions', front: p.use, back: p.en, backAr: p.ar, source: 'builtin' })),
  'Exam strategies': () => STRATEGIES.map((s) => newCard({ deck: 'Exam strategies', front: s.title + ': first step?', back: s.steps[0].en + ' Timing: ' + s.time.en, backAr: s.steps[0].ar, source: 'builtin' })),
  'Writing structures': () => [['Task 1 overview opener', 'Overall, … whereas …'], ['Task 2 thesis (opinion)', 'I largely agree with this view, because … and …'], ['Concession', 'Admittedly, … . Nevertheless, …'], ['Example signpost', 'A case in point is …'], ['Comparison', 'X was twice as high as Y.'], ['Trend', 'X rose steadily from … to … between … and …']].map(([f, b]) => newCard({ deck: 'Writing structures', front: f, back: b, source: 'builtin' })),
}

export default function Flashcards() {
  const cards = useStore((s) => s.cards)
  const [deck, setDeck] = useState<string | null>(null)
  const [studying, setStudying] = useState(false)
  const decks = useMemo(() => Array.from(new Set(cards.map((c) => c.deck))), [cards])
  const due = (d: string | null) => cards.filter((c) => (!d || c.deck === d) && c.due <= Date.now())
  const [form, setForm] = useState({ deck: 'My cards', front: '', back: '' })

  if (studying) return <Study cards={due(deck).slice(0, 30)} onEnd={() => setStudying(false)} />
  return (
    <div>
      <PageHeader kicker="Flashcards · spaced repetition" title="Flashcards" actions={<Button disabled={!due(null).length} onClick={() => { setDeck(null); setStudying(true) }}>Daily review ({due(null).length} due)</Button>}>
        Cards are scheduled with an SM-2 algorithm from your actual recall: hard cards return soon, easy cards wait longer. Wrong answers, saved words and writing errors create cards automatically.
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          {decks.length === 0 ? <Empty title="No cards yet">Add a built-in deck or create your own cards.</Empty> : (
            <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
              {decks.map((d) => {
                const dc = cards.filter((c) => c.deck === d)
                const m = dc.filter((c) => mastery(c) === 'mastered').length
                return (
                  <li key={d} className="flex flex-wrap items-center gap-4 px-5 py-4">
                    <div className="min-w-[180px] flex-1"><div className="font-medium">{d}</div><div className="mt-1 flex items-center gap-2 text-xs text-muted">{dc.length} cards · {m} mastered<div className="w-24"><Meter value={m} max={dc.length} tone="good" /></div></div></div>
                    <Badge tone={due(d).length ? 'accent' : 'neutral'}>{due(d).length} due</Badge>
                    <Button size="sm" variant="outline" disabled={!due(d).length} onClick={() => { setDeck(d); setStudying(true) }}>Study</Button>
                    <Button size="sm" variant="ghost" onClick={() => setState((s) => ({ cards: s.cards.filter((c) => c.deck !== d) }))}>Remove</Button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <div className="space-y-6">
          <Panel title="Add a built-in deck">
            <div className="flex flex-wrap gap-2">{Object.keys(BUILTIN).map((k) => <Button key={k} size="sm" variant="outline" disabled={decks.includes(k)} onClick={() => setState((s) => ({ cards: [...s.cards, ...BUILTIN[k]()] }))}><Plus size={13} />{k}</Button>)}</div>
          </Panel>
          <Panel title="Create a card">
            <div className="space-y-3">
              <Field label="Deck"><input className={inputCls} value={form.deck} onChange={(e) => setForm({ ...form, deck: e.target.value })} list="decks" /><datalist id="decks">{decks.map((d) => <option key={d} value={d} />)}</datalist></Field>
              <Field label="Front"><input className={inputCls} value={form.front} onChange={(e) => setForm({ ...form, front: e.target.value })} /></Field>
              <Field label="Back"><input className={inputCls} value={form.back} onChange={(e) => setForm({ ...form, back: e.target.value })} /></Field>
              <Button size="sm" disabled={!form.front.trim() || !form.back.trim()} onClick={() => { setState((s) => ({ cards: [...s.cards, newCard({ deck: form.deck || 'My cards', front: form.front, back: form.back, source: 'custom' })] })); setForm({ ...form, front: '', back: '' }) }}>Add card</Button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function Study({ cards, onEnd }: { cards: Card[]; onEnd: () => void }) {
  const [queue, setQueue] = useState(cards)
  const [flip, setFlip] = useState(false)
  const [done, setDone] = useState(0)
  const [start] = useState(Date.now())
  const c = queue[0]
  const explain = useStore((s) => s.settings.explain)
  useEffect(() => { if (!c) logStudy((Date.now() - start) / 1000) }, [!c]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!c) { return <Panel><div className="font-serif text-4xl">{done} reviews</div><p className="mt-1 text-sm text-muted">Session complete. Next reviews are scheduled automatically.</p><Button className="mt-4" onClick={onEnd}>Back to decks</Button></Panel> }
  const grade = (g: 0 | 3 | 4 | 5) => {
    const nc = review(c, g)
    setState((s) => ({ cards: s.cards.map((x) => (x.id === c.id ? nc : x)) }))
    setDone(done + 1)
    setFlip(false)
    setQueue(g === 0 ? [...queue.slice(1), nc] : queue.slice(1))
  }
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex justify-between text-sm text-muted"><span>{c.deck}</span><span>{queue.length} left</span></div>
      <button onClick={() => setFlip(!flip)} className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-xl border border-line bg-surface p-8 text-center shadow-sm" aria-label="Flip card">
        <div className="font-serif text-3xl">{c.front}</div>
        {flip && <div className="mt-6 w-full border-t border-line pt-5">
          {explain !== 'ar' && <p className="text-[16px]">{c.back}</p>}
          {c.backAr && explain !== 'en' && <p lang="ar" dir="rtl" className="mt-2 text-[16px]">{c.backAr}</p>}
        </div>}
        {!flip && <span className="mt-6 text-xs text-muted">Recall the answer, then tap to reveal</span>}
      </button>
      <div className="mt-2 flex justify-center"><Button size="sm" variant="ghost" onClick={() => speak(c.front.replace(/[^\w\s'-]/g, ''), { accent: 'en-GB' })}><Volume2 size={14} /> Pronounce</Button></div>
      {flip && (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {([[0, 'Again', 'border-bad text-bad'], [3, 'Hard', 'border-warn text-warn'], [4, 'Good', 'border-accent text-accent'], [5, 'Easy', 'border-good text-good']] as const).map(([g, l, cls]) => (
            <button key={l} onClick={() => grade(g)} className={cx('rounded-md border bg-surface py-2 text-sm font-medium', cls)}>{l}</button>
          ))}
        </div>
      )}
      <div className="mt-6 text-center"><Button size="sm" variant="ghost" onClick={onEnd}>End session</Button></div>
    </div>
  )
}
