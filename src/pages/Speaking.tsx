import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Play, Volume2, Keyboard, RotateCcw, Sparkles } from 'lucide-react'
import { PART1, CUECARDS, SPEAKING_PHRASES, type CueCard } from '../data/speaking'
import { VOCAB } from '../data/vocab'
import { getRecognition, speak, stopSpeaking, sttSupported } from '../lib/speech'
import { putRecording, getRecording } from '../lib/recordings'
import { evaluateSpeech, applyFixes, findIssues, type SpeechEval } from '../lib/writingEval'
import { askAiSpeakingReview, type AiSpeakingReview } from '../lib/aiClient'
import { addAttempt, askTutor, logStudy, recordMistake, setState, useStore } from '../lib/store'
import { uid, shuffle, wordCount } from '../lib/answer'
import { Explain } from '../components/Explain'
import { Badge, Button, Disclaimer, PageHeader, Panel, Tabs, cx, fmtTime } from '../components/ui'
import type { SpeakingSession } from '../lib/types'

// ---------------- recorder ----------------
export function SpeakRecorder({ question, onDone, maxSeconds, autoStart, examMode }: { question: string; onDone: (transcript: string, seconds: number, recordingId?: string, typed?: boolean) => void; maxSeconds?: number; autoStart?: boolean; examMode?: boolean }) {
  const [state, setS] = useState<'idle' | 'rec' | 'done'>('idle')
  const [text, setText] = useState('')
  const [interim, setInterim] = useState('')
  const [secs, setSecs] = useState(0)
  const [typed, setTyped] = useState(!sttSupported())
  const [err, setErr] = useState('')
  const rec = useRef<ReturnType<typeof getRecognition>>(null)
  const media = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  const start0 = useRef(0)
  const finalText = useRef('')
  const recId = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (state !== 'rec') return
    const t = setInterval(() => setSecs(Math.round((Date.now() - start0.current) / 1000)), 250)
    return () => clearInterval(t)
  }, [state])
  useEffect(() => {
    if (state === 'rec' && maxSeconds && secs >= maxSeconds) stop()
  })
  useEffect(() => {
    if (autoStart && !typed) start()
    return () => { rec.current?.stop(); media.current?.state === 'recording' && media.current.stop() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function start() {
    setErr('')
    finalText.current = ''
    setText('')
    setInterim('')
    start0.current = Date.now()
    setSecs(0)
    setS('rec')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      chunks.current = []
      mr.ondataavailable = (e) => chunks.current.push(e.data)
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        const id = uid('rec')
        try { await putRecording(id, new Blob(chunks.current, { type: mr.mimeType })); recId.current = id } catch { /* storage unavailable */ }
      }
      mr.start()
      media.current = mr
    } catch {
      setErr('Microphone permission was not granted, so audio is not recorded. Speech recognition may also be unavailable.')
    }
    const r = getRecognition()
    if (r) {
      r.lang = 'en-GB'
      r.continuous = true
      r.interimResults = true
      r.onresult = (e) => {
        let inter = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i]
          if (res.isFinal) finalText.current += res[0].transcript.trim() + ' '
          else inter += res[0].transcript
        }
        setText(finalText.current)
        setInterim(inter)
      }
      r.onerror = (e) => e.error !== 'no-speech' && setErr('Speech recognition error: ' + e.error + '. You can type your answer instead.')
      r.onend = () => { if (media.current?.state === 'recording') try { r.start() } catch { /* already running */ } }
      try { r.start() } catch { /* ignore */ }
      rec.current = r
    }
  }

  function stop() {
    const r = rec.current
    rec.current = null
    if (r) { r.onend = null; r.stop() }
    media.current?.state === 'recording' && media.current.stop()
    setS('done')
    const seconds = Math.max(1, Math.round((Date.now() - start0.current) / 1000))
    const t = (finalText.current + ' ' + interim).trim()
    setText(t)
    setInterim('')
    // wait briefly for the recording blob to be stored
    setTimeout(() => onDone(t, seconds, recId.current, false), 400)
  }

  if (typed) {
    return (
      <div className="space-y-2">
        <textarea aria-label={'Answer: ' + question} value={text} onChange={(e) => setText(e.target.value)} onFocus={() => !start0.current && (start0.current = Date.now())} placeholder="Type what you would say…" className="h-32 w-full resize-y rounded-md border border-line bg-surface p-3 text-[15px] outline-none focus:border-accent" />
        <div className="flex items-center gap-2">
          <Button size="sm" disabled={!text.trim()} onClick={() => onDone(text.trim(), Math.max(5, Math.round((Date.now() - (start0.current || Date.now())) / 1000)), undefined, true)}>Submit answer</Button>
          {sttSupported() && <Button size="sm" variant="ghost" onClick={() => setTyped(false)}><Mic size={14} /> Use microphone</Button>}
          <span className="text-xs text-muted">{!sttSupported() ? 'Speech recognition is not supported in this browser (try Chrome or Edge). Typed answers cannot be assessed for fluency timing.' : 'Typed mode: fluency timing is approximate.'}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        {state !== 'rec' ? (
          <button onClick={start} className="flex h-12 w-12 items-center justify-center rounded-full bg-bad text-white" aria-label="Start speaking"><Mic size={20} /></button>
        ) : (
          <button onClick={stop} className="flex h-12 w-12 animate-pulse items-center justify-center rounded-full bg-ink text-paper" aria-label="Stop"><Square size={18} /></button>
        )}
        <div className="font-mono text-xl tabular-nums">{fmtTime(secs)}{maxSeconds ? <span className="text-sm text-muted"> / {fmtTime(maxSeconds)}</span> : null}</div>
        <span className="text-sm text-muted">{state === 'rec' ? 'Listening… press stop when you finish.' : state === 'done' ? 'Answer captured.' : 'Press the microphone and answer.'}</span>
        {!examMode && state !== 'rec' && <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setTyped(true)}><Keyboard size={14} /> Type instead</Button>}
      </div>
      {(text || interim) && !examMode && <p className="mt-3 text-[15px] leading-relaxed">{text}<span className="text-muted">{interim}</span></p>}
      {examMode && state === 'rec' && <p className="mt-3 text-xs text-muted">Live transcript hidden in exam mode.</p>}
      {err && <p className="mt-2 text-xs text-bad">{err}</p>}
    </div>
  )
}

