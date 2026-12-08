import { useStore } from '../lib/store'
import { overview, accuracyBy, vocabMastery, grammarMastery, streak } from '../lib/analytics'
import { QTYPE_LABEL, type QType } from '../lib/types'
import { GRAMMAR } from '../data/grammar'
import { TrendChart, HBars } from '../components/Charts'
import { Badge, Empty, PageHeader, Panel, Disclaimer } from '../components/ui'

export default function Analytics() {
  const s = useStore((x) => x)
  const o = overview(s)
  const banded = s.attempts.filter((a) => a.band != null && (a.total >= 10 || a.skill === 'speaking'))
  const qt = accuracyBy(s, (t) => QTYPE_LABEL[t as QType])
  const qtRows = Object.entries(qt).map(([label, v]) => ({ label, value: v.c / v.t, sub: `${v.c}/${v.t}` })).sort((a, b) => a.value - b.value)
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = d.toISOString().slice(0, 10); return { x: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), y: Math.round((s.studyLog[k] || 0) / 60) } })
  const bySkillTime: Record<string, number> = {}
  s.attempts.forEach((a) => (bySkillTime[a.skill] = (bySkillTime[a.skill] || 0) + a.seconds))
  s.writing.forEach((w) => (bySkillTime.writing = (bySkillTime.writing || 0) + w.seconds))
  const totalT = Object.values(bySkillTime).reduce((a, b) => a + b, 0)
  const grammarErr: Record<string, number> = {}
  s.mistakes.filter((m) => ['grammar', 'writing', 'speaking'].includes(m.skill)).forEach((m) => (grammarErr[m.category] = (grammarErr[m.category] || 0) + m.count))
  const gRows = Object.entries(grammarErr).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const gMax = Math.max(1, ...gRows.map((r) => r[1]))
  const vm = vocabMastery(s)
  const gm = grammarMastery(s, GRAMMAR.length)
  const accTrend = s.attempts.filter((a) => a.total > 0).slice(-15).map((a, i) => ({ x: `#${i + 1} ${a.skill}`, y: Math.round((a.score / a.total) * 100) }))
  const timed = s.attempts.filter((a) => a.items && a.total >= 10 && a.kind !== 'practice' && a.seconds > 0)
  const gap = o.overall != null ? s.profile.targetBand - o.overall : null
  const hasData = s.attempts.length > 0 || s.writing.length > 0

  if (!hasData) return <div><PageHeader kicker="Performance Analytics" title="Analytics" /><Empty title="Not enough data yet">Every chart on this page is calculated from your own activity. Complete a practice test, an essay or a speaking session to begin.</Empty></div>
  return (
    <div className="space-y-6">
      <PageHeader kicker="Performance Analytics" title="Analytics">All figures are calculated from your recorded activity. Where data is thin, the chart says so instead of guessing.</PageHeader>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Skill comparison (estimated bands)">
          <HBars max={9} format={(v) => v.toFixed(1)} rows={[['Listening', o.L], ['Reading', o.R], ['Writing', o.W], ['Speaking', o.S]].map(([k, e]) => ({ label: k as string, value: (e as typeof o.L).band ?? 0, sub: (e as typeof o.L).band == null ? 'no data' : `${(e as typeof o.L).n} src` }))} />
          <div className="mt-4 text-sm"><b>Exam readiness:</b> {o.overall == null ? <span className="text-muted">Not enough data: all four skills need at least one assessment before readiness can be judged.</span> : gap! <= 0 ? <span className="text-good">Your estimated overall ({o.overall}) meets your target ({s.profile.targetBand}).</span> : <span>Estimated {o.overall} vs target {s.profile.targetBand}: a gap of {gap!.toFixed(1)} band. Focus on {[['Listening', o.L.band], ['Reading', o.R.band], ['Writing', o.W.band], ['Speaking', o.S.band]].sort((a, b) => (a[1] as number) - (b[1] as number))[0][0]}.</span>}</div>
        </Panel>
        <Panel title="Band score evolution">{banded.length < 2 ? <p className="text-sm text-muted">Need at least two banded attempts.</p> : <TrendChart label="Band" yMin={3} yMax={9} points={banded.map((a) => ({ x: new Date(a.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' + a.skill, y: a.band! }))} format={(v) => v.toFixed(1)} />}</Panel>
        <Panel title="Accuracy trend (last 15 activities)">{accTrend.length < 2 ? <p className="text-sm text-muted">Need at least two scored activities.</p> : <TrendChart label="Accuracy" yMin={0} yMax={100} points={accTrend} format={(v) => Math.round(v) + '%'} />}</Panel>
        <Panel title="Question-type performance">{qtRows.length ? <HBars rows={qtRows} /> : <p className="text-sm text-muted">No Reading or Listening questions answered yet.</p>}</Panel>
        <Panel title="Grammar weakness distribution">{gRows.length ? <HBars max={gMax} format={(v) => '×' + v} rows={gRows.map(([label, value]) => ({ label, value }))} /> : <p className="text-sm text-muted">No grammar mistakes recorded.</p>}<p className="mt-3 text-xs text-muted">Grammar lessons mastered: {gm.mastered}/{gm.total}</p></Panel>
        <Panel title="Vocabulary progression">
          {vm.total === 0 ? <p className="text-sm text-muted">Your Vocabulary Bank is empty.</p> : <HBars max={vm.total} format={(v) => String(v)} rows={[{ label: 'New', value: vm.new }, { label: 'Learning', value: vm.learning }, { label: 'Review', value: vm.review }, { label: 'Mastered (21+ day interval)', value: vm.mastered }]} />}
        </Panel>
        <Panel title="Daily study time (last 14 days)" aside={<Badge>streak {streak(s)}</Badge>}><TrendChart label="Minutes" yMin={0} yMax={Math.max(30, ...days.map((d) => d.y))} points={days} format={(v) => Math.round(v) + 'm'} /></Panel>
        <Panel title="Study time distribution">{totalT === 0 ? <p className="text-sm text-muted">No timed activity yet.</p> : <HBars rows={Object.entries(bySkillTime).map(([k, v]) => ({ label: k, value: v / totalT, sub: Math.round(v / 60) + 'm' }))} />}</Panel>
        <Panel title="Time management in timed tests">
          {timed.length === 0 ? <p className="text-sm text-muted">Take a timed (exam-mode) test to see time per question.</p> : (
            <ul className="space-y-2 text-sm">{timed.slice(-6).map((a) => <li key={a.id} className="flex justify-between"><span className="truncate">{a.title}</span><span className="font-mono">{Math.round(a.seconds / a.total)}s / question · {a.score}/{a.total}</span></li>)}</ul>
          )}
          <p className="mt-3 text-xs text-muted">Reference: Reading allows 90 seconds per question on average (60 minutes / 40).</p>
        </Panel>
      </div>
      <Disclaimer>Band values are estimates derived from this platform&apos;s tests and rule-based evaluators. They indicate progress; they do not predict an official result.</Disclaimer>
    </div>
  )
}
