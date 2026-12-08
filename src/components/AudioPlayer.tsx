import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react'
import type { ListeningPart, Mode, Segment } from '../lib/types'
import { pickVoice, speak, stopSpeaking, ttsSupported, voices } from '../lib/speech'
import { cx } from './ui'

const ttsCache = new Map<string, string>()

async function fetchAiAudioUrl(seg: Segment): Promise<string | null> {
  const key = `${seg.accent}|${seg.gender}|${seg.text}`
  const cached = ttsCache.get(key)
  if (cached) return cached
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: seg.text, accent: seg.accent, gender: seg.gender }),
    })
    if (!res.ok) return null
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    ttsCache.set(key, url)
    return url
  } catch {
    return null
  }
}

/**
 * Multi-speaker audio player.
 * Uses `part.audioUrl` if provided, otherwise Gemini AI TTS (`/api/tts`) with automatic
 * prefetching and seamless fallback to browser speech synthesis.
 * Exam mode: plays once with no pause, seek or speed control (official one-play rule).
 */
export function AudioPlayer({
  part,
  mode,
  played,
  onPlayed,
  onSegment,
  showTranscript,
}: {
  part: ListeningPart
  mode: Mode
  played: boolean
  onPlayed: () => void
  onSegment?: (i: number) => void
  showTranscript: boolean
}) {
  const [idx, setIdx] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [loadingAudio, setLoadingAudio] = useState(false)
  const [rate, setRate] = useState(1)
  const [engine, setEngine] = useState<'ai' | 'browser'>('ai')
  const stopRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [, force] = useState(0)
  const exam = mode === 'exam'

  const stopAll = () => {
    stopRef.current = true
    stopSpeaking()
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.onended = null
      audioRef.current.onerror = null
      audioRef.current = null
    }
    setLoadingAudio(false)
  }

  useEffect(() => {
    const t = setTimeout(() => force((x) => x + 1), 400) // voices load asynchronously
    return () => {
      clearTimeout(t)
      stopAll()
    }
  }, [])

  useEffect(() => {
    stopAll()
    setIdx(-1)
    setPlaying(false)
  }, [part.id])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = exam ? 1 : rate
    }
  }, [rate, exam])

  const playFrom = (start: number) => {
    stopAll()
    stopRef.current = false
    setPlaying(true)

    if (part.audioUrl) {
      const audio = new Audio(part.audioUrl)
      audio.playbackRate = exam ? 1 : rate
      audioRef.current = audio
      audio.onended = () => {
        if (stopRef.current) return
        setPlaying(false)
        setIdx(-1)
        onSegment?.(-1)
        onPlayed()
      }
      audio.onerror = () => {
        if (stopRef.current) return
        setPlaying(false)
      }
      void audio.play()
      return
    }

    const step = async (i: number) => {
      if (stopRef.current) return
      if (i >= part.segments.length) {
        setPlaying(false)
        setIdx(-1)
        onSegment?.(-1)
        onPlayed()
        return
      }
      setIdx(i)
      onSegment?.(i)
      const s = part.segments[i]

      if (engine === 'ai') {
        setLoadingAudio(true)
        const url = await fetchAiAudioUrl(s)
        if (stopRef.current) return
        setLoadingAudio(false)

        if (url) {
          if (i + 1 < part.segments.length) {
            void fetchAiAudioUrl(part.segments[i + 1])
          }
          const audio = new Audio(url)
          audio.playbackRate = exam ? 1 : rate
          audioRef.current = audio
          audio.onended = () => {
            if (!stopRef.current) setTimeout(() => void step(i + 1), 300)
          }
          audio.onerror = () => {
            if (!stopRef.current) {
              speak(s.text, {
                accent: s.accent,
                gender: s.gender,
                rate: exam ? 1 : rate,
                onEnd: () => setTimeout(() => void step(i + 1), 350),
              })
            }
          }
          try {
            await audio.play()
            return
          } catch {
            // Autoplay/decode fallback to browser TTS
          }
        } else {
          setEngine('browser')
        }
      }

      speak(s.text, {
        accent: s.accent,
        gender: s.gender,
        rate: exam ? 1 : rate,
        onEnd: () => setTimeout(() => void step(i + 1), 350),
      })
    }
    void step(start)
  }

  const pause = () => {
    stopAll()
    setPlaying(false)
  }

  const accents = Array.from(new Set(part.segments.map((s) => s.accent)))
  const voiceInfo = accents.map((a) => ({ a, exact: pickVoice(a, 'f').exact }))
  const browserCanPlay = ttsSupported() && voices().length > 0
  const canPlay = Boolean(part.audioUrl) || engine === 'ai' || browserCanPlay

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-3">
        {!exam ? (
          <>
            <button onClick={() => (playing ? pause() : playFrom(Math.max(0, idx)))} disabled={!canPlay} aria-label={playing ? 'Pause' : 'Play'} className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-ink disabled:opacity-40">
              {playing ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
            </button>
            <button onClick={() => playFrom(0)} disabled={!canPlay} className="inline-flex items-center gap-1 rounded px-2 py-1 text-sm text-muted hover:text-ink"><RotateCcw size={14} /> Replay</button>
            <label className="flex items-center gap-2 text-sm text-muted">
              Speed
              <select value={rate} onChange={(e) => setRate(+e.target.value)} className="h-8 rounded border border-line bg-surface px-1 text-ink">
                {[0.75, 0.9, 1, 1.15].map((r) => <option key={r} value={r}>{r}×</option>)}
              </select>
            </label>
            {!part.audioUrl && (
              <button
                type="button"
                onClick={() => {
                  const next = engine === 'ai' ? 'browser' : 'ai'
                  if (playing) pause()
                  setEngine(next)
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-xs text-muted hover:border-accent hover:text-ink"
                title="Switch voice engine"
              >
                <Sparkles size={12} className={engine === 'ai' ? 'text-accent' : 'text-muted'} />
                {engine === 'ai' ? 'AI Voice' : 'Browser Voice'}
              </button>
            )}
          </>
        ) : (
          <button onClick={() => playFrom(0)} disabled={played || playing || !canPlay} className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-ink disabled:opacity-45">
            <Volume2 size={16} /> {played ? 'Recording already played' : playing ? (loadingAudio ? 'Preparing audio…' : 'Playing… (plays once)') : 'Start recording'}
          </button>
        )}
        <div className="ml-auto text-right text-xs text-muted">
          <div>{part.scenario}{loadingAudio ? ' · loading AI voice…' : ''}</div>
          <div>Accents: {voiceInfo.map((v) => `${v.a.replace('en-', '')}${engine === 'browser' && !v.exact ? '*' : ''}`).join(', ')}</div>
        </div>
      </div>
      <div className="mt-3 flex gap-0.5" aria-hidden>
        {part.segments.map((_, i) => <span key={i} className={cx('h-1 flex-1 rounded-full', i < idx ? 'bg-accent' : i === idx ? 'bg-accent/60' : 'bg-sunken')} />)}
      </div>
      {!canPlay && <p className="mt-3 text-xs text-bad">Audio voices are not available in this browser, so audio cannot play. In practice mode you can read the transcript instead (not exam-realistic).</p>}
      {engine === 'browser' && voiceInfo.some((v) => !v.exact) && browserCanPlay && (
        <p className="mt-2 text-[11px] text-muted">* No installed browser voice for this accent; the nearest English voice is used.</p>
      )}
      {showTranscript && (
        <ol className="mt-4 max-h-72 space-y-1 overflow-y-auto pr-2 text-[14px] leading-relaxed">
          {part.segments.map((s, i) => (
            <li key={i} id={`seg-${part.id}-${i}`} className={cx('rounded px-2 py-1', i === idx && 'seg-active')}>
              <button className="text-left" onClick={() => !exam && playFrom(i)} title="Play from here">
                <span className="mr-2 text-[11px] font-semibold uppercase tracking-wide text-accent">{s.speaker}</span>
                <span data-seg={i}>{s.text}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
