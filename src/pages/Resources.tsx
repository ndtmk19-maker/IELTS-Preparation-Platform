import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { SOURCES } from '../data/sources'
import { KB } from '../data/kb'
import { Explain } from '../components/Explain'
import { Badge, PageHeader, Panel, Tabs } from '../components/ui'

const EXTRA = [
  { name: 'IELTS Academic sample test questions (official)', url: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test', skill: 'All', kind: 'Official sample exams' },
  { name: 'IELTS Writing band descriptors (official)', url: 'https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail', skill: 'Writing', kind: 'Assessment criteria' },
  { name: 'British Council – Prepare for IELTS', url: 'https://takeielts.britishcouncil.org/take-ielts/prepare', skill: 'All', kind: 'Official preparation' },
  { name: 'IDP – IELTS preparation', url: 'https://ielts.idp.com/prepare', skill: 'All', kind: 'Official preparation' },
  { name: 'Cambridge English – IELTS preparation', url: 'https://www.cambridgeenglish.org/exams-and-tests/ielts/preparation/', skill: 'All', kind: 'Official preparation' },
  { name: 'E2 IELTS (YouTube)', url: 'https://www.youtube.com/c/E2IELTS', skill: 'All', kind: 'Educational videos' },
  { name: 'IELTS Liz – lessons and tips', url: 'https://ieltsliz.com/', skill: 'All', kind: 'Free materials' },
  { name: 'IELTS Simon – daily lessons', url: 'https://ielts-simon.com/', skill: 'Writing', kind: 'Free materials' },
]

export default function Resources() {
  const [tab, setTab] = useState<'links' | 'books' | 'kb' | 'registry'>('links')
  return (
    <div>
      <PageHeader kicker="Resources & knowledge base" title="Resources">Official materials, reference books and the verified knowledge base used by the tutor. This platform&apos;s content is original and is not official Cambridge, British Council or IDP material.</PageHeader>
      <Tabs value={tab} onChange={setTab} className="mb-6" items={[{ value: 'links', label: 'Official & free' }, { value: 'books', label: 'Reference books' }, { value: 'kb', label: 'Knowledge base' }, { value: 'registry', label: 'Source registry' }]} />
      {tab === 'links' && <ul className="divide-y divide-line rounded-lg border border-line bg-surface">{EXTRA.map((r) => <li key={r.url} className="flex flex-wrap items-center gap-3 px-5 py-3"><Badge tone="accent">{r.kind}</Badge><Badge>{r.skill}</Badge><a href={r.url} target="_blank" rel="noreferrer" className="flex-1 text-sm hover:text-accent">{r.name}</a><ExternalLink size={14} className="text-muted" /></li>)}</ul>}
      {tab === 'books' && (
        <div className="grid gap-4 md:grid-cols-2">
          {SOURCES.filter((s) => s.kind === 'publisher').map((s) => (
            <Panel key={s.id} title={s.name}>
              <p className="text-xs text-muted">Access: {s.access}</p>
              {s.verified.length > 0 ? <ul className="mt-2 list-disc pl-5 text-sm">{s.verified.map((v) => <li key={v}>{v}</li>)}</ul> : <p className="mt-2 text-sm text-muted">No contents were analysed; listed as a recommended resource only.</p>}
              <a href={s.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm text-accent">Publisher page <ExternalLink size={12} /></a>
            </Panel>
          ))}
        </div>
      )}
      {tab === 'kb' && <div className="space-y-4">{KB.map((k) => <Panel key={k.id} title={k.title} aside={<Badge tone={k.official ? 'accent' : 'neutral'}>{k.official ? 'official rule' : 'teaching strategy'}</Badge>}><Explain bi={k.body} /><p className="mt-2 text-xs text-muted">Source: {SOURCES.find((s) => s.id === k.source)?.name}</p></Panel>)}</div>}
      {tab === 'registry' && (
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-line text-left text-[11px] uppercase tracking-wider text-muted"><th className="px-4 py-2">Source</th><th>Access status</th><th>Verified findings</th><th>Implemented in</th></tr></thead>
            <tbody>{SOURCES.map((s) => <tr key={s.id} className="border-b border-line align-top last:border-0"><td className="px-4 py-2"><a href={s.url} target="_blank" rel="noreferrer" className="hover:text-accent">{s.name}</a></td><td className="py-2 pr-3 text-xs text-muted">{s.access}</td><td className="py-2 pr-3 text-xs">{s.verified.join('; ') || '—'}</td><td className="py-2 pr-3 text-xs">{s.features.join('; ')}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}
