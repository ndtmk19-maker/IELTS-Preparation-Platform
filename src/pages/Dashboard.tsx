import { ArrowRight, Flame, Clock, Target, CheckCircle2, Circle } from 'lucide-react'
import { navigate, setState, today, useStore } from '../lib/store'
import { daysUntil, overview, streak, grammarMastery, vocabMastery } from '../lib/analytics'
import { GRAMMAR } from '../data/grammar'
import { TrendChart } from '../components/Charts'
import { Badge, Button, Empty, Meter, Panel, cx } from '../components/ui'

export default function Dashboard() {
  const s = useStore((x) => x)
  const o = overview(s)
  const days = daysUntil(s.profile.examDate)
  const todayKey = today()
  const todayTasks = s.plan?.tasks.filter((t) => t.date === todayKey) || []
  const next = todayTasks.find((t) => !t.done)
  const minutesToday = Math.round((s.studyLog[todayKey] || 0) / 60)
  const items = s.attempts.flatMap((a) => a.items || [])
  const acc = items.length ? items.filter((i) => i.correct).length / items.length : null
  const banded = s.attempts.filter((a) => a.band != null && a.total >= 10)
  const gm = grammarMastery(s, GRAMMAR.length)
  const vm = vocabMastery(s)
  const st = streak(s)
  const recent = s.mistakes.filter((m) => !m.resolved).slice(-4).reverse()
  const display = o.overall ?? o.partial

  const skills = [
    { k: 'Listening', e: o.L, r: 'listening' },
    { k: 'Reading', e: o.R, r: 'reading' },
    { k: 'Writing', e: o.W, r: 'writing' },
    { k: 'Speaking', e: o.S, r: 'speaking' },
  ]

  return (
    <div className="space-y-8">
      {/* Hero row */}
      <section className="grid gap-8 border-b border-line pb-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1 className="mt-2 font-serif text-[40px] leading-[1.05] font-medium tracking-tight md:text-[48px]">
            {s.profile.name ? `Welcome back, ${s.profile.name}.` : 'Your IELTS preparation, measured.'}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
            {!s.profile.onboarded
              ? 'Start with the diagnostic so every lesson, exercise and plan is personalised to your level and exam date.'
              : next
                ? <>Recommended next: <button className="font-medium text-accent underline-offset-4 hover:underline" onClick={() => navigate(next.route)}>{next.title}</button>. {next.why}</>
                : o.complete ? 'All four skills have estimates. Keep your streak going with today\'s plan.' : 'Some skills have no data yet. Practise them so your estimate becomes reliable.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {!s.profile.onboarded ? (
              <Button onClick={() => navigate('diagnostic')}>Take the diagnostic <ArrowRight size={16} /></Button>
            ) : next ? (
              <Button onClick={() => navigate(next.route)}>Continue: {next.title.split(':')[0]} <ArrowRight size={16} /></Button>
            ) : (
              <Button onClick={() => navigate(s.plan ? 'plan' : 'plan')}>{s.plan ? 'Open study plan' : 'Generate a study plan'} <ArrowRight size={16} /></Button>
            )}
            <Button variant="outline" onClick={() => navigate('mock')}>Mock exam</Button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
          <div className="col-span-3 bg-surface p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-muted">{o.complete ? 'Estimated overall band' : 'Partial estimate'}</span>
              <Badge tone={o.complete ? 'accent' : 'warn'}>{o.complete ? 'all 4 skills' : `${skills.filter((x) => x.e.band != null).length}/4 skills`}</Badge>
            </div>
            <div className="mt-2 flex items-end gap-4">
              <span className={cx('font-serif text-[72px] leading-[0.85]', display == null && 'text-muted')}>{display != null ? display.toFixed(1) : '—'}</span>
              <div className="pb-1 text-sm text-muted">
                <div>Target <span className="font-medium text-ink">{s.profile.targetBand.toFixed(1)}</span></div>
                <div>CEFR <span className="font-medium text-ink">{display != null ? o.cefr : '—'}</span> · goal {s.profile.targetCefr}</div>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted">{display == null ? 'No assessment data yet: complete activities to get an estimate.' : 'Estimate from your activity on this platform; not an official IELTS result.'}</p>
          </div>
          <div className="bg-surface p-4"><div className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-muted"><Target size={12} /> Exam</div><div className="mt-1 font-serif text-2xl">{days == null ? '—' : Math.max(0, days)}</div><div className="text-xs text-muted">{days == null ? <button className="underline" onClick={() => navigate('settings')}>set date</button> : 'days left'}</div></div>
          <div className="bg-surface p-4"><div className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-muted"><Flame size={12} /> Streak</div><div className="mt-1 font-serif text-2xl">{st}</div><div className="text-xs text-muted">{st === 1 ? 'day' : 'days'}</div></div>
          <div className="bg-surface p-4"><div className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-muted"><Clock size={12} /> Today</div><div className="mt-1 font-serif text-2xl">{minutesToday}</div><div className="text-xs text-muted">of {s.profile.dailyMinutes} min</div></div>
        </div>
      </section>

      {/* Skills strip */}
      <section aria-label="Skill estimates" className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {skills.map(({ k, e, r }) => (
          <button key={k} onClick={() => navigate(r)} className="group bg-surface p-5 text-left hover:bg-sunken/50">
            <div className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-wider text-muted">{k}<ArrowRight size={14} className="opacity-0 transition-opacity group-hover:opacity-100" /></div>
            <div className={cx('mt-2 font-serif text-4xl', e.band == null && 'text-muted')}>{e.band != null ? e.band.toFixed(1) : '—'}</div>
            <div className="mt-2"><Meter value={e.band ?? 0} max={9} tone={e.band != null && e.band >= s.profile.targetBand ? 'good' : 'accent'} label={k + ' band'} /></div>
            <div className="mt-2 text-xs text-muted">{e.basis}</div>
          </button>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Panel title="Today's objectives" aside={<button className="text-xs text-accent" onClick={() => navigate('plan')}>Full plan</button>}>
            {!s.plan ? (
              <Empty title="No study plan yet" action={<Button size="sm" onClick={() => navigate('plan')}>Create plan</Button>}>Your plan schedules lessons, practice, vocabulary and mock exams up to your exam date.</Empty>
            ) : todayTasks.length === 0 ? (
              <p className="text-sm text-muted">Nothing scheduled for today. Your plan may have ended. Regenerate it from the Study Plan page.</p>
            ) : (
              <ul className="divide-y divide-line">
                {todayTasks.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 py-2.5">
                    <button aria-label={t.done ? 'Mark not done' : 'Mark done'} onClick={() => setState((x) => ({ plan: x.plan && { ...x.plan, tasks: x.plan.tasks.map((y) => (y.id === t.id ? { ...y, done: !y.done } : y)) } }))} className="text-accent">
                      {t.done ? <CheckCircle2 size={18} /> : <Circle size={18} className="text-muted" />}
                    </button>
                    <button onClick={() => navigate(t.route)} className={cx('flex-1 text-left text-sm', t.done && 'text-muted line-through')}>{t.title}</button>
                    <span className="font-mono text-xs text-muted">{t.minutes}′</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Band score evolution">
            {banded.length < 2 ? (
              <p className="text-sm text-muted">Complete at least two Reading or Listening sets (10+ questions) to see a trend. {banded.length === 1 && `So far: ${banded[0].title} — band ${banded[0].band}.`}</p>
            ) : (
              <TrendChart label="Band by attempt" yMin={3} yMax={9} points={banded.slice(-12).map((a) => ({ x: new Date(a.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' · ' + a.skill, y: a.band! }))} format={(v) => v.toFixed(1)} />
            )}
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Progress">
            <dl className="space-y-4 text-sm">
              <div><div className="flex justify-between"><dt>Exercises completed</dt><dd className="font-mono">{items.length}</dd></div></div>
              <div><div className="mb-1 flex justify-between"><dt>Accuracy</dt><dd className="font-mono">{acc == null ? '—' : Math.round(acc * 100) + '%'}</dd></div><Meter value={acc ?? 0} /></div>
              <div><div className="mb-1 flex justify-between"><dt>Grammar lessons mastered</dt><dd className="font-mono">{gm.mastered}/{gm.total}</dd></div><Meter value={gm.pct} /></div>
              <div><div className="mb-1 flex justify-between"><dt>Vocabulary mastered</dt><dd className="font-mono">{vm.mastered}/{vm.total || 0}</dd></div><Meter value={vm.total ? vm.mastered / vm.total : 0} tone="good" /></div>
              <div className="flex justify-between"><dt>Mock exams taken</dt><dd className="font-mono">{s.attempts.filter((a) => a.kind === 'mock').length}</dd></div>
            </dl>
          </Panel>
          <Panel title="Recent mistakes" aside={<button className="text-xs text-accent" onClick={() => navigate('mistakes')}>Notebook</button>}>
            {recent.length === 0 ? <p className="text-sm text-muted">No open mistakes. They are recorded automatically from every exercise.</p> : (
              <ul className="space-y-3">
                {recent.map((m) => (
                  <li key={m.id} className="text-sm">
                    <div className="flex items-center gap-2"><Badge tone="bad">{m.category}</Badge>{m.count > 1 && <span className="text-xs text-muted">×{m.count}</span>}</div>
                    <div className="mt-1 line-clamp-2 text-ink/90">{m.prompt}</div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}
