import { useMemo, useState } from 'react'
import { Volume2, BookmarkPlus } from 'lucide-react'
import { LISTENING, transcriptText } from '../data/listening'
import { VOCAB_BY_WORD } from '../data/vocab'
import { navigate, useStore, addVocab, addAttempt } from '../lib/store'
import { getQuery } from '../lib/query'
import { normalize, shuffle } from '../lib/answer'
import { speak } from '../lib/speech'
import { QTYPE_LABEL, type Accent, type Mode } from '../lib/types'
import { ExamRunner } from '../components/ExamRunner'
import { ModeButtons } from '../components/ModePicker'
import { Badge, Button, PageHeader, Panel, Tabs, cx, inputCls } from '../components/ui'

export default function Listening({ sub }: { sub?: string }) {
  const mode = (getQuery().get('mode') as Mode) || 'practice'
  const attempts = useStore((s) => s.attempts.filter((a) => a.skill === 'listening'))
  const [tab, setTab] = useState<'parts' | 'dictation' | 'gap' | 'vocab'>('parts')

  if (sub === 'full') return <ExamRunner units={LISTENING} mode={mode} timeLimit={mode === 'exam' ? 32 * 60 : null} title="Listening · full test (4 parts, 40 questions)" draftKey={'listening-full-' + mode} onExit={() => navigate('listening')} />
  const part = LISTENING.find((p) => p.id === sub)
  if (part) return <ExamRunner units={[part]} mode={mode} timeLimit={mode === 'exam' ? 10 * 60 : null} title={`Listening Part ${part.part} · ${part.title}`} draftKey={`listening-${part.id}-${mode}`} onExit={() => navigate('listening')} />

  return (
    <div>
      <PageHeader kicker="Skill · Listening" title="Listening" actions={<Button onClick={() => navigate('listening/full?mode=exam')}>Full Listening test · ~30 min</Button>}>
        Four parts in the official sequence: social conversation, social monologue, academic discussion, academic lecture. Exam mode plays each recording once; practice mode adds replay, speed control and a synchronised transcript.
      </PageHeader>
      <Tabs value={tab} onChange={setTab} className="mb-6" items={[{ value: 'parts', label: 'Sections' }, { value: 'dictation', label: 'Dictation & accents' }, { value: 'gap', label: 'Gap-filling' }, { value: 'vocab', label: 'Vocabulary extraction' }]} />
      {tab === 'parts' && (
        <div className="divide-y divide-line rounded-lg border border-line bg-surface">
          {LISTENING.map((p) => {
            const best = attempts.filter((a) => a.title.includes(p.title)).sort((a, b) => b.score - a.score)[0]
            return (
              <div key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-5">
                <div className="font-serif text-4xl text-muted/60">{p.part}</div>
                <div className="min-w-[240px] flex-1">
                  <div className="flex items-center gap-2 text-xs text-muted">{p.scenario}{best && <Badge tone="good">best {best.score}/{best.total}</Badge>}</div>
                  <div className="mt-0.5 font-serif text-xl">{p.title}</div>
                  <div className="mt-1 text-xs text-muted">{Array.from(new Set(p.groups.map((g) => QTYPE_LABEL[g.type]))).join(' · ')} · accents {Array.from(new Set(p.segments.map((s) => s.accent.replace('en-', '')))).join('/')}</div>
                </div>
                <ModeButtons onPick={(m) => navigate(`listening/${p.id}?mode=${m}`)} />
              </div>
            )
          })}
        </div>
      )}
      {tab === 'dictation' && <Dictation />}
      {tab === 'gap' && <GapFill />}
      {tab === 'vocab' && <Extract />}
    </div>
  )
}

function diff(target: string, typed: string) {
  const t = normalize(target).split(' ')
  const g = new Set(normalize(typed).split(' '))
  return t.map((w) => ({ w, ok: g.has(w) }))
}

