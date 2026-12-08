import { useEffect, useState } from 'react'
import { Download, Upload, Trash2 } from 'lucide-react'
import { useStore, setState, resetState, getState, defaultState, type State } from '../lib/store'
import { clearRecordings, countRecordings } from '../lib/recordings'
import { ttsSupported, sttSupported, voices } from '../lib/speech'
import { Button, Field, PageHeader, Panel, inputCls } from '../components/ui'
import type { ExplainLang } from '../lib/types'

export default function Settings() {
  const profile = useStore((s) => s.profile)
  const settings = useStore((s) => s.settings)
  const [recs, setRecs] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { countRecordings().then(setRecs).catch(() => setRecs(0)) }, [])
  const setP = (p: Partial<typeof profile>) => setState((s) => ({ profile: { ...s.profile, ...p } }))
  const enVoices = voices().filter((v) => v.lang.startsWith('en'))
  return (
    <div className="space-y-6">
      <PageHeader kicker="Settings" title="Settings & data" />
      <Panel title="Profile and goals">
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Name"><input className={inputCls} value={profile.name} onChange={(e) => setP({ name: e.target.value })} /></Field>
          <Field label="Exam date"><input type="date" className={inputCls} value={profile.examDate} onChange={(e) => setP({ examDate: e.target.value })} /></Field>
          <Field label="Target band"><select className={inputCls} value={profile.targetBand} onChange={(e) => setP({ targetBand: +e.target.value })}>{[5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((b) => <option key={b} value={b}>{b.toFixed(1)}</option>)}</select></Field>
          <Field label="Target CEFR"><select className={inputCls} value={profile.targetCefr} onChange={(e) => setP({ targetCefr: e.target.value })}>{['B1', 'B2', 'C1', 'C2'].map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Daily minutes"><input type="number" min={10} className={inputCls} value={profile.dailyMinutes} onChange={(e) => setP({ dailyMinutes: Math.max(10, +e.target.value) })} /></Field>
          <Field label="Intensity"><select className={inputCls} value={profile.intensity} onChange={(e) => setP({ intensity: e.target.value as typeof profile.intensity })}><option value="light">Light</option><option value="steady">Steady</option><option value="intensive">Intensive</option></select></Field>
        </div>
      </Panel>
      <Panel title="Display">
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Explanation language"><select className={inputCls} value={settings.explain} onChange={(e) => setState((s) => ({ settings: { ...s.settings, explain: e.target.value as ExplainLang } }))}><option value="both">English + Arabic</option><option value="en">English only</option><option value="ar">Arabic only</option></select></Field>
          <Field label="Theme"><select className={inputCls} value={settings.theme} onChange={(e) => setState((s) => ({ settings: { ...s.settings, theme: e.target.value as 'light' | 'dark' } }))}><option value="light">Light</option><option value="dark">Dark</option></select></Field>
        </div>
      </Panel>
      <Panel title="Audio and speech capabilities (this browser)">
        <ul className="space-y-1 text-sm">
          <li>Text-to-speech: {ttsSupported() ? `available · ${enVoices.length} English voices (${Array.from(new Set(enVoices.map((v) => v.lang))).join(', ') || 'loading'})` : 'not available'}</li>
          <li>Speech recognition: {sttSupported() ? 'available (audio may be processed by your browser vendor’s speech service)' : 'not available: speaking answers can be typed'}</li>
          <li>Pronunciation scoring: not offered (requires audio analysis not available in-browser)</li>
        </ul>
      </Panel>
      <Panel title="Your data">
        <p className="mb-4 text-sm text-muted">All learning data is stored on this device only (localStorage; recordings in IndexedDB). Nothing is sent to a server.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => { const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bandwise-data.json'; a.click() }}><Download size={14} /> Export data</Button>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-line bg-surface px-4 text-sm font-medium hover:border-accent"><Upload size={14} /> Import data
            <input type="file" accept="application/json" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const d = JSON.parse(await f.text()) as State; if (d.version !== 1 || typeof d.profile !== 'object') throw new Error(); resetState({ ...defaultState(), ...d }); setMsg('Data imported.') } catch { setMsg('That file is not a valid export.') } }} />
          </label>
          <Button variant="danger" onClick={async () => { if (confirm('Delete all voice recordings?')) { await clearRecordings(); setRecs(0); setMsg('Recordings deleted.') } }}><Trash2 size={14} /> Delete recordings ({recs ?? '…'})</Button>
          <Button variant="danger" onClick={() => { if (confirm('Delete all tutor conversations?')) setState(() => ({ tutor: [], tutorContext: null })) }}>Delete tutor history</Button>
          <Button variant="danger" onClick={async () => { if (confirm('Delete ALL learning data? This cannot be undone.')) { await clearRecordings().catch(() => undefined); resetState(); setMsg('All data deleted.') } }}><Trash2 size={14} /> Delete all data</Button>
        </div>
        {msg && <p className="mt-3 text-sm text-accent" role="status">{msg}</p>}
      </Panel>
    </div>
  )
}
