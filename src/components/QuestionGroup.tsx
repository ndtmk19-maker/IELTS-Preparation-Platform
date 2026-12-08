import type { Group, Mode, Question } from '../lib/types'
import { letter } from '../lib/answer'
import { MapVisual } from './Charts'
import { cx } from './ui'

type Props = {
  group: Group
  unitId: string
  answers: Record<string, string>
  setAnswer: (key: string, v: string) => void
  flags: Record<string, boolean>
  locked: boolean
  mode: Mode
  current: string | null
  onFocusQ: (key: string) => void
  verdict?: (key: string) => 'right' | 'wrong' | null
}

export const qkey = (unitId: string, n: number) => `${unitId}:${n}`

export function displayAnswer(g: Group, q: Question): string {
  const a = q.answer[0]
  if (q.type === 'mcq' && q.options) return `${a} — ${q.options[a.charCodeAt(0) - 65]}`
  const opt = g.options?.find((o) => o.key === a)
  if (opt && opt.text !== a) return `${a} — ${opt.text}`
  return a
}

function Num({ n, flagged, state }: { n: number; flagged?: boolean; state?: 'right' | 'wrong' | null }) {
  return (
    <span className={cx('inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded border px-1 font-mono text-[12px] font-medium', state === 'right' ? 'border-good bg-good-soft text-good' : state === 'wrong' ? 'border-bad bg-bad-soft text-bad' : 'border-ink/60 text-ink', flagged && 'ring-2 ring-warn ring-offset-1 ring-offset-surface')}>
      {n}
    </span>
  )
}

