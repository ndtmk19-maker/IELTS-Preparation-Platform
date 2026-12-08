import { useState } from 'react'
import { Check, X, RotateCcw } from 'lucide-react'
import type { GEx } from '../data/grammar'
import { checkGrammarAnswer } from '../lib/generator'
import { Explain } from './Explain'
import { Button, cx, inputCls } from './ui'

export function isExCorrect(ex: GEx, given: string) {
  if (ex.kind === 'mcq' || ex.kind === 'identify') return given.trim() === ex.answer[0].trim()
  return checkGrammarAnswer(ex, given)
}

const KIND_LABEL: Record<GEx['kind'], string> = { mcq: 'Multiple choice', gap: 'Fill in the blank', correct: 'Sentence correction', identify: 'Error identification', transform: 'Sentence transformation', order: 'Sentence ordering' }

/** One exercise in any of the supported formats. In "deferred" mode, feedback is hidden (assessment). */
export function ExerciseItem({ ex, n, onAnswer, deferred, hint, revealed }: { ex: GEx; n?: number; onAnswer: (correct: boolean, given: string) => void; deferred?: boolean; hint?: boolean; revealed?: boolean }) {
  const [given, setGiven] = useState(ex.kind === 'correct' ? ex.prompt : '')
  const [built, setBuilt] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const value = ex.kind === 'order' ? built.map((i) => ex.options![i]).join(' ') : given
  const ok = done && isExCorrect(ex, value)
  const submit = (v = value) => {
    if (done || !v.trim()) return
    setDone(true)
    onAnswer(isExCorrect(ex, v), v)
  }
  const showFb = done && !deferred
  return (
    <div className={cx('rounded-lg border p-4', showFb ? (ok ? 'border-good/50 bg-good-soft/40' : 'border-bad/50 bg-bad-soft/40') : 'border-line bg-surface')}>
      <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted">{n != null && <span className="font-mono">{n}.</span>}{KIND_LABEL[ex.kind]}<span className="ml-auto font-mono">L{ex.level}</span></div>
      {ex.kind !== 'correct' && ex.kind !== 'identify' && ex.kind !== 'order' && <p className="mb-3 text-[15px] leading-relaxed">{ex.prompt}</p>}
      {ex.kind === 'correct' && <p className="mb-2 text-sm text-muted">Rewrite the sentence correctly:</p>}
      {ex.kind === 'identify' && <p className="mb-2 text-sm text-muted">Click the part of the sentence that contains the error.</p>}
      {ex.kind === 'order' && <p className="mb-2 text-sm text-muted">{ex.prompt}</p>}

      {(ex.kind === 'mcq' || ex.kind === 'identify') && (
        <div className={cx('flex flex-wrap gap-2', ex.kind === 'identify' && 'text-[16px]')}>
          {ex.options!.map((o) => (
            <button key={o} disabled={done} onClick={() => { setGiven(o); submit(o) }} className={cx('rounded-md border px-3 py-1.5 text-sm transition-colors', done && !deferred && o === ex.answer[0] ? 'border-good bg-good-soft' : done && given === o ? (deferred ? 'border-accent bg-accent-soft' : 'border-bad bg-bad-soft') : 'border-line bg-surface hover:border-ink/40')}>{o}</button>
          ))}
        </div>
      )}
      {(ex.kind === 'gap' || ex.kind === 'transform' || ex.kind === 'correct') && (
        <div className="flex gap-2">
          <input value={given} disabled={done} onChange={(e) => setGiven(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} className={inputCls} aria-label="Your answer" />
          <Button variant="soft" disabled={done || !given.trim()} onClick={() => submit()}>Check</Button>
        </div>
      )}
      {ex.kind === 'order' && (
        <div>
          <div className="mb-2 min-h-10 rounded-md border border-dashed border-line px-3 py-2 text-[15px]">{value || <span className="text-muted">Click the words in order…</span>}</div>
          <div className="flex flex-wrap gap-2">
            {ex.options!.map((w, i) => <button key={i} disabled={done || built.includes(i)} onClick={() => setBuilt([...built, i])} className="rounded border border-line bg-surface px-2.5 py-1 text-sm disabled:opacity-30">{w}</button>)}
            <Button size="sm" variant="ghost" disabled={done} onClick={() => setBuilt([])}><RotateCcw size={13} /> Reset</Button>
            <Button size="sm" variant="soft" disabled={done || built.length !== ex.options!.length} onClick={() => submit()}>Check</Button>
          </div>
        </div>
      )}
      {hint && !done && <p className="mt-3 text-xs text-muted">Guided hint: {ex.explain.en}</p>}
      {(showFb || (revealed && done)) && (
        <div className="mt-3 border-t border-line pt-3">
          <div className={cx('mb-1 flex items-center gap-1 text-sm font-medium', ok ? 'text-good' : 'text-bad')}>{ok ? <><Check size={15} /> Correct</> : <><X size={15} /> Correct answer: <span className="font-mono">{ex.answer[0]}</span></>}</div>
          {!ok && <p className="mb-2 text-xs text-muted">Your answer: <span className="font-mono">{value}</span></p>}
          <Explain bi={ex.explain} />
        </div>
      )}
    </div>
  )
}
