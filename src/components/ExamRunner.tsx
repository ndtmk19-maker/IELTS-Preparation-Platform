import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Flag, Highlighter, Lightbulb, Maximize2, MessageCircleQuestion, NotebookPen, Search, X } from 'lucide-react'
import type { Group, ListeningPart, Mode, Question, ReadingPassage, ResultItem } from '../lib/types'
import { QTYPE_LABEL } from '../lib/types'
import { isCorrect, normalize } from '../lib/answer'
import { rawToBand } from '../lib/scoring'
import { addAttempt, askTutor, clearDraft, getState, recordMistake, saveDraft, setState } from '../lib/store'
import { transcriptText } from '../data/listening'
import { STRATEGIES } from '../data/strategies'
import { VOCAB_BY_WORD } from '../data/vocab'
import { QuestionGroup, displayAnswer, qkey } from './QuestionGroup'
import { AudioPlayer } from './AudioPlayer'
import { Explain } from './Explain'
import { WordPopover, useLookup } from './WordLookup'
import { Badge, Button, cx, fmtTime } from './ui'

export type ExamResult = { score: number; total: number; band: number; seconds: number; items: ResultItem[] }
type Unit = ReadingPassage | ListeningPart
const isListening = (u: Unit): u is ListeningPart => 'segments' in u

type Draft = { answers: Record<string, string>; flags: Record<string, boolean>; unit: number; elapsed: number; hl: Record<string, [number, number][]>; notes: Record<string, string>; played: Record<string, boolean>; checked: Record<string, boolean> }