function Dictation() {
  const [accent, setAccent] = useState<Accent | 'any'>('any')
  const pool = useMemo(() => LISTENING.flatMap((p) => p.segments).filter((s) => s.text.split(' ').length >= 6 && s.text.split(' ').length <= 22 && (accent === 'any' || s.accent === accent)), [accent])
  const [i, setI] = useState(0)
  const [typed, setTyped] = useState('')
  const [checked, setChecked] = useState(false)
  const seg = pool[i % Math.max(1, pool.length)]
  if (!seg) return <p className="text-sm text-muted">No sentences for this accent.</p>
  const res = diff(seg.text, typed)
  return (
    <Panel title="Dictation" aside={
      <select value={accent} onChange={(e) => { setAccent(e.target.value as Accent | 'any'); setI(0) }} className="h-8 rounded border border-line bg-surface px-2 text-sm" aria-label="Accent">
        <option value="any">All accents</option><option value="en-GB">British</option><option value="en-US">American</option><option value="en-AU">Australian</option><option value="en-NZ">New Zealand</option>
      </select>}>
      <p className="text-sm text-muted">Listen and type exactly what you hear. Dictation trains you to hear function words, plurals and numbers, which cause many spelling errors.</p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={() => speak(seg.text, { accent: seg.accent, gender: seg.gender })}><Volume2 size={14} /> Play ({seg.accent.replace('en-', '')})</Button>
        <Button size="sm" variant="outline" onClick={() => speak(seg.text, { accent: seg.accent, gender: seg.gender, rate: 0.75 })}>Slow</Button>
      </div>
      <textarea value={typed} onChange={(e) => { setTyped(e.target.value); setChecked(false) }} className="mt-3 h-24 w-full rounded-md border border-line bg-surface p-3 outline-none focus:border-accent" aria-label="Your dictation" />
      <div className="mt-2 flex gap-2"><Button size="sm" variant="soft" onClick={() => { setChecked(true); addAttempt({ skill: 'listening', kind: 'practice', title: 'Dictation', score: res.filter((r) => r.ok).length, total: res.length, seconds: 30 }) }} disabled={!typed.trim()}>Check</Button><Button size="sm" variant="ghost" onClick={() => { setI(i + 1); setTyped(''); setChecked(false) }}>Next sentence</Button></div>
      {checked && <p className="mt-3 text-[16px] leading-relaxed">{res.map((r, j) => <span key={j} className={cx('mr-1 rounded px-0.5', r.ok ? 'text-good' : 'bg-bad-soft text-bad')}>{r.w}</span>)}<span className="ml-2 font-mono text-xs text-muted">{res.filter((r) => r.ok).length}/{res.length}</span></p>}
    </Panel>
  )
}

function GapFill() {
  const items = useMemo(() => shuffle(LISTENING.flatMap((p) => p.groups.flatMap((g) => g.questions.filter((q) => !q.options && !g.options).map((q) => ({ p, q })))), 0.5), [])
  const [i, setI] = useState(0)
  const [v, setV] = useState('')
  const [done, setDone] = useState(false)
  const { p, q } = items[i % items.length]
  const seg = p.segments.find((s) => normalize(s.text).includes(normalize(q.evidence)))!
  const ans = q.answer.find((a) => normalize(seg.text).includes(normalize(a))) || q.answer[0]
  const gapped = seg.text.replace(new RegExp(ans.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '______')
  const ok = done && q.answer.some((a) => normalize(a) === normalize(v))
  return (
    <Panel title={`Gap-filling · Part ${p.part}`}>
      <Button size="sm" onClick={() => speak(seg.text, { accent: seg.accent, gender: seg.gender })}><Volume2 size={14} /> Play</Button>
      <p className="mt-3 font-serif text-lg">{gapped}</p>
      <div className="mt-3 flex gap-2"><input className={inputCls + ' max-w-xs'} value={v} onChange={(e) => setV(e.target.value)} aria-label="Missing word" /><Button onClick={() => setDone(true)} variant="soft">Check</Button></div>
      {done && <p className={cx('mt-2 text-sm', ok ? 'text-good' : 'text-bad')}>{ok ? 'Correct.' : `Answer: ${ans}`} <span className="text-muted">({seg.speaker})</span></p>}
      <Button size="sm" variant="ghost" className="mt-2" onClick={() => { setI(i + 1); setV(''); setDone(false) }}>Next</Button>
    </Panel>
  )
}

function Extract() {
  const bank = useStore((s) => s.vocab)
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {LISTENING.map((p) => {
        const words = Array.from(new Set((transcriptText(p).toLowerCase().match(/[a-z-]{5,}/g) || []).filter((w) => VOCAB_BY_WORD[w])))
        const longWords = Array.from(new Set((transcriptText(p).match(/\b[a-z]{9,}\b/g) || []))).slice(0, 8)
        return (
          <Panel key={p.id} title={`Part ${p.part} · ${p.title}`}>
            <div className="mb-2 text-xs text-muted">Academic words from the bank found in this recording</div>
            <div className="flex flex-wrap gap-2">{words.length ? words.map((w) => <span key={w} className="rounded border border-line px-2 py-0.5 text-sm">{w} <span lang="ar" className="text-muted">{VOCAB_BY_WORD[w].ar}</span></span>) : <span className="text-sm text-muted">None from the core bank.</span>}</div>
            <div className="mt-3 mb-2 text-xs text-muted">Other useful words</div>
            <div className="flex flex-wrap gap-1.5">
              {longWords.map((w) => <button key={w} disabled={!!bank[w]} onClick={() => addVocab(w, 'listening:' + p.id)} className="inline-flex items-center gap-1 rounded bg-sunken px-2 py-0.5 text-sm disabled:opacity-50"><BookmarkPlus size={12} />{w}</button>)}
            </div>
          </Panel>
        )
      })}
    </div>
  )
}