function Replay({ id }: { id?: string }) {
  const [url, setUrl] = useState<string | null>(null)
  if (!id) return null
  return url ? <audio controls src={url} className="h-8" /> : (
    <Button size="sm" variant="ghost" onClick={async () => { const b = await getRecording(id); if (b) setUrl(URL.createObjectURL(b)) }}><Play size={13} /> Replay my recording</Button>
  )
}

// ---------------- examiner session ----------------
type Turn = SpeakingSession['turns'][number]
type Script = { part: number; q: string; prep?: number; max?: number; card?: CueCard }[]

function followUp(answer: string, topicIdx: number): string | null {
  const fu = PART1[topicIdx]?.followUps || {}
  const a = answer.toLowerCase()
  const k = Object.keys(fu).find((key) => a.includes(key))
  return k ? fu[k] : null
}

function buildScript(mode: string, seed: number): { script: Script; topicIdx: number } {
  const topicIdx = Math.floor(seed * PART1.length)
  const t = PART1[topicIdx]
  const card = CUECARDS[Math.floor(seed * 997) % CUECARDS.length]
  const p1: Script = t.questions.map((q) => ({ part: 1, q, max: 60 }))
  const p2: Script = [{ part: 2, q: card.title, prep: 60, max: 120, card }]
  const p3: Script = card.part3.map((q) => ({ part: 3, q, max: 90 }))
  if (mode === 'exam') return { script: [...p1, ...p2, ...p3], topicIdx }
  if (mode === 'part1' || mode === 'daily') return { script: mode === 'daily' ? p1.slice(0, 2) : p1, topicIdx }
  if (mode === 'cue') return { script: p2, topicIdx }
  if (mode === 'part3') return { script: p3, topicIdx }
  return { script: p1.slice(0, 1), topicIdx } // free conversation starts with one question, then follows up
}