export function QuestionGroup({ group: g, unitId, answers, setAnswer, flags, locked, current, onFocusQ, verdict }: Props) {
  const choiceTypes = ['tfng', 'ynng', 'mcq']
  const selectTypes = ['heading', 'matchInfo', 'matchFeature', 'sentenceEnding', 'summary', 'matching', 'map']
  const k = (n: number) => qkey(unitId, n)

  const input = (q: Question, inline = false) => {
    const key = k(q.n)
    return (
      <input
        id={'q-' + key}
        aria-label={`Question ${q.n}`}
        value={answers[key] || ''}
        disabled={locked}
        autoComplete="off"
        spellCheck={false}
        onFocus={() => onFocusQ(key)}
        onChange={(e) => setAnswer(key, e.target.value)}
        placeholder={String(q.n)}
        className={cx('rounded border bg-surface px-2 font-mono text-[13px] text-ink outline-none focus:border-accent', inline ? 'mx-1 h-7 w-36 align-baseline' : 'h-8 w-full max-w-xs', verdict?.(key) === 'wrong' ? 'border-bad' : verdict?.(key) === 'right' ? 'border-good' : 'border-ink/40')}
      />
    )
  }

  const select = (q: Question) => {
    const key = k(q.n)
    return (
      <select
        id={'q-' + key}
        aria-label={`Question ${q.n}`}
        value={answers[key] || ''}
        disabled={locked}
        onFocus={() => onFocusQ(key)}
        onChange={(e) => setAnswer(key, e.target.value)}
        className={cx('h-8 rounded border bg-surface px-2 text-[13px] text-ink outline-none focus:border-accent', verdict?.(key) === 'wrong' ? 'border-bad' : verdict?.(key) === 'right' ? 'border-good' : 'border-ink/40')}
      >
        <option value="">—</option>
        {g.options!.map((o) => <option key={o.key} value={o.key}>{o.key}{g.type === 'summary' || g.type === 'map' || g.type === 'matchInfo' ? '' : ''}</option>)}
      </select>
    )
  }

  // render a layout row with {{n}} placeholders replaced by inputs
  const fill = (text: string) => {
    const parts = text.split(/(\{\{\d+\}\})/)
    return parts.map((p, i) => {
      const m = p.match(/\{\{(\d+)\}\}/)
      if (!m) return <span key={i}>{p}</span>
      const q = g.questions.find((x) => x.n === +m[1])!
      return (
        <span key={i} className="whitespace-nowrap">
          <Num n={q.n} flagged={flags[k(q.n)]} state={verdict?.(k(q.n))} />
          {input(q, true)}
        </span>
      )
    })
  }

  return (
    <section className="mb-8" aria-labelledby={'g-' + unitId + g.id}>
      <p id={'g-' + unitId + g.id} className="mb-3 text-[13.5px] leading-relaxed font-medium text-ink">{g.instructions}</p>

      {g.options && selectTypes.includes(g.type) && g.type !== 'map' && (
        <div className="mb-4 rounded-md border border-line bg-sunken/60 p-3">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">{g.type === 'heading' ? 'List of headings' : g.type === 'summary' ? 'Word list' : 'Options'}</div>
          <ul className="grid gap-1 text-[13.5px] sm:grid-cols-1">
            {g.options.map((o) => <li key={o.key} className="flex gap-2"><span className="w-8 shrink-0 font-mono font-semibold text-accent">{o.key}</span><span>{o.text}</span></li>)}
          </ul>
        </div>
      )}

      {g.visual && <div className="mb-4"><MapVisual spec={g.visual} /></div>}

      {g.layout ? (
        <div className="rounded-md border border-line bg-surface p-4">
          {g.layout.title && <div className="mb-3 font-serif text-[17px] font-medium">{g.layout.title}</div>}
          {g.layout.kind === 'table' ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[13.5px]">
                <tbody>
                  {g.layout.rows.map((r, i) => (
                    <tr key={i} className={i === 0 ? 'border-b-2 border-ink/60 font-semibold' : 'border-b border-line'}>
                      {r.map((c, j) => <td key={j} className="px-2 py-2 leading-9">{fill(c)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : g.layout.kind === 'flow' ? (
            <ol className="space-y-0">
              {g.layout.rows.map((r, i) => (
                <li key={i} className="flex flex-col items-center">
                  <div className="w-full max-w-md rounded border border-ink/30 px-3 py-2 text-center text-[13.5px] leading-9">{fill(r[0])}</div>
                  {i < g.layout!.rows.length - 1 && <span aria-hidden className="py-0.5 text-muted">↓</span>}
                </li>
              ))}
            </ol>
          ) : (
            <ul className="space-y-1.5 text-[14px] leading-9">{g.layout.rows.map((r, i) => <li key={i}>• {fill(r[0])}</li>)}</ul>
          )}
        </div>
      ) : (
        <ol className="space-y-4">
          {g.questions.map((q) => {
            const key = k(q.n)
            const isCur = current === key
            return (
              <li key={q.n} id={'wrap-' + key} className={cx('rounded-md px-2 py-2 transition-colors', isCur && 'bg-accent-soft/50')}>
                <div className="flex gap-3">
                  <Num n={q.n} flagged={flags[key]} state={verdict?.(key)} />
                  <div className="min-w-0 flex-1">
                    {choiceTypes.includes(q.type) ? (
                      <fieldset>
                        <legend className="mb-2 text-[14px] leading-relaxed text-ink">{q.prompt}</legend>
                        <div className={cx('grid gap-1', q.type !== 'mcq' && 'sm:grid-cols-3')}>
                          {q.options!.map((o, i) => {
                            const val = q.type === 'mcq' ? letter(i) : o
                            const checked = answers[key] === val
                            return (
                              <label key={o} className={cx('flex cursor-pointer items-start gap-2 rounded border px-2.5 py-1.5 text-[13.5px]', checked ? 'border-accent bg-accent-soft' : 'border-line hover:border-ink/40', locked && 'cursor-default')}>
                                <input type="radio" className="mt-1 accent-[var(--accent)]" name={key} value={val} checked={checked} disabled={locked} onFocus={() => onFocusQ(key)} onChange={() => setAnswer(key, val)} id={i === 0 ? 'q-' + key : undefined} />
                                {q.type === 'mcq' && <span className="font-mono font-semibold text-accent">{val}</span>}
                                <span>{o}</span>
                              </label>
                            )
                          })}
                        </div>
                      </fieldset>
                    ) : selectTypes.includes(q.type) ? (
                      <div className="flex flex-wrap items-center gap-3 text-[14px]">
                        <span className="flex-1">{q.prompt}</span>
                        {select(q)}
                      </div>
                    ) : (
                      <div className="text-[14px] leading-9">
                        {q.prompt.includes('______') ? (
                          q.prompt.split('______').map((part, i, arr) => (
                            <span key={i}>{part}{i < arr.length - 1 && input(q, true)}</span>
                          ))
                        ) : (
                          <div className="space-y-1"><div>{q.prompt}</div>{input(q)}</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
