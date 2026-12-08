import { useEffect, useRef, useState } from 'react'
import { Send, X, Trash2 } from 'lucide-react'
import { useStore, setState, navigate, getState } from '../lib/store'
import { tutorReply, hasArabic, type TutorReply } from '../lib/tutor'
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
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }) }, [msgs])
  useEffect(() => { if (ctx && !input) setInput('Explain this to me') }, [ctx]) // eslint-disable-line react-hooks/exhaustive-deps

  const send = (text: string) => {
    const q = text.trim()
    if (!q) return
    const r = tutorReply(q, getState(), ctx)
    const now = Date.now()
    setMsgs((m) => [...m, { role: 'user', text: q, at: now }, { role: 'tutor', text: r.text.en, reply: r, at: now + 1 }])
    setState((s) => ({ tutor: [...s.tutor, { role: 'user' as const, text: q, at: now }, { role: 'tutor' as const, text: r.text.en, ar: r.text.ar, at: now + 1, refs: r.refs }].slice(-200) }))
    setInput('')
  }

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col">
      <PageHeader kicker="AI Personal Tutor · offline knowledge-base mode" title="Your tutor" actions={msgs.length > 0 ? <Button variant="ghost" size="sm" onClick={() => { setMsgs([]); setState(() => ({ tutor: [] })) }}><Trash2 size={14} /> Clear conversation</Button> : undefined}>
        Answers are retrieved from the verified knowledge base, the grammar and strategy curriculum, the vocabulary bank and your own learning history. When the knowledge base has no verified answer, the tutor says so instead of guessing. Ask in English or Arabic.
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
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(input) }} className="mt-4 flex gap-2 border-t border-line pt-4">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }} dir={hasArabic(input) ? 'rtl' : undefined} rows={input.length > 120 ? 5 : 1} placeholder="Ask about a question type, grammar, a word, your mistakes… or paste an essay for a quick review" className="flex-1 resize-none rounded-md border border-line bg-surface px-3 py-2.5 text-[14.5px] outline-none focus:border-accent" aria-label="Message the tutor" />
        <Button type="submit" disabled={!input.trim()}><Send size={15} /></Button>
      </form>
    </div>
  )
}