function Session({ mode, onEnd }: { mode: string; onEnd: () => void }) {
  const [{ script, topicIdx }, setScript] = useState(() => buildScript(mode, Math.random()))
  const [i, setI] = useState(0)
  const [phase, setPhase] = useState<'ask' | 'prep' | 'answer' | 'done'>('ask')
  const [prepLeft, setPrepLeft] = useState(60)
  const [notes, setNotes] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [result, setResult] = useState<SpeechEval | null>(null)
  const exam = mode === 'exam'
  const cur = script[i]

  useEffect(() => {
    if (phase !== 'ask' || !cur) return
    const intro = i === 0 ? (exam ? "Good afternoon. In this first part, I'd like to ask you some questions about yourself. " : '') : cur.part !== script[i - 1]?.part ? (cur.part === 2 ? "Now, I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. You have one minute to prepare. " : "We've been talking about this topic. Now I'd like to discuss some more general questions related to it. ") : ''
    speak(intro + cur.q, { accent: 'en-GB', gender: 'f', onEnd: () => setPhase(cur.prep ? 'prep' : 'answer') })
    return () => stopSpeaking()
  }, [i, phase]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'prep') return
    setPrepLeft(cur.prep || 60)
    const t = setInterval(() => setPrepLeft((p) => {
      if (p <= 1) { clearInterval(t); speak('All right. Remember you have one to two minutes for this. Please start speaking now.', { accent: 'en-GB', gender: 'f', onEnd: () => setPhase('answer') }); return 0 }
      return p - 1
    }), 1000)
    return () => clearInterval(t)
  }, [phase]) // eslint-disable-line react-hooks/exhaustive-deps

  const answered = (a: string, seconds: number, recordingId?: string, typed?: boolean) => {
    const nt = [...turns, { part: cur.part, q: cur.q, a, seconds, recordingId, typed }]
    setTurns(nt)
    // context-aware follow-up questions for free conversation and Part 1 practice
    let next = script
    if ((mode === 'free' || mode === 'part1') && nt.length < 8) {
      const fu = followUp(a, topicIdx)
      if (fu && !script.some((s) => s.q === fu)) next = [...script.slice(0, i + 1), { part: 1, q: fu, max: 60 }, ...script.slice(i + 1)]
      else if (mode === 'free' && i === script.length - 1) {
        const nextTopic = PART1[(topicIdx + nt.length) % PART1.length]
        next = [...script, { part: 1, q: nextTopic.questions[nt.length % nextTopic.questions.length], max: 60 }]
      }
    }
    if (next !== script) setScript((sc) => ({ ...sc, script: next }))
    if (i + 1 < next.length) setTimeout(() => { setI((x) => x + 1); setPhase('ask') }, 500)
    else finish(nt)
  }

  const finish = (nt: Turn[]) => {
    stopSpeaking()
    setPhase('done')
    const ev = evaluateSpeech(nt)
    setResult(ev)
    const crit = Object.fromEntries(ev.criteria.map((c) => [c.key, c.band]))
    const session: SpeakingSession = { id: uid('sp'), at: Date.now(), mode, turns: nt, band: ev.band, criteria: crit }
    setState((s) => ({ speaking: [...s.speaking, session] }))
    logStudy(nt.reduce((a, t) => a + t.seconds, 0) + nt.length * 10)
    addAttempt({ skill: 'speaking', kind: exam ? 'exam' : 'practice', title: 'Speaking: ' + mode, score: 0, total: 0, band: ev.band ?? undefined, seconds: 0, meta: { words: ev.words } })
    ev.issues.filter((x) => x.kind === 'grammar').slice(0, 6).forEach((iss) => recordMistake({ skill: 'speaking', category: 'Speaking grammar', prompt: `You said: "${iss.text}"`, given: iss.text, correct: iss.suggestion || 'see explanation', explain: iss.explain, severity: 2, source: 'Speaking session', lessonId: iss.lesson, retry: { kind: 'text' } }))
  }

  if (phase === 'done' && result) return <SpeakingReport turns={turns} ev={result} onAgain={onEnd} />

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Panel title={`Part ${cur.part} · question ${i + 1} of ${script.length}`} aside={<Button size="sm" variant="ghost" onClick={() => turns.length ? finish(turns) : onEnd()}>End session</Button>}>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent"><Volume2 size={18} /></div>
          <div className="flex-1">
            <div className="text-[11px] uppercase tracking-wider text-muted">Examiner</div>
            <p className="mt-1 font-serif text-[22px] leading-snug">{cur.q}</p>
            {cur.card && (
              <div className="mt-3 rounded-md border border-ink/20 bg-sunken p-4">
                <div className="text-sm">You should say:</div>
                <ul className="mt-1 list-disc pl-5 text-sm">{cur.card.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              </div>
            )}
            <button className="mt-2 text-xs text-muted hover:text-accent" onClick={() => speak(cur.q, { accent: 'en-GB', gender: 'f' })}><RotateCcw size={11} className="mr-1 inline" />Repeat the question</button>
          </div>
        </div>
        <div className="mt-6">
          {phase === 'ask' && <p className="text-sm text-muted">The examiner is speaking…</p>}
          {phase === 'prep' && (
            <div>
              <div className="mb-2 flex items-center justify-between"><span className="text-sm font-medium">Preparation time</span><span className="font-mono text-2xl">{fmtTime(prepLeft)}</span></div>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes: keywords for each bullet point" className="h-32 w-full rounded-md border border-line bg-surface p-3 text-sm outline-none focus:border-accent" aria-label="Preparation notes" />
              <Button size="sm" variant="ghost" className="mt-2" onClick={() => { setPrepLeft(0); setPhase('answer') }}>I'm ready, start now</Button>
            </div>
          )}
          {phase === 'answer' && <SpeakRecorder key={i} question={cur.q} onDone={answered} maxSeconds={cur.max} autoStart examMode={exam} />}
        </div>
      </Panel>
      <aside className="space-y-4">
        {!exam ? (
          <Panel title="Useful language">
            <ul className="space-y-2 text-sm">{SPEAKING_PHRASES.slice(0, 5).map((p) => <li key={p.en}><div className="text-[11px] text-muted">{p.use}</div><div>{p.en}</div></li>)}</ul>
          </Panel>
        ) : (
          <Panel title="Exam conditions"><p className="text-sm text-muted">No hints or transcript during the test. Part 2: 1 minute preparation, up to 2 minutes speaking. Feedback appears at the end.</p></Panel>
        )}
        {notes && cur.part === 2 && phase === 'answer' && <Panel title="Your notes"><p className="whitespace-pre-line text-sm">{notes}</p></Panel>}
      </aside>
    </div>
  )
}

