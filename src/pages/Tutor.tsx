import { useEffect, useRef, useState } from 'react'
import { Send, Sparkles, X, Trash2 } from 'lucide-react'
import { useStore, setState, navigate, getState } from '../lib/store'
import { tutorReply, hasArabic, type TutorReply } from '../lib/tutor'
import { askAiTutor } from '../lib/aiClient'
import { ExerciseItem } from '../components/Exercise'
import { Explain } from '../components/Explain'
import { Badge, Button, PageHeader, cx } from '../components/ui'
import type { GenItem } from '../lib/generator'

type Msg = { role: 'user' | 'tutor'; text: string; reply?: TutorReply; at: number }

const SUGGEST = ['Analyse my mistakes', 'What is the difference between FALSE and NOT GIVEN?', 'How is the overall band score rounded?', 'Quiz me on conditionals', 'What does mitigate mean?', 'How can I move from Band 5 to 6.5?', 'كيف أكتب النظرة العامة في المهمة الأولى؟', 'Explain the passive voice']

export default function Tutor() {
  const stored = useStore((s) => s.tutor)
  const ctx = useStore((s) => s.tutorContext)
  const [msgs, setMsgs] = useState<Msg[]>(() => stored.map((m) => ({ role: m.role, text: m.text, at: m.at, reply: m.role === 'tutor' ? { text: { en: m.text, ar: m.ar || '' }, refs: m.refs || [], routes: [], grounded: true } : undefined })))
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }) }, [msgs, busy])
  useEffect(() => { if (ctx && !input) setInput('Explain this to me') }, [ctx]) // eslint-disable-line react-hooks/exhaustive-deps

  const send = async (text: string) => {
    const q = text.trim()
    if (!q || busy) return
    const now = Date.now()
    const snapshot = getState()
    setMsgs((m) => [...m, { role: 'user', text: q, at: now }])
    setInput('')

    const wantsQuiz = /\b(quiz|test me|practice questions|exercises? on)\b/i.test(q) || /اختبرني|تمارين|اختبار قصير/.test(q)
    let reply: TutorReply | null = null

    if (!wantsQuiz) {
      setBusy(true)
      const openMistakes = snapshot.mistakes.filter((m) => !m.resolved)
      const mistakesSummary = Array.from(new Set(openMistakes.map((m) => m.category))).slice(0, 5).join(', ')
      const ai = await askAiTutor({
        message: q,
        context: ctx,
        targetBand: snapshot.profile.targetBand,
        mistakesSummary,
      })
      setBusy(false)
      if (ai) {
        reply = {
          text: { en: ai.en, ar: ai.ar },
          refs: ['Gemini AI'],
          routes: [],
          grounded: true,
        }
      }
    }

    const r = reply ?? tutorReply(q, snapshot, ctx)
    setMsgs((m) => [...m, { role: 'tutor', text: r.text.en, reply: r, at: now + 1 }])
    setState((s) => ({ tutor: [...s.tutor, { role: 'user' as const, text: q, at: now }, { role: 'tutor' as const, text: r.text.en, ar: r.text.ar, at: now + 1, refs: r.refs }].slice(-200) }))
  }

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col">
      <PageHeader kicker="AI Personal Tutor · Gemini AI + verified curriculum" title="Your tutor" actions={msgs.length > 0 ? <Button variant="ghost" size="sm" onClick={() => { setMsgs([]); setState(() => ({ tutor: [] })) }}><Trash2 size={14} /> Clear conversation</Button> : undefined}>
        Ask in English or Arabic. Uses Gemini AI when configured on the server, with instant fallback to the verified IELTS knowledge base, interactive quizzes, and your mistake history.
      </PageHeader>
      {ctx && (
        <div className="mb-3 flex items-start gap-3 rounded-md border border-accent/40 bg-accent-soft/50 px-3 py-2 text-sm">
          <div className="flex-1"><span className="font-medium">Context attached:</span> {ctx.title}<p className="line-clamp-2 text-xs text-muted">{ctx.body}</p></div>
          <button aria-label="Remove context" onClick={() => setState(() => ({ tutorContext: null }))}><X size={14} /></button>
        </div>
      )}
      <div className="flex-1 space-y-5 overflow-y-auto pr-1" aria-live="polite">
        {msgs.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-4">{SUGGEST.map((s) => <button key={s} onClick={() => send(s)} dir={hasArabic(s) ? 'rtl' : undefined} className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm hover:border-accent hover:text-accent">{s}</button>)}</div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={cx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
            {m.role === 'user' ? (
              <div dir={hasArabic(m.text) ? 'rtl' : undefined} className="max-w-[80%] rounded-2xl rounded-br-sm bg-ink px-4 py-2.5 text-[14.5px] text-paper">{m.text}</div>
            ) : (
              <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-line bg-surface px-4 py-3">
                {m.reply && <Explain bi={m.reply.text} />}
                {m.reply?.quiz && <div className="mt-3 space-y-3">{m.reply.quiz.map((q: GenItem, j) => <ExerciseItem key={j} ex={q} n={j + 1} onAnswer={() => undefined} />)}</div>}
                {m.reply && (m.reply.refs.length > 0 || m.reply.routes.length > 0 || !m.reply.grounded) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-2">
                    {!m.reply.grounded && <Badge tone="warn">no verified answer</Badge>}
                    {m.reply.refs.map((r) => <Badge key={r} tone={r.startsWith('Official') ? 'accent' : 'neutral'}>{r}</Badge>)}
                    {m.reply.routes.map((r) => <button key={r.route + r.label} onClick={() => navigate(r.route)} className="text-xs text-accent hover:underline">{r.label} →</button>)}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-line bg-surface px-4 py-3 text-sm text-muted">
              <Sparkles size={14} className="animate-pulse text-accent" />
              <span>Thinking…</span>
            </div>
          </div>
        )}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); void send(input) }} className="mt-4 flex gap-2 border-t border-line pt-4">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(input) } }} dir={hasArabic(input) ? 'rtl' : undefined} rows={input.length > 120 ? 5 : 1} placeholder="Ask about a question type, grammar, a word, your mistakes… or paste an essay for a quick review" className="flex-1 resize-none rounded-md border border-line bg-surface px-3 py-2.5 text-[14.5px] outline-none focus:border-accent" aria-label="Message the tutor" />
        <Button type="submit" disabled={!input.trim() || busy}><Send size={15} /></Button>
      </form>
    </div>
  )
}
