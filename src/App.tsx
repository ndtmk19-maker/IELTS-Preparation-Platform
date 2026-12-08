import { useEffect, useState, lazy, Suspense } from 'react'
import {
  LayoutDashboard, CalendarCheck, LineChart, GraduationCap, Compass, SpellCheck, BookA, Headphones, BookOpen, PenLine, Mic,
  Dumbbell, Timer, Layers, NotebookTabs, Bot, Library, Settings as SettingsIcon, Moon, Sun, Menu, X, Cloud, User,
} from 'lucide-react'
import { setState, useRoute, useStore, navigate } from './lib/store'
import { useCloudSync } from './lib/cloudSync'
import { daysUntil } from './lib/analytics'
import { LangSwitch } from './components/Explain'
import { cx } from './components/ui'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Diagnostic = lazy(() => import('./pages/Diagnostic'))
const Learning = lazy(() => import('./pages/Learning'))
const Strategies = lazy(() => import('./pages/Strategies'))
const Listening = lazy(() => import('./pages/Listening'))
const Reading = lazy(() => import('./pages/Reading'))
const Writing = lazy(() => import('./pages/Writing'))
const Speaking = lazy(() => import('./pages/Speaking'))
const Grammar = lazy(() => import('./pages/Grammar'))
const Vocabulary = lazy(() => import('./pages/Vocabulary'))
const Practice = lazy(() => import('./pages/Practice'))
const Mock = lazy(() => import('./pages/Mock'))
const Tutor = lazy(() => import('./pages/Tutor'))
const Mistakes = lazy(() => import('./pages/Mistakes'))
const Flashcards = lazy(() => import('./pages/Flashcards'))
const Plan = lazy(() => import('./pages/Plan'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Resources = lazy(() => import('./pages/Resources'))
const SettingsPage = lazy(() => import('./pages/Settings'))

const NAV: { group: string; items: { id: string; label: string; icon: typeof LayoutDashboard }[] }[] = [
  { group: 'Overview', items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }, { id: 'plan', label: 'Study Plan', icon: CalendarCheck }, { id: 'analytics', label: 'Performance Analytics', icon: LineChart }] },
  { group: 'Learn', items: [{ id: 'learning', label: 'Learning Center', icon: GraduationCap }, { id: 'strategies', label: 'Exam Strategies', icon: Compass }, { id: 'grammar', label: 'Grammar', icon: SpellCheck }, { id: 'vocabulary', label: 'Vocabulary', icon: BookA }] },
  { group: 'Skills', items: [{ id: 'listening', label: 'Listening', icon: Headphones }, { id: 'reading', label: 'Reading', icon: BookOpen }, { id: 'writing', label: 'Writing', icon: PenLine }, { id: 'speaking', label: 'Speaking', icon: Mic }] },
  { group: 'Train', items: [{ id: 'practice', label: 'Practice Center', icon: Dumbbell }, { id: 'mock', label: 'Mock Exams', icon: Timer }, { id: 'flashcards', label: 'Flashcards', icon: Layers }, { id: 'mistakes', label: 'Mistake Notebook', icon: NotebookTabs }] },
  { group: 'Support', items: [{ id: 'tutor', label: 'AI Personal Tutor', icon: Bot }, { id: 'resources', label: 'Resources', icon: Library }, { id: 'settings', label: 'Settings', icon: SettingsIcon }] },
]

function Page({ page, sub }: { page: string; sub?: string }) {
  switch (page) {
    case 'dashboard': return <Dashboard />
    case 'diagnostic': return <Diagnostic />
    case 'learning': return <Learning sub={sub} />
    case 'strategies': return <Strategies sub={sub} />
    case 'listening': return <Listening sub={sub} />
    case 'reading': return <Reading sub={sub} />
    case 'writing': return <Writing sub={sub} />
    case 'speaking': return <Speaking />
    case 'grammar': return <Grammar sub={sub} />
    case 'vocabulary': return <Vocabulary />
    case 'practice': return <Practice />
    case 'mock': return <Mock />
    case 'tutor': return <Tutor />
    case 'mistakes': return <Mistakes />
    case 'flashcards': return <Flashcards />
    case 'plan': return <Plan />
    case 'analytics': return <Analytics />
    case 'resources': return <Resources />
    case 'settings': return <SettingsPage />
    default: return <Dashboard />
  }
}

