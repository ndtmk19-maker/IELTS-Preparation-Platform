import type { ReactNode } from 'react'
import type { Bi, ExplainLang } from '../lib/types'
import { setState, useStore } from '../lib/store'
import { cx } from './ui'

/** Renders an educational explanation according to the global explanation-language mode. */
export function Explain({ bi, className, label }: { bi: Bi; className?: string; label?: ReactNode }) {
  const mode = useStore((s) => s.settings.explain)
  return (
    <div className={cx('space-y-2 text-[14px] leading-relaxed', className)}>
      {label && <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</div>}
      {mode !== 'ar' && <p className="whitespace-pre-line text-ink">{bi.en}</p>}
      {mode !== 'en' && (
        <p lang="ar" dir="rtl" className={cx('whitespace-pre-line text-ink', mode === 'both' && 'border-r-2 border-accent/40 pr-3 text-[14.5px]')}>
          {bi.ar}
        </p>
      )}
    </div>
  )
}

export function LangSwitch({ compact }: { compact?: boolean }) {
  const mode = useStore((s) => s.settings.explain)
  const opts: { v: ExplainLang; l: string; t: string }[] = [
    { v: 'en', l: 'EN', t: 'English only' },
    { v: 'both', l: compact ? 'EN·ع' : 'EN + عربي', t: 'English and Arabic' },
    { v: 'ar', l: 'عربي', t: 'Arabic only' },
  ]
  return (
    <div role="radiogroup" aria-label="Explanation language" className="inline-flex rounded-md border border-line bg-sunken p-0.5">
      {opts.map((o) => (
        <button
          key={o.v}
          role="radio"
          aria-checked={mode === o.v}
          title={'Explanations: ' + o.t}
          onClick={() => setState((s) => ({ settings: { ...s.settings, explain: o.v } }))}
          className={cx('rounded px-2.5 py-1 text-[12px] font-medium', mode === o.v ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink')}
        >
          {o.l}
        </button>
      ))}
    </div>
  )
}
