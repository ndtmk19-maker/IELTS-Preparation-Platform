import { BookOpenCheck, Dumbbell, Timer } from 'lucide-react'
import type { Mode } from '../lib/types'
import { cx } from './ui'

export function ModeButtons({ onPick, examLabel }: { onPick: (m: Mode) => void; examLabel?: string }) {
  const items: { m: Mode; l: string; icon: typeof Timer; d: string }[] = [
    { m: 'learn', l: 'Learn', icon: BookOpenCheck, d: 'Guided hints, glossary and Arabic meanings' },
    { m: 'practice', l: 'Practice', icon: Dumbbell, d: 'Check answers, optional hints, dictionary' },
    { m: 'exam', l: examLabel || 'Exam', icon: Timer, d: 'Timed, no assistance until you submit' },
  ]
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ m, l, icon: Icon, d }) => (
        <button key={m} title={d} onClick={() => onPick(m)} className={cx('inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[13px] font-medium', m === 'exam' ? 'border-ink bg-ink text-paper hover:brightness-125' : 'border-line bg-surface hover:border-accent hover:text-accent')}>
          <Icon size={14} /> {l}
        </button>
      ))}
    </div>
  )
}