export default function App() {
  const route = useRoute()
  const [page, sub] = route.split('?')[0].split('/')
  const theme = useStore((s) => s.settings.theme)
  const examDate = useStore((s) => s.profile.examDate)
  const due = useStore((s) => s.cards.filter((c) => c.due <= Date.now()).length)
  const openMistakes = useStore((s) => s.mistakes.filter((m) => !m.resolved).length)
  const [open, setOpen] = useState(false)
  const cloud = useCloudSync()
  const days = daysUntil(examDate)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.lang = 'en'
    document.title = 'Bandwise · IELTS Academic Preparation'
  }, [theme])
  useEffect(() => {
    setOpen(false)
    document.getElementById('main')?.scrollTo(0, 0)
  }, [route])

  const counts: Record<string, number> = { flashcards: due, mistakes: openMistakes }

  const sidebar = (
    <nav aria-label="Main" className="flex h-full flex-col">
      <button onClick={() => navigate('dashboard')} className="flex items-baseline gap-2 px-5 pt-6 pb-5 text-left">
        <span className="font-serif text-[26px] leading-none font-semibold tracking-tight text-ink">Bandwise</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">IELTS Academic</span>
      </button>
      <div className="flex-1 space-y-5 overflow-y-auto px-3 pb-6">
        {NAV.map((g) => (
          <div key={g.group}>
            <div className="px-2 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted/80">{g.group}</div>
            <ul>
              {g.items.map((it) => {
                const active = page === it.id || (page === 'diagnostic' && it.id === 'dashboard')
                const Icon = it.icon
                return (
                  <li key={it.id}>
                    <a
                      href={'#/' + it.id}
                      aria-current={active ? 'page' : undefined}
                      className={cx('group flex items-center gap-2.5 rounded-md px-2 py-[7px] text-[13.5px] transition-colors', active ? 'bg-ink text-paper' : 'text-ink/80 hover:bg-sunken hover:text-ink')}
                    >
                      <Icon size={16} strokeWidth={1.75} className={active ? 'text-paper' : 'text-muted group-hover:text-accent'} />
                      <span className="flex-1">{it.label}</span>
                      {counts[it.id] ? <span className={cx('rounded px-1.5 font-mono text-[10.5px]', active ? 'bg-paper/20 text-paper' : 'bg-accent-soft text-accent')}>{counts[it.id]}</span> : null}
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line px-5 py-3 text-[11px] leading-relaxed text-muted">
        Independent practice platform. Scores are estimates, not official IELTS results.
      </div>
    </nav>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-paper text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2">Skip to content</a>
      <aside className="hidden w-[248px] shrink-0 border-r border-line bg-surface/60 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[270px] bg-surface shadow-xl">
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute top-5 right-3 rounded p-1 text-muted"><X size={18} /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-paper/90 px-4 backdrop-blur md:px-8">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded p-1.5 text-muted hover:bg-sunken lg:hidden"><Menu size={18} /></button>
          <div className="hidden items-center gap-2 text-xs text-muted sm:flex">
            <span className="uppercase tracking-wider">Explanations</span>
            <LangSwitch />
          </div>
          <div className="sm:hidden"><LangSwitch compact /></div>
          <div className="ml-auto flex items-center gap-3">
            {days !== null && (
              <button onClick={() => navigate('plan')} className="hidden items-baseline gap-1.5 rounded-md border border-line px-2.5 py-1 text-xs md:flex" title="Days until your exam">
                <span className="font-serif text-base leading-none text-ink">{Math.max(0, days)}</span>
                <span className="text-muted">{days === 1 ? 'day' : 'days'} to exam</span>
              </button>
            )}
            {cloud.configured && (
              <button
                onClick={() => navigate('settings')}
                className="inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-xs text-muted hover:border-accent hover:text-ink"
                title={cloud.user ? `Signed in as ${cloud.user.email}` : 'Sign in to sync your progress'}
              >
                {cloud.user ? (
                  <>
                    <Cloud size={14} className={cloud.syncStatus === 'error' ? 'text-red-500' : 'text-accent'} />
                    <span className="hidden max-w-[120px] truncate sm:inline">{cloud.user.email}</span>
                  </>
                ) : (
                  <>
                    <User size={14} />
                    <span className="hidden sm:inline">Sign in</span>
                  </>
                )}
              </button>
            )}
            <button aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setState((s) => ({ settings: { ...s.settings, theme: s.settings.theme === 'dark' ? 'light' : 'dark' } }))} className="rounded-md p-2 text-muted hover:bg-sunken hover:text-ink">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
          <div className="mx-auto max-w-[1180px] px-4 py-8 md:px-8 md:py-10">
            <Suspense fallback={<div className="py-20 text-center text-sm text-muted">Loading…</div>}>
              <Page page={page} sub={sub} />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}
