import { useState } from 'react'
import { STRATEGIES } from '../data/strategies'
import { SOURCE_BY_ID } from '../data/sources'
import { KB } from '../data/kb'
import { navigate } from '../lib/store'
import { Explain } from '../components/Explain'
import { Badge, Button, PageHeader, Panel, cx } from '../components/ui'

export default function Strategies({ sub }: { sub?: string }) {
  const [id, setId] = useState(sub || STRATEGIES[0].id)
  const s = STRATEGIES.find((x) => x.id === id) || STRATEGIES[0]
  const skills = ['Reading', 'Listening', 'Writing', 'Speaking'] as const
  return (
    <div>
      <PageHeader kicker="Exam Strategies" title="Question-type methods">Each method separates official test rules (from ielts.org) from teaching strategies (third-party methodology). Strategies are advice, not rules.</PageHeader>
      <Panel title="Timing at a glance (official)" className="mb-6"><Explain bi={KB.find((k) => k.id === 'kb-format')!.body} /><div className="mt-3"><Explain bi={KB.find((k) => k.id === 'kb-time-reading')!.body} label="Teaching strategy: reading pace" /></div></Panel>
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Strategies" className="space-y-5">
          {skills.map((sk) => (
            <div key={sk}>
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted">{sk}</div>
              <ul>{STRATEGIES.filter((x) => x.skill === sk).map((x) => <li key={x.id}><button onClick={() => setId(x.id)} className={cx('w-full rounded-md px-3 py-1.5 text-left text-sm', x.id === id ? 'bg-ink text-paper' : 'hover:bg-sunken')}>{x.title}</button></li>)}</ul>
            </div>
          ))}
        </nav>
        <article className="space-y-6">
          <div><Badge>{s.skill}</Badge><h2 className="mt-2 font-serif text-3xl">{s.title}</h2></div>
          <Panel title="What it measures"><Explain bi={s.measures} /><p className="mt-3 text-sm"><span className="font-medium">How to recognise it:</span> {s.recognise}</p></Panel>
          <Panel title="Step-by-step method"><ol className="space-y-3">{s.steps.map((x, i) => <li key={i} className="flex gap-3"><span className="font-serif text-2xl leading-none text-accent">{i + 1}</span><Explain bi={x} className="flex-1" /></li>)}</ol></Panel>
          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Time management"><Explain bi={s.time} /></Panel>
            <Panel title="Common traps"><ul className="space-y-3">{s.traps.map((t, i) => <li key={i}><Explain bi={t} /></li>)}</ul></Panel>
          </div>
          <Panel title="Worked example (annotated)">
            <p className="font-serif text-[16.5px]">{s.worked.question}</p>
            <ol className="mt-3 space-y-1 border-l-2 border-accent pl-4 text-sm">{s.worked.reasoning.map((r, i) => <li key={i}>{r}</li>)}</ol>
          </Panel>
          <div className="flex flex-wrap items-center gap-3">
            {s.practice && <Button onClick={() => navigate(s.practice!.route.includes('?') ? s.practice!.route : s.practice!.route + (s.skill === 'Reading' || s.skill === 'Listening' ? '?mode=learn' : ''))}>{s.practice.label}</Button>}
            <span className="text-xs text-muted">Sources: {s.sources.map((id) => SOURCE_BY_ID[id]?.name).join('; ')}</span>
          </div>
        </article>
      </div>
    </div>
  )
}
