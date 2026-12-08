import { useEffect, useState } from 'react'
import { Cloud, CloudOff, Download, LogOut, RefreshCw, Trash2, Upload } from 'lucide-react'
import { useStore, setState, resetState, getState, defaultState, type State } from '../lib/store'
import { clearRecordings, countRecordings } from '../lib/recordings'
import { ttsSupported, sttSupported, voices } from '../lib/speech'
import { useCloudSync } from '../lib/cloudSync'
import { Button, Field, PageHeader, Panel, inputCls } from '../components/ui'
import type { ExplainLang } from '../lib/types'

export default function Settings() {
  const profile = useStore((s) => s.profile)
  const settings = useStore((s) => s.settings)
  const cloud = useCloudSync()
  const [recs, setRecs] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authMsg, setAuthMsg] = useState<{ text: string; error?: boolean } | null>(null)

  useEffect(() => { countRecordings().then(setRecs).catch(() => setRecs(0)) }, [])
  const setP = (p: Partial<typeof profile>) => setState((s) => ({ profile: { ...s.profile, ...p } }))
  const enVoices = voices().filter((v) => v.lang.startsWith('en'))

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || password.length < 6) {
      setAuthMsg({ text: 'Enter a valid email and a password of at least 6 characters.', error: true })
      return
    }
    setAuthBusy(true)
    setAuthMsg(null)
    if (authMode === 'signin') {
      const res = await cloud.signIn(email, password)
      setAuthMsg(res.error ? { text: res.error, error: true } : { text: 'Signed in. Syncing your progress…' })
    } else {
      const res = await cloud.signUp(email, password)
      if (res.error) {
        setAuthMsg({ text: res.error, error: true })
      } else if (res.needsConfirmation) {
        setAuthMsg({ text: 'Account created! Check your email inbox to confirm your address before signing in.' })
      } else {
        setAuthMsg({ text: 'Account created and signed in. Your progress is now synced.' })
      }
    }
    setAuthBusy(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader kicker="Settings" title="Settings & data" />
      <Panel title="Account & cloud sync">
        {!cloud.configured ? (
          <div className="space-y-2 text-sm text-muted">
            <p className="flex items-center gap-2 font-medium text-ink">
              <CloudOff size={16} className="text-muted" />
              Cloud sync is not configured yet
            </p>
            <p>
              To enable accounts and cross-device sync, add <code className="rounded bg-sunken px-1.5 py-0.5 font-mono text-xs text-ink">VITE_SUPABASE_URL</code> and{' '}
              <code className="rounded bg-sunken px-1.5 py-0.5 font-mono text-xs text-ink">VITE_SUPABASE_ANON_KEY</code> to your environment variables (local <code className="rounded bg-sunken px-1.5 py-0.5 font-mono text-xs text-ink">.env.local</code> and Vercel Project Settings) and run <code className="rounded bg-sunken px-1.5 py-0.5 font-mono text-xs text-ink">supabase/schema.sql</code>.
            </p>
          </div>
        ) : cloud.loading ? (
          <p className="text-sm text-muted">Checking session…</p>
        ) : cloud.user ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-medium text-ink">
                <Cloud size={16} className="text-accent" />
                <span>{cloud.user.email}</span>
              </div>
              <p className="text-xs text-muted">
                {cloud.syncStatus === 'syncing' && 'Syncing to cloud…'}
                {cloud.syncStatus === 'synced' && `Synced${cloud.lastSyncedAt ? ' · ' + new Date(cloud.lastSyncedAt).toLocaleTimeString() : ''}`}
                {cloud.syncStatus === 'error' && `Sync error: ${cloud.syncError || 'Unknown error'}`}
                {cloud.syncStatus === 'idle' && 'Connected to cloud'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => void cloud.syncNow()} disabled={cloud.syncStatus === 'syncing'}>
                <RefreshCw size={14} className={cloud.syncStatus === 'syncing' ? 'animate-spin' : ''} /> Sync now
              </Button>
              <Button variant="outline" onClick={() => void cloud.signOut()}>
                <LogOut size={14} /> Sign out
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={authBusy}
                onClick={async () => {
                  setAuthBusy(true)
                  setAuthMsg(null)
                  const res = await cloud.signInWithGoogle()
                  if (res.error) {
                    setAuthMsg({ text: res.error, error: true })
                    setAuthBusy(false)
                  }
                }}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </Button>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted">
              <div className="h-px flex-1 bg-line" />
              <span>or use email</span>
              <div className="h-px flex-1 bg-line" />
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-muted">
                <button type="button" onClick={() => { setAuthMode('signin'); setAuthMsg(null) }} className={`rounded-md px-3 py-1 font-medium ${authMode === 'signin' ? 'bg-ink text-paper' : 'hover:bg-sunken text-ink'}`}>Sign in</button>
                <button type="button" onClick={() => { setAuthMode('signup'); setAuthMsg(null) }} className={`rounded-md px-3 py-1 font-medium ${authMode === 'signup' ? 'bg-ink text-paper' : 'hover:bg-sunken text-ink'}`}>Create account</button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Email"><input type="email" required className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
                <Field label="Password"><input type="password" required minLength={6} className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></Field>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={authBusy}>{authBusy ? 'Please wait…' : authMode === 'signin' ? 'Sign in & sync' : 'Create account'}</Button>
                {authMsg && <span className={`text-sm ${authMsg.error ? 'text-red-600 dark:text-red-400' : 'text-accent'}`} role="status">{authMsg.text}</span>}
              </div>
            </form>
          </div>
        )}
      </Panel>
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
