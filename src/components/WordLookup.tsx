import { useEffect, useRef, useState } from 'react'
import { BookmarkPlus, Check, Volume2, X } from 'lucide-react'
import { addVocab, useStore } from '../lib/store'
import { GLOSSARY, VOCAB_BY_WORD } from '../data/vocab'
import { speak } from '../lib/speech'
import { askAiWordMeaning } from '../lib/aiClient'
import { Badge, Button } from './ui'

type Remote = { phonetic?: string; defs: { pos: string; def: string; ex?: string }[]; synonyms: string[] } | 'loading' | 'error' | null
const cache = new Map<string, Remote>()
const arCache = new Map<string, string | null>()

export function useLookup() {
  const [word, setWord] = useState<{ w: string; x: number; y: number; context: string } | null>(null)
  return { word, open: (w: string, x: number, y: number, context = '') => setWord({ w, x, y, context }), close: () => setWord(null) }
}

/** Popover with definition, Arabic meaning, pronunciation, synonyms, examples and Add to Vocabulary Bank. */
export function WordPopover({ word, x, y, context, onClose }: { word: string; x: number; y: number; context: string; onClose: () => void }) {
  const w = word.toLowerCase().replace(/[^a-z'-]/g, '')
  const local = VOCAB_BY_WORD[w]
  const gl = GLOSSARY[w]
  const saved = useStore((s) => !!s.vocab[w])
  const [remote, setRemote] = useState<Remote>(cache.get(w) ?? null)
  const [aiAr, setAiAr] = useState<string | null>(arCache.get(w) ?? null)
  const [aiArLoading, setAiArLoading] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const ctxSentence = context.split(/(?<=[.!?])\s+/).find((s) => s.toLowerCase().includes(w))

  useEffect(() => {
    if (local || cache.has(w)) return
    setRemote('loading')
    // Free public dictionary API (English only). Arabic meanings come from the local verified bank or Gemini AI fallback.
    fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: any[]) => {
        const e = d[0]
        const val: Remote = {
          phonetic: e.phonetic || e.phonetics?.find((p: any) => p.text)?.text,
          defs: e.meanings.slice(0, 2).map((m: any) => ({ pos: m.partOfSpeech, def: m.definitions[0].definition, ex: m.definitions[0].example })),
          synonyms: e.meanings.flatMap((m: any) => m.synonyms).slice(0, 5),
        }
        cache.set(w, val)
        setRemote(val)
      })
      .catch(() => {
        cache.set(w, 'error')
        setRemote('error')
      })
  }, [w, local])

  useEffect(() => {
    if (local?.ar || gl?.ar || !w) return
    if (arCache.has(w)) {
      setAiAr(arCache.get(w) ?? null)
      return
    }
    let active = true
    setAiArLoading(true)
    askAiWordMeaning({ word: w, context: ctxSentence }).then((res) => {
      if (!active) return
      const val = res?.ar?.trim() || null
      arCache.set(w, val)
      setAiAr(val)
      setAiArLoading(false)
    })
    return () => { active = false }
  }, [w, local, gl, ctxSentence])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose()
    window.addEventListener('keydown', onKey)
    setTimeout(() => window.addEventListener('mousedown', onDown), 0)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onDown)
    }
  }, [onClose])

  const left = Math.min(x, window.innerWidth - 340)
  const top = Math.min(y + 12, window.innerHeight - 360)
  const enDef = local?.def || gl?.def || (remote && typeof remote === 'object' ? remote.defs[0]?.def : '')
  const arMeaning = local?.ar || gl?.ar || aiAr || undefined

  return (
    <div ref={ref} role="dialog" aria-label={'Definition of ' + w} className="fixed z-50 w-[320px] rounded-lg border border-line bg-surface p-4 shadow-xl" style={{ left, top }}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-serif text-2xl text-ink">{w}</div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted">
            <span className="font-mono">{local?.ipa || (remote && typeof remote === 'object' ? remote.phonetic : '')}</span>
            <span>{local?.pos || gl?.pos || (remote && typeof remote === 'object' ? remote.defs[0]?.pos : '')}</span>
            {local && <Badge tone="accent">{local.cefr} · Band {local.band}</Badge>}
          </div>
        </div>
        <div className="flex gap-1">
          <button aria-label="Pronounce" onClick={() => speak(w, { accent: 'en-GB' })} className="rounded p-1.5 text-muted hover:bg-sunken hover:text-accent"><Volume2 size={16} /></button>
          <button aria-label="Close" onClick={onClose} className="rounded p-1.5 text-muted hover:bg-sunken"><X size={16} /></button>
        </div>
      </div>
      <div className="mt-3 space-y-2 text-[13.5px] leading-relaxed">
        {enDef && <p className="text-ink">{enDef}</p>}
        {remote === 'loading' && <p className="text-muted">Looking up…</p>}
        {remote === 'error' && !gl && <p className="text-muted">No dictionary entry found (or offline).</p>}
        {arMeaning ? (
          <p lang="ar" dir="rtl" className="text-[15px] text-ink">{arMeaning}</p>
        ) : aiArLoading ? (
          <p className="text-xs text-muted">Translating to Arabic…</p>
        ) : (
          <p className="text-xs text-muted">Arabic meaning available for words in the verified bank only.</p>
        )}
        {local && local.syn.length > 0 && <p className="text-xs text-muted">Synonyms: <span className="text-ink">{local.syn.join(', ')}</span></p>}
        {!local && remote && typeof remote === 'object' && remote.synonyms.length > 0 && <p className="text-xs text-muted">Synonyms: <span className="text-ink">{remote.synonyms.join(', ')}</span></p>}
        {local && <p className="text-xs italic text-muted">“{local.ex[0]}”</p>}
        {ctxSentence && <p className="rounded bg-sunken px-2 py-1.5 text-xs text-muted">In this text: <span className="text-ink">{ctxSentence}</span></p>}
      </div>
      <Button size="sm" variant={saved ? 'soft' : 'outline'} className="mt-3 w-full" disabled={saved} onClick={() => addVocab(w, 'lookup', { en: enDef || undefined, ar: arMeaning })}>
        {saved ? <><Check size={14} /> In your Vocabulary Bank</> : <><BookmarkPlus size={14} /> Add to Vocabulary Bank</>}
      </Button>
    </div>
  )
}