const MODEL: Record<string, string> = {
  'cc-skill': "I'd like to talk about cooking, which I learned when I was about fifteen. My grandmother taught me, mostly at weekends, because she believed everyone should be able to make a proper meal. At first it was surprisingly difficult. I remember burning the rice the very first time, and I was quite embarrassed. But she was patient, and over a few months I learned to prepare several traditional dishes. The reason I think it's so useful is that it has saved me a lot of money since I moved away for university, and it means I can eat more healthily than many of my friends, who rely on fast food. It's also a social skill, in a way, because inviting people for dinner is one of the best ways to make friends. So that's why I'd say it's one of the most practical things I've ever learned.",
  'cc-place': "The place I'd like to describe is a small park near the river in my city. It's only about ten minutes' walk from the centre, but it feels completely different from the busy streets. There's a path along the water, a few old trees that give plenty of shade, and some benches where people sit and read. In the early evening, you'll see families with young children, older people walking slowly, and students who come to study or just chat. What makes it relaxing, I think, is the sound of the water and the fact that cars can't get in, so it's quiet. Personally, I go there when I've had a stressful week, and even half an hour makes a real difference to my mood.",
}

function SpeakingReport({ turns, ev, onAgain }: { turns: Turn[]; ev: SpeechEval; onAgain: () => void }) {
  const topicWords = VOCAB.filter((v) => turns.some((t) => t.q.toLowerCase().includes(v.cat.toLowerCase().split(' ')[0]))).slice(0, 6)
  const suggestions = topicWords.length ? topicWords : shuffle(VOCAB.filter((v) => v.band <= 7), 0.3).slice(0, 6)
  const [aiReview, setAiReview] = useState<AiSpeakingReview | null>(null)
  const [aiLoading, setAiLoading] = useState(turns.some((t) => t.a.trim().length > 0))

  useEffect(() => {
    const valid = turns.filter((t) => t.a.trim().length > 0)
    if (!valid.length) {
      setAiLoading(false)
      return
    }
    let active = true
    setAiLoading(true)
    askAiSpeakingReview(valid.map((t) => ({ part: t.part, q: t.q, a: t.a, seconds: t.seconds }))).then((res) => {
      if (!active) return
      setAiReview(res)
      setAiLoading(false)
    })
    return () => { active = false }
  }, [turns])

  return (
    <div className="space-y-6">
      <Disclaimer>{ev.note.en}</Disclaimer>
      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-5">
        <div className="bg-surface p-5"><div className="text-[11px] uppercase tracking-wider text-muted">Provisional band</div><div className="font-serif text-5xl">{ev.band?.toFixed(1) ?? '—'}</div></div>
        {ev.criteria.map((c) => <div key={c.key} className="bg-surface p-5"><div className="text-[11px] uppercase tracking-wider text-muted">{c.label}</div><div className="font-serif text-3xl">{c.band?.toFixed(1) ?? 'n/a'}</div></div>)}
      </div>
      {aiLoading && (
        <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">
          <Sparkles size={15} className="animate-pulse text-accent" />
          <span>Running Gemini AI speaking examiner review…</span>
        </div>
      )}
      {aiReview && (
        <Panel title="Gemini AI speaking examiner review" aside={<Badge tone="accent">Estimated Band {aiReview.band?.toFixed?.(1) ?? aiReview.band}</Badge>}>
          <div className="space-y-4">
            {aiReview.summaryAr && (
              <p dir="rtl" className="rounded-md bg-sunken px-3 py-2.5 text-sm leading-relaxed text-ink">{aiReview.summaryAr}</p>
            )}
            <div className="grid gap-3 md:grid-cols-3">
              {aiReview.criteria?.map((c) => (
                <div key={c.key} className="rounded-md border border-line p-3">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted">
                    <span>{c.label}</span>
                    <span className="font-serif text-base text-ink">{c.band?.toFixed?.(1) ?? c.band}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-ink">{c.feedbackEn}</p>
                  {c.feedbackAr && <p dir="rtl" className="mt-1 text-xs text-muted">{c.feedbackAr}</p>}
                </div>
              ))}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {aiReview.strengths?.length > 0 && (
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-good">Strengths</div>
                  <ul className="list-disc space-y-1 pl-4 text-sm">{aiReview.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
              )}
              {aiReview.improvements?.length > 0 && (
                <div>
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-warn">Priority improvements</div>
                  <ul className="list-disc space-y-1 pl-4 text-sm">{aiReview.improvements.map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
              )}
            </div>
            {aiReview.sampleUpgrade && (
              <details className="rounded-md border border-line bg-paper p-3 text-sm">
                <summary className="cursor-pointer font-medium text-accent">View AI-improved Band 7.5+ spoken sample</summary>
                <p className="mt-2 whitespace-pre-wrap font-serif text-[16px] leading-relaxed text-ink">{aiReview.sampleUpgrade}</p>
                <Button size="sm" variant="ghost" className="mt-2" onClick={() => speak(aiReview.sampleUpgrade, { accent: 'en-GB', gender: 'f' })}><Volume2 size={13} /> Listen</Button>
              </details>
            )}
          </div>
        </Panel>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Fluency analysis">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted">Words spoken</dt><dd className="font-mono">{ev.words}</dd></div>
            <div><dt className="text-muted">Speech rate</dt><dd className="font-mono">{ev.wpm ?? '—'} wpm</dd></div>
            <div><dt className="text-muted">Fillers</dt><dd className="font-mono">{ev.fillers.map((f) => `${f.word}×${f.count}`).join(', ') || 'none detected'}</dd></div>
            <div><dt className="text-muted">Repetitions</dt><dd className="font-mono">{ev.repeats.join(', ') || 'none'}</dd></div>
            <div><dt className="text-muted">Short answers</dt><dd className="font-mono">{ev.shortAnswers}</dd></div>
            <div><dt className="text-muted">Unfinished sentences</dt><dd className="font-mono">{ev.incomplete}</dd></div>
          </dl>
          <div className="mt-4 space-y-3">{ev.criteria.flatMap((c) => c.reasons).map((r, i) => <Explain key={i} bi={r} />)}</div>
        </Panel>
        <Panel title="Vocabulary to use next time">
          <ul className="space-y-2 text-sm">{suggestions.map((v) => <li key={v.word}><b>{v.word}</b> <span className="text-muted">— {v.def}</span> <span lang="ar" dir="rtl" className="text-muted">({v.ar})</span></li>)}</ul>
          <div className="mt-4 text-xs text-muted">Speaking language to extend answers:</div>
          <ul className="mt-1 space-y-1 text-sm">{SPEAKING_PHRASES.slice(1, 5).map((p) => <li key={p.en}>{p.en}</li>)}</ul>
        </Panel>
      </div>
      <Panel title="Transcript, corrections and improved alternatives">
        <ol className="space-y-6">
          {turns.map((t, i) => {
            const issues = findIssues(t.a, 'speech')
            const corrected = applyFixes(t.a, issues, false)
            const card = CUECARDS.find((c) => c.title === t.q)
            return (
              <li key={i} className="border-b border-line pb-5 last:border-0">
                <div className="flex flex-wrap items-center gap-2 text-sm"><Badge>Part {t.part}</Badge><span className="font-medium">{t.q}</span>{t.typed && <Badge tone="warn">typed</Badge>}<span className="font-mono text-xs text-muted">{t.seconds}s · {wordCount(t.a)} words</span></div>
                <p className="mt-2 text-[15px] leading-relaxed">{t.a || <span className="text-muted">(no speech captured)</span>}</p>
                <div className="mt-1"><Replay id={t.recordingId} /></div>
                {issues.length > 0 && (
                  <div className="mt-3 rounded-md bg-sunken p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">Corrected version</div>
                    <p className="mt-1 text-[15px]">{corrected}</p>
                    <ul className="mt-2 space-y-2">{issues.map((iss, j) => <li key={j} className="text-sm"><span className="font-mono text-bad line-through">{iss.text}</span>{iss.suggestion && <> → <span className="font-mono text-good">{iss.suggestion}</span></>}<Explain bi={iss.explain} className="mt-1" /></li>)}</ul>
                  </div>
                )}
                {t.part !== 2 && wordCount(t.a) < 25 && <p className="mt-2 text-sm text-muted">Extend this answer: direct answer → reason ("The main reason is…") → example ("For instance…").</p>}
                {card && MODEL[card.id] && (
                  <details className="mt-3"><summary className="cursor-pointer text-sm text-accent">Compare with an illustrative Band 7-style response (not an official answer)</summary><p className="mt-2 rounded-md border border-line p-3 text-[15px] leading-relaxed">{MODEL[card.id]}</p><Button size="sm" variant="ghost" onClick={() => speak(MODEL[card.id], { accent: 'en-GB', gender: 'm' })}><Volume2 size={13} /> Listen</Button></details>
                )}
                <Button size="sm" variant="ghost" className="mt-2" onClick={() => askTutor('Speaking answer', `Question: ${t.q}\nMy answer: ${t.a}`)}>Ask the tutor</Button>
              </li>
            )
          })}
        </ol>
      </Panel>
      <Button onClick={onAgain}>Back to speaking modes</Button>
    </div>
  )
}

// ---------------- pronunciation (shadowing) & fluency ----------------
const SHADOW = ['The number of international students has increased significantly.', 'Governments should invest more in public transport.', 'In my opinion, the advantages clearly outweigh the disadvantages.', 'Renewable energy has become the largest source of electricity.', 'Although it was expensive, it was definitely worth it.']

function Shadowing() {
  const [i, setI] = useState(0)
  const [res, setRes] = useState<{ said: string; matched: boolean[] } | null>(null)
  const target = SHADOW[i]
  const words = target.replace(/[.,]/g, '').toLowerCase().split(' ')
  return (
    <Panel title="Pronunciation practice · shadowing">
      <p className="mb-3 text-sm text-muted">Listen, then repeat the sentence. We compare which words the speech recogniser understood. This checks intelligibility to a machine; it is <b>not</b> a pronunciation score.</p>
      <p className="font-serif text-2xl">{target}</p>
      <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => speak(target, { accent: 'en-GB', rate: 0.9 })}><Volume2 size={14} /> Listen (UK)</Button><Button size="sm" variant="outline" onClick={() => speak(target, { accent: 'en-US', rate: 0.9 })}><Volume2 size={14} /> Listen (US)</Button></div>
      <div className="mt-4"><SpeakRecorder key={i} question={target} maxSeconds={15} onDone={(said) => { const s = said.toLowerCase(); setRes({ said, matched: words.map((w) => s.includes(w)) }) }} /></div>
      {res && (
        <div className="mt-4">
          <p className="text-[17px]">{words.map((w, j) => <span key={j} className={cx('mr-1.5 rounded px-1', res.matched[j] ? 'bg-good-soft text-good' : 'bg-bad-soft text-bad')}>{w}</span>)}</p>
          <p className="mt-2 text-sm text-muted">{res.matched.filter(Boolean).length}/{words.length} words recognised. Red words were not recognised. Listen again and focus on stress and final consonants.</p>
        </div>
      )}
      <Button size="sm" className="mt-4" onClick={() => { setI((i + 1) % SHADOW.length); setRes(null) }}>Next sentence</Button>
    </Panel>
  )
}

function Fluency() {
  const [topic] = useState(() => shuffle(PART1.flatMap((p) => p.questions), Math.random())[0])
  const [runs, setRuns] = useState<SpeechEval[]>([])
  return (
    <Panel title="Fluency training · 4-3-2 technique">
      <p className="mb-2 text-sm text-muted">Answer the same question three times, aiming for fewer fillers and more words each time. Repetition builds automaticity.</p>
      <p className="font-serif text-xl">{topic}</p>
      <div className="mt-4"><SpeakRecorder key={runs.length} question={topic} maxSeconds={[90, 60, 45][runs.length] || 45} onDone={(a, s) => setRuns((r) => [...r, evaluateSpeech([{ part: 1, a, seconds: s }])])} /></div>
      {runs.length > 0 && (
        <table className="mt-4 w-full text-sm"><thead><tr className="text-left text-muted"><th>Round</th><th>Words</th><th>WPM</th><th>Fillers</th></tr></thead>
          <tbody>{runs.map((r, i) => <tr key={i} className="border-t border-line"><td className="py-1.5">{i + 1}</td><td className="font-mono">{r.words}</td><td className="font-mono">{r.wpm ?? '—'}</td><td className="font-mono">{r.fillers.reduce((a, f) => a + f.count, 0)}</td></tr>)}</tbody>
        </table>
      )}
    </Panel>
  )
}

export default function Speaking() {
  const sessions = useStore((s) => s.speaking)
  const [mode, setMode] = useState<string | null>(null)
  const [tab, setTab] = useState<'modes' | 'shadow' | 'fluency' | 'history'>('modes')
  const modes = [
    { id: 'exam', t: 'Complete Speaking Examination', d: 'Parts 1, 2 and 3 with official timing. No help until the end.', m: '11–14 min' },
    { id: 'part1', t: 'Topic-Based Speaking (Part 1)', d: 'Familiar topics with follow-up questions that respond to what you say.', m: '4–5 min' },
    { id: 'cue', t: 'Cue Card Practice (Part 2)', d: '1 minute preparation with notes, then up to 2 minutes.', m: '3–4 min' },
    { id: 'part3', t: 'Discussion (Part 3)', d: 'Abstract questions: opinions, comparisons and speculation.', m: '4–5 min' },
    { id: 'free', t: 'Free Conversation', d: 'An open conversation that follows your answers across topics.', m: 'open' },
    { id: 'daily', t: 'Daily Speaking Practice', d: 'Two quick questions to keep your streak.', m: '2 min' },
  ]
  if (mode) return <div><PageHeader kicker="Speaking" title={modes.find((m) => m.id === mode)?.t || 'Speaking'} /><Session mode={mode} onEnd={() => setMode(null)} /></div>
  return (
    <div>
      <PageHeader kicker="Skill · Speaking" title="Speaking examiner">
        The examiner speaks with your browser&apos;s text-to-speech and listens with speech recognition (Chrome/Edge). Recordings stay on this device and can be deleted in Settings.
      </PageHeader>
      <Tabs value={tab} onChange={setTab} className="mb-6" items={[{ value: 'modes', label: 'Sessions' }, { value: 'shadow', label: 'Pronunciation practice' }, { value: 'fluency', label: 'Fluency training' }, { value: 'history', label: `History (${sessions.length})` }]} />
      {tab === 'modes' && (
        <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
          {modes.map((m) => (
            <button key={m.id} onClick={() => setMode(m.id)} className="group flex flex-col items-start bg-surface p-6 text-left hover:bg-sunken/50">
              <span className="font-mono text-[11px] text-muted">{m.m}</span>
              <span className="mt-1 font-serif text-xl group-hover:text-accent">{m.t}</span>
              <span className="mt-1 text-sm text-muted">{m.d}</span>
            </button>
          ))}
        </div>
      )}
      {tab === 'shadow' && <Shadowing />}
      {tab === 'fluency' && <Fluency />}
      {tab === 'history' && (
        sessions.length === 0 ? <p className="text-sm text-muted">No sessions yet.</p> : (
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {sessions.slice().reverse().map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-4 px-5 py-3 text-sm">
                <span className="w-32 text-muted">{new Date(s.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                <span className="flex-1">{s.mode} · {s.turns.length} answers</span>
                <span className="font-mono">{s.band != null ? 'Band ≈ ' + s.band.toFixed(1) : 'not enough speech'}</span>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  )
}