export function ExamRunner({ units, mode, timeLimit, title, draftKey, onFinish, onExit, embedded }: {
  units: Unit[]
  mode: Mode
  timeLimit: number | null
  title: string
  draftKey: string
  onFinish?: (r: ExamResult) => void
  onExit?: () => void
  embedded?: boolean
}) {
  const skill = isListening(units[0]) ? 'listening' : 'reading'
  const initial = (getState().drafts[draftKey] as Draft | undefined) || null
  const [answers, setAnswers] = useState<Record<string, string>>(initial?.answers || {})
  const [flags, setFlags] = useState<Record<string, boolean>>(initial?.flags || {})
  const [unitIdx, setUnitIdx] = useState(initial?.unit || 0)
  const [elapsed, setElapsed] = useState(initial?.elapsed || 0)
  const [hl, setHl] = useState<Record<string, [number, number][]>>(initial?.hl || {})
  const [notes, setNotes] = useState<Record<string, string>>(initial?.notes || {})
  const [played, setPlayed] = useState<Record<string, boolean>>(initial?.played || {})
  const [checked, setChecked] = useState<Record<string, boolean>>(initial?.checked || {})
  const [current, setCurrent] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState<ExamResult | null>(null)
  const [reviewQ, setReviewQ] = useState<string | null>(null)
  const [showNotes, setShowNotes] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [sel, setSel] = useState<{ para: string; start: number; end: number; x: number; y: number; text: string } | null>(null)
  const [activeSeg, setActiveSeg] = useState(-1)
  const lookup = useLookup()
  const recovered = useRef(!!initial && Object.keys(initial.answers).length > 0)
  const exam = mode === 'exam'
  const unit = units[unitIdx]

  const allQs = useMemo(() => units.flatMap((u) => u.groups.flatMap((g) => g.questions.map((q) => ({ u, g, q, key: qkey(u.id, q.n) })))), [units])
  const total = allQs.length

  // autosave (session recovery)
  useEffect(() => {
    if (submitted) return
    const t = setTimeout(() => saveDraft(draftKey, { answers, flags, unit: unitIdx, elapsed, hl, notes, played, checked } satisfies Draft), 300)
    return () => clearTimeout(t)
  }, [answers, flags, unitIdx, elapsed, hl, notes, played, checked, submitted, draftKey])

  // timer
  useEffect(() => {
    if (submitted) return
    const t = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(t)
  }, [submitted])

  const grade = useCallback(
    (key: string) => {
      const item = allQs.find((x) => x.key === key)!
      return isCorrect(answers[key] || '', item.q.answer, item.g.wordLimit)
    },
    [allQs, answers],
  )

  const submit = useCallback(() => {
    const items: ResultItem[] = allQs.map(({ g, q, key }) => ({ qid: key, n: q.n, type: q.type, given: answers[key] || '', correct: isCorrect(answers[key] || '', q.answer, g.wordLimit), answer: displayAnswer(g, q) }))
    const score = items.filter((i) => i.correct).length
    const band = rawToBand(score, skill, total)
    const res: ExamResult = { score, total, band, seconds: elapsed, items }
    setSubmitted(res)
    clearDraft(draftKey)
    // record mistakes (learning data)
    allQs.forEach(({ u, g, q, key }) => {
      if (isCorrect(answers[key] || '', q.answer, g.wordLimit)) return
      recordMistake({
        skill, category: QTYPE_LABEL[q.type], source: `${skill === 'reading' ? 'Reading' : 'Listening'}: ${u.title}`,
        prompt: `[${u.title} · Q${q.n}] ${q.prompt}${q.options && q.type === 'mcq' ? ' — ' + q.options.map((o, i) => String.fromCharCode(65 + i) + ') ' + o).join(' ') : ''}`,
        given: answers[key] || '(no answer)', correct: displayAnswer(g, q), explain: q.explain, rule: q.paraphrase || undefined,
        severity: answers[key] ? 2 : 1,
        retry: q.type === 'mcq' ? { kind: 'choice', options: q.options!.map((_, i) => String.fromCharCode(65 + i)) } : q.options ? { kind: 'choice', options: q.options } : g.options ? { kind: 'choice', options: g.options.map((o) => o.key) } : { kind: 'text' },
      })
    })
    const pct = score / total
    setState((s) => {
      const lvl = s.practiceLevel[skill] || 2
      return { practiceLevel: { ...s.practiceLevel, [skill]: pct >= 0.8 ? Math.min(3, lvl + 1) : pct < 0.5 ? Math.max(1, lvl - 1) : lvl } }
    })
    if (!embedded) addAttempt({ skill, kind: exam ? 'exam' : 'practice', title, score, total, band, seconds: elapsed, items, meta: { mode } })
    onFinish?.(res)
  }, [allQs, answers, elapsed, skill, total, draftKey, exam, title, mode, onFinish, embedded])

  // auto-submit when time expires
  useEffect(() => {
    if (timeLimit && !submitted && elapsed >= timeLimit) submit()
  }, [elapsed, timeLimit, submitted, submit])

  const setAnswer = (key: string, v: string) => !submitted && setAnswers((a) => ({ ...a, [key]: v }))
  const goTo = (key: string) => {
    const i = units.findIndex((u) => key.startsWith(u.id + ':'))
    if (i >= 0) setUnitIdx(i)
    setCurrent(key)
    if (submitted) setReviewQ(key)
    setTimeout(() => {
      document.getElementById('wrap-' + key)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      ;(document.getElementById('q-' + key) as HTMLElement | null)?.focus({ preventScroll: true })
    }, 30)
  }
  const step = (d: number) => {
    const i = allQs.findIndex((x) => x.key === current)
    const n = allQs[Math.max(0, Math.min(total - 1, (i < 0 ? 0 : i) + d))]
    goTo(n.key)
  }

  // keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); step(1) }
      if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
      if (e.altKey && (e.key === 'f' || e.key === 'F') && current) { e.preventDefault(); setFlags((f) => ({ ...f, [current]: !f[current] })) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const remaining = timeLimit ? timeLimit - elapsed : null
  const answeredCount = allQs.filter((x) => (answers[x.key] || '').trim()).length
  const reviewItem = reviewQ ? allQs.find((x) => x.key === reviewQ) : null
  const evidence = submitted && reviewItem && reviewItem.u.id === unit.id ? reviewItem.q.evidence : hint && !exam ? allQs.find((x) => x.key === hint)?.q.evidence : null

  // ---------- reading passage rendering with highlights ----------
  const onMouseUp = () => {
    const s = window.getSelection()
    if (!s || s.isCollapsed || !s.rangeCount) return setSel(null)
    const r = s.getRangeAt(0)
    const host = (r.startContainer.parentElement as HTMLElement)?.closest('[data-para]') as HTMLElement | null
    const host2 = (r.endContainer.parentElement as HTMLElement)?.closest('[data-para]')
    if (!host || host !== host2) return setSel(null)
    const off = (node: Node, o: number) => {
      let total = 0
      const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT)
      let n: Node | null
      while ((n = walker.nextNode())) {
        if (n === node) return total + o
        total += n.textContent?.length || 0
      }
      return total
    }
    const start = off(r.startContainer, r.startOffset)
    const end = off(r.endContainer, r.endOffset)
    const rect = r.getBoundingClientRect()
    if (end - start < 1) return setSel(null)
    setSel({ para: host.dataset.para!, start, end, x: rect.left + rect.width / 2, y: rect.top, text: s.toString() })
  }

  const renderPara = (pid: string, text: string, glossary: string[]) => {
    const ranges = hl[pid] || []
    const evStart = evidence ? normalize(text).indexOf(normalize(evidence)) >= 0 ? text.toLowerCase().indexOf(evidence.toLowerCase()) : -1 : -1
    const bounds = new Set([0, text.length])
    ranges.forEach(([a, b]) => { bounds.add(a); bounds.add(b) })
    if (evStart >= 0) { bounds.add(evStart); bounds.add(evStart + evidence!.length) }
    const pts = Array.from(bounds).sort((a, b) => a - b)
    const out: React.ReactNode[] = []
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]]
      const seg = text.slice(a, b)
      const isHl = ranges.find(([x, y]) => a >= x && b <= y)
      const isEv = evStart >= 0 && a >= evStart && b <= evStart + evidence!.length
      const content = mode === 'learn' && !isEv
        ? seg.split(/(\b[\w'-]+\b)/).map((w, j) => (glossary.includes(w.toLowerCase()) || VOCAB_BY_WORD[w.toLowerCase()] ? <span key={j} className="cursor-help underline decoration-accent/50 decoration-dotted underline-offset-4" onClick={(e) => lookup.open(w, e.clientX, e.clientY, text)}>{w}</span> : w))
        : seg
      out.push(
        <span key={i} className={cx(isHl && 'hl cursor-pointer', isEv && 'evidence')} onClick={isHl ? () => setHl((h) => ({ ...h, [pid]: (h[pid] || []).filter((r) => r !== isHl) })) : undefined} title={isHl ? 'Click to remove highlight' : undefined}>
          {content}
        </span>,
      )
    }
    return out
  }

  const onDbl = (e: React.MouseEvent, ctx: string) => {
    if (exam && !submitted) return
    const w = window.getSelection()?.toString().trim()
    if (w && /^[A-Za-z'-]+$/.test(w)) {
      setSel(null)
      lookup.open(w, e.clientX, e.clientY, ctx)
    }
  }

  const learnHelp = (q: Question, g: Group) => {
    const strat = STRATEGIES.find((s) => s.qtypes.includes(q.type))
    let where = ''
    if (!isListening(unit)) {
      const p = unit.paragraphs.find((p) => normalize(p.text).includes(normalize(q.evidence)))
      if (p) where = `Look in paragraph ${p.label}.`
    } else where = 'Listen for the highlighted part of the transcript.'
    return { strat, where, g }
  }

  // ---------- layout ----------
  const left = isListening(unit) ? (
    <div className="space-y-4">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-widest text-accent">Part {unit.part}</div>
        <h2 className="mt-1 font-serif text-2xl">{unit.title}</h2>
        <p className="mt-1 text-sm text-muted">{unit.context}</p>
      </div>
      <AudioPlayer part={unit} mode={mode} played={!!played[unit.id]} onPlayed={() => setPlayed((p) => ({ ...p, [unit.id]: true }))} onSegment={setActiveSeg} showTranscript={!exam || !!submitted} />
      {submitted && evidence && (
        <div className="rounded-md border border-good/40 bg-good-soft p-3 text-sm">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-good">Transcript evidence</div>
          {transcriptText(unit).split(/(?<=[.!?])\s+/).filter((s) => normalize(s).includes(normalize(evidence).split(' ').slice(0, 3).join(' '))).slice(0, 2).map((s, i) => <p key={i}>“{s}”</p>)}
        </div>
      )}
      {exam && !submitted && <p className="text-xs text-muted">Exam conditions: each recording plays once. Transcript, speed control and replay are disabled until you submit.</p>}
      {activeSeg >= 0 && mode === 'learn' && <p className="text-xs text-muted">Now speaking: {unit.segments[activeSeg].speaker}</p>}
    </div>
  ) : (
    <article className="mx-auto max-w-[62ch]" onMouseUp={onMouseUp}>
      <div className="font-mono text-[11px] uppercase tracking-widest text-accent">Passage {unitIdx + 1} · {unit.topic}</div>
      <h2 className="mt-1 mb-5 font-serif text-[28px] leading-tight">{unit.title}</h2>
      {unit.paragraphs.map((p) => (
        <p key={p.label} className="mb-4 font-serif text-[17.5px] leading-[1.75] text-ink" onDoubleClick={(e) => onDbl(e, p.text)}>
          <span className="mr-2 font-sans text-xs font-bold text-accent">{p.label}</span>
          <span data-para={unit.id + ':' + p.label}>{renderPara(unit.id + ':' + p.label, p.text, unit.glossary)}</span>
        </p>
      ))}
    </article>
  )

  const verdict = (key: string): 'right' | 'wrong' | null => {
    if (submitted || checked[key]) return grade(key) ? 'right' : 'wrong'
    return null
  }

  const right = (
    <div>
      {unit.groups.map((g) => (
        <div key={g.id}>
          <QuestionGroup group={g} unitId={unit.id} answers={answers} setAnswer={setAnswer} flags={flags} locked={!!submitted || g.questions.every((q) => checked[qkey(unit.id, q.n)])} mode={mode} current={current} onFocusQ={setCurrent} verdict={verdict} />
          {!submitted && !exam && (
            <div className="-mt-5 mb-8 flex flex-wrap gap-2">
              {g.questions.map((q) => {
                const key = qkey(unit.id, q.n)
                if (!checked[key]) return null
                const ok = grade(key)
                return (
                  <div key={key} className={cx('w-full rounded-md border p-3 text-sm', ok ? 'border-good/40 bg-good-soft/50' : 'border-bad/40 bg-bad-soft/50')}>
                    <div className="mb-1 font-medium">Q{q.n}: {ok ? 'Correct' : <>Not quite — answer: <span className="font-mono">{displayAnswer(g, q)}</span></>}</div>
                    <Explain bi={q.explain} />
                  </div>
                )
              })}
              <Button size="sm" variant="soft" onClick={() => setChecked((c) => ({ ...c, ...Object.fromEntries(g.questions.map((q) => [qkey(unit.id, q.n), true])) }))}>Check these answers</Button>
              {g.questions.map((q) => (
                <button key={q.n} onClick={() => setHint(hint === qkey(unit.id, q.n) ? null : qkey(unit.id, q.n))} className="inline-flex items-center gap-1 rounded border border-line px-2 py-1 text-xs text-muted hover:text-accent"><Lightbulb size={12} /> Hint Q{q.n}</button>
              ))}
            </div>
          )}
        </div>
      ))}
      {hint && !exam && !submitted && (() => {
        const it = allQs.find((x) => x.key === hint)
        if (!it || it.u.id !== unit.id) return null
        const h = learnHelp(it.q, it.g)
        return (
          <aside className="sticky bottom-2 rounded-lg border border-accent/40 bg-surface p-4 shadow-lg">
            <div className="flex items-start justify-between"><div className="text-sm font-semibold">Hint · Q{it.q.n} · {QTYPE_LABEL[it.q.type]}</div><button aria-label="Close hint" onClick={() => setHint(null)}><X size={14} /></button></div>
            <p className="mt-1 text-sm">{h.where} The evidence is now shaded in green.{mode === 'learn' && it.q.paraphrase ? ` Paraphrase to look for: ${it.q.paraphrase}.` : ''}</p>
            {h.strat && <p className="mt-1 text-xs text-muted">Method: {h.strat.steps.map((s) => s.en).slice(0, 2).join(' ')}</p>}
          </aside>
        )
      })()}
    </div>
  )

  const resultsPanel = submitted && (
    <div className="border-b border-line bg-surface px-5 py-4">
      <div className="flex flex-wrap items-center gap-6">
        <div><div className="text-[11px] uppercase tracking-wider text-muted">Score</div><div className="font-serif text-3xl">{submitted.score}<span className="text-lg text-muted">/{submitted.total}</span></div></div>
        <div><div className="text-[11px] uppercase tracking-wider text-muted">Estimated band</div><div className="font-serif text-3xl">{submitted.band.toFixed(1)}</div></div>
        <div><div className="text-[11px] uppercase tracking-wider text-muted">Time</div><div className="font-serif text-3xl">{fmtTime(submitted.seconds)}</div></div>
        <div className="text-xs text-muted">{submitted.items.filter((i) => !i.given).length} unanswered · {submitted.total < 40 ? `scaled from ${submitted.total} questions; ` : ''}estimate based on published raw-score anchors, not an official result.</div>
        <div className="ml-auto flex gap-2">{onExit && <Button variant="outline" onClick={onExit}>Close</Button>}</div>
      </div>
      <p className="mt-2 text-xs text-muted">Select any question number below to see the evidence in the {skill === 'reading' ? 'passage' : 'transcript'} and a full explanation. Mistakes were saved to your Mistake Notebook.</p>
    </div>
  )

  return (
    <div className={cx('flex flex-col bg-paper', embedded ? 'min-h-[80vh]' : 'fixed inset-0 z-40')}>
      {/* exam header */}
      <div className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-surface px-4">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{title}</div>
          <div className="text-[11px] text-muted">{mode === 'exam' ? 'Exam mode · no hints, translations or dictionary' : mode === 'practice' ? 'Practice mode · check answers, hints, dictionary' : 'Learning mode · guided hints, glossary, Arabic meanings'}</div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {!submitted && (
            <div className={cx('rounded-md px-3 py-1 font-mono text-lg tabular-nums', remaining !== null && remaining < 300 ? 'bg-bad-soft text-bad' : 'bg-sunken text-ink')} role="timer" aria-live={remaining !== null && remaining < 60 ? 'assertive' : 'off'}>
              {remaining !== null ? fmtTime(remaining) : fmtTime(elapsed)}
            </div>
          )}
          {!isListening(unit) && !submitted && <Button size="sm" variant="ghost" onClick={() => setShowNotes((v) => !v)} aria-pressed={showNotes}><NotebookPen size={15} /> Notes</Button>}
          {!embedded && <Button size="sm" variant="ghost" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())} aria-label="Toggle full screen"><Maximize2 size={15} /></Button>}
          {!submitted && <Button size="sm" onClick={() => setConfirm(true)}>Submit</Button>}
          {!submitted && onExit && !embedded && <Button size="sm" variant="ghost" onClick={onExit} aria-label="Leave (progress is saved)"><X size={16} /></Button>}
        </div>
      </div>
      {recovered.current && !submitted && (
        <div className="flex items-center justify-between bg-info-soft px-4 py-1.5 text-xs text-info">Recovered your saved session: {Object.keys(answers).length} answers restored.<button onClick={() => (recovered.current = false)} className="underline">Dismiss</button></div>
      )}
      {resultsPanel}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="min-h-0 overflow-y-auto border-line p-6 lg:w-1/2 lg:border-r">{left}</div>
        <div className="min-h-0 overflow-y-auto p-6 lg:w-1/2">
          {showNotes && !submitted && (
            <div className="mb-4 rounded-md border border-line bg-surface p-3">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted" htmlFor="notes">Your notes for this passage (saved)</label>
              <textarea id="notes" value={notes[unit.id] || ''} onChange={(e) => setNotes((n) => ({ ...n, [unit.id]: e.target.value }))} className="h-24 w-full resize-y rounded border border-line bg-paper p-2 text-sm outline-none focus:border-accent" />
            </div>
          )}
          {submitted && reviewItem && reviewItem.u.id === unit.id && (
            <div className="mb-6 rounded-lg border border-line bg-surface p-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold">Q{reviewItem.q.n}</span>
                <Badge>{QTYPE_LABEL[reviewItem.q.type]}</Badge>
                {grade(reviewItem.key) ? <Badge tone="good">Correct</Badge> : <Badge tone="bad">{answers[reviewItem.key] ? 'Incorrect' : 'Unanswered'}</Badge>}
              </div>
              <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-1 text-sm">
                <dt className="text-muted">Your answer</dt><dd className="font-mono">{answers[reviewItem.key] || '—'}</dd>
                <dt className="text-muted">Correct answer</dt><dd className="font-mono">{displayAnswer(reviewItem.g, reviewItem.q)}{reviewItem.q.answer.length > 1 && reviewItem.q.type !== 'mcq' ? <span className="text-muted"> (also accepted: {reviewItem.q.answer.slice(1).join(', ')})</span> : null}</dd>
                <dt className="text-muted">Evidence</dt><dd>“{reviewItem.q.evidence}”</dd>
                {reviewItem.q.paraphrase && <><dt className="text-muted">Paraphrase</dt><dd>{reviewItem.q.paraphrase}</dd></>}
                {reviewItem.q.distractor && <><dt className="text-muted">Distractor</dt><dd>{reviewItem.q.distractor}</dd></>}
              </dl>
              <Explain bi={reviewItem.q.explain} className="mt-3 border-t border-line pt-3" />
              <Button size="sm" variant="outline" className="mt-3" onClick={() => askTutor(`${title} · Q${reviewItem.q.n}`, `Question: ${reviewItem.q.prompt}\nMy answer: ${answers[reviewItem.key] || '(none)'}\nCorrect: ${displayAnswer(reviewItem.g, reviewItem.q)}\nEvidence: ${reviewItem.q.evidence}\n${reviewItem.q.explain.en}`)}>
                <MessageCircleQuestion size={14} /> Ask the tutor about this
              </Button>
            </div>
          )}
          {right}
        </div>
      </div>

      {/* question navigator */}
      <nav aria-label="Question navigation" className="shrink-0 border-t border-line bg-surface px-3 py-2">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => step(-1)} aria-label="Previous question (Alt+Left)"><ChevronLeft size={16} /></Button>
          <div className="flex min-w-0 flex-1 gap-3 overflow-x-auto py-1">
            {units.map((u, ui) => (
              <div key={u.id} className="flex shrink-0 items-center gap-1">
                <button onClick={() => setUnitIdx(ui)} className={cx('mr-1 rounded px-2 py-1 text-[11px] font-semibold uppercase tracking-wide', ui === unitIdx ? 'bg-ink text-paper' : 'text-muted hover:text-ink')}>
                  {isListening(u) ? 'Part ' + u.part : 'P' + (ui + 1)}
                </button>
                {u.groups.flatMap((g) => g.questions).map((q) => {
                  const key = qkey(u.id, q.n)
                  const v = submitted ? (grade(key) ? 'right' : 'wrong') : null
                  return (
                    <button key={key} onClick={() => goTo(key)} aria-label={`Question ${q.n}${answers[key] ? ', answered' : ''}${flags[key] ? ', flagged' : ''}`} className={cx('relative h-7 w-7 rounded border font-mono text-[11px]', v === 'right' ? 'border-good bg-good-soft text-good' : v === 'wrong' ? 'border-bad bg-bad-soft text-bad' : answers[key] ? 'border-ink bg-ink text-paper' : 'border-line text-ink', current === key && 'ring-2 ring-accent ring-offset-1 ring-offset-surface')}>
                      {q.n}
                      {flags[key] && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-warn" />}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
          {!submitted && current && <Button size="sm" variant={flags[current] ? 'soft' : 'ghost'} onClick={() => setFlags((f) => ({ ...f, [current]: !f[current] }))} aria-pressed={!!flags[current]} title="Flag for review (Alt+F)"><Flag size={14} /> Review</Button>}
          <span className="hidden font-mono text-[11px] text-muted sm:inline">{answeredCount}/{total}</span>
          <Button size="sm" variant="ghost" onClick={() => step(1)} aria-label="Next question (Alt+Right)"><ChevronRight size={16} /></Button>
        </div>
      </nav>

      {sel && !submitted && (
        <div className="fixed z-50 flex gap-1 rounded-md border border-line bg-ink p-1 shadow-lg" style={{ left: sel.x - 70, top: sel.y - 44 }}>
          <button className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-paper hover:bg-white/10" onMouseDown={(e) => { e.preventDefault(); setHl((h) => ({ ...h, [sel.para]: [...(h[sel.para] || []), [sel.start, sel.end]] })); setSel(null); window.getSelection()?.removeAllRanges() }}>
            <Highlighter size={12} /> Highlight
          </button>
          <button className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-paper hover:bg-white/10" onMouseDown={(e) => { e.preventDefault(); setNotes((n) => ({ ...n, [unit.id]: (n[unit.id] ? n[unit.id] + '\n' : '') + '“' + sel.text + '” — ' })); setShowNotes(true); setSel(null) }}>
            <NotebookPen size={12} /> Note
          </button>
          {!exam && /^[A-Za-z'-]+$/.test(sel.text.trim()) && (
            <button className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-paper hover:bg-white/10" onMouseDown={(e) => { e.preventDefault(); lookup.open(sel.text.trim(), sel.x, sel.y + 20, ''); setSel(null) }}>
              <Search size={12} /> Look up
            </button>
          )}
        </div>
      )}
      {lookup.word && (!exam || submitted) && <WordPopover word={lookup.word.w} x={lookup.word.x} y={lookup.word.y} context={lookup.word.context} onClose={lookup.close} />}

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <div className="w-full max-w-sm rounded-lg bg-surface p-5 shadow-xl">
            <h3 id="confirm-title" className="font-serif text-xl">Submit your answers?</h3>
            <p className="mt-2 text-sm text-muted">You have answered {answeredCount} of {total} questions{Object.values(flags).filter(Boolean).length ? ` and flagged ${Object.values(flags).filter(Boolean).length} for review` : ''}. You cannot change answers after submitting.</p>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setConfirm(false)}>Keep working</Button>
              <Button autoFocus onClick={() => { setConfirm(false); submit() }}>Submit</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

