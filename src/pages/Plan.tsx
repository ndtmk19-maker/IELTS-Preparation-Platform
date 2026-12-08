import { useState } from 'react'
import { CheckCircle2, Circle } from 'lucide-react'
import { useStore, setState, navigate, today, getState } from '../lib/store'
import { generatePlan } from '../lib/planner'
import { daysUntil, overview, weakestSkills } from '../lib/analytics'
import { Badge, Button, PageHeader, Panel, Meter, cx } from '../components/ui'

export default function Plan() {
  const plan = useStore((s) => s.plan)
  const profile = useStore((s) => s.profile)
  const st = useStore((s) => s)
  const left = daysUntil(profile.examDate)
  const [days, setDays] = useState<number>(left && left > 0 ? Math.min(30, left) : 14)
  const [custom, setCustom] = useState('')
  const make = (d: number) => {
    const p = generatePlan(getState(), profile, d)
    setState(() => ({ plan: { generated: Date.now(), days: d, intensive: p.intensive, tasks: p.tasks } }))
  }
  const weak = weakestSkills(st)
  const o = overview(st)
  const doneN = plan?.tasks.filter((t) => t.done).length || 0
  const byDay = plan ? Array.from(new Set(plan.tasks.map((t) => t.day))).map((d) => plan.tasks.filter((t) => t.day === d)) : []
  const t = today()
  return (
    <div>
      <PageHeader kicker="Personalised Study Plan" title="Study plan">
        Built from your exam date, daily time ({profile.dailyMinutes} min), target band ({profile.targetBand}) and current weaknesses. Regenerate any time: the plan re-prioritises using your latest results and open mistakes.
      </PageHeader>
      <Panel className="mb-6">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <div className="mb-1.5 text-[12px] font-medium uppercase tracking-wider text-muted">Plan length</div>
            <div className="flex flex-wrap gap-1">{[1, 3, 5, 7, 14, 30].map((d) => <button key={d} onClick={() => setDays(d)} className={cx('rounded-md border px-3 py-1.5 text-sm', days === d ? 'border-ink bg-ink text-paper' : 'border-line')}>{d} {d === 1 ? 'day' : 'days'}</button>)}
              <input value={custom} onChange={(e) => { setCustom(e.target.value); const n = +e.target.value; if (n >= 1 && n <= 60) setDays(n) }} placeholder="custom" className="h-9 w-20 rounded-md border border-line bg-surface px-2 text-sm" aria-label="Custom number of days" />
            </div>
          </div>
          <Button onClick={() => make(days)}>{plan ? 'Regenerate plan' : 'Generate plan'}</Button>
          {left != null && left > 0 && <span className="text-sm text-muted">Exam in {left} days{left <= 14 ? ' · Intensive Preparation Mode recommended' : ''}</span>}
          {!profile.examDate && <button className="text-sm text-accent" onClick={() => navigate('settings')}>Set exam date</button>}
        </div>
        <p className="mt-3 text-xs text-muted">Current priority order (weakest or unassessed first): {weak.map((w) => w + (o[w[0].toUpperCase() as 'L'].band != null ? ` ${o[w[0].toUpperCase() as 'L'].band}` : ' (no data)')).join(' → ')}</p>
      </Panel>
      {plan && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {plan.intensive && <Badge tone="warn">Intensive Preparation Mode</Badge>}
            <span className="text-sm">{doneN}/{plan.tasks.length} tasks done</span>
            <div className="w-48"><Meter value={doneN} max={plan.tasks.length} /></div>
          </div>
          <ol className="space-y-4">
            {byDay.map((tasks) => (
              <li key={tasks[0].day} className={cx('rounded-lg border bg-surface', tasks[0].date === t ? 'border-accent' : 'border-line', tasks[0].date < t && 'opacity-70')}>
                <div className="flex items-baseline gap-3 border-b border-line px-4 py-2">
                  <span className="font-serif text-lg">Day {tasks[0].day}</span>
                  <span className="text-xs text-muted">{new Date(tasks[0].date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}{tasks[0].date === t && ' · today'}</span>
                  <span className="ml-auto font-mono text-xs text-muted">{tasks.reduce((a, x) => a + x.minutes, 0)} min</span>
                </div>
                <ul className="divide-y divide-line">
                  {tasks.map((x) => (
                    <li key={x.id} className="flex items-start gap-3 px-4 py-2.5">
                      <button aria-label={x.done ? 'Mark not done' : 'Mark done'} className="mt-0.5 text-accent" onClick={() => setState((s) => ({ plan: s.plan && { ...s.plan, tasks: s.plan.tasks.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)) } }))}>{x.done ? <CheckCircle2 size={18} /> : <Circle size={18} className="text-muted" />}</button>
                      <div className="flex-1"><button onClick={() => navigate(x.route)} className={cx('text-left text-sm font-medium hover:text-accent', x.done && 'text-muted line-through')}>{x.title}</button><div className="text-xs text-muted">{x.why}</div></div>
                      <Badge>{x.skill}</Badge><span className="font-mono text-xs text-muted">{x.minutes}′</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
