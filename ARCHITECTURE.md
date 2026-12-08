# Architecture

## Decision summary
| Area | Choice | Why |
|---|---|---|
| Frontend | React 19 + Vite 8 + Tailwind v4 (existing scaffold) | Already provisioned; fast HMR; code-split per page |
| State & persistence | Single typed store (`src/lib/store.ts`) on `useSyncExternalStore`, persisted to localStorage (debounced); recordings in IndexedDB | Works offline, zero cost, no account needed, user owns data (export/import/delete) |
| Routing | Hash router (`#/page/sub?mode=`) | No server rewrites required |
| Scoring | `src/lib/scoring.ts` — official anchors + interpolation, official rounding | Testable, transparent |
| Writing/Speaking assessment | Rule-based evaluator (`src/lib/writingEval.ts`) | Works without paid APIs; every judgement explainable; clearly labelled as heuristic |
| Tutor | Retrieval over a source-tagged knowledge base + learner history (`src/lib/tutor.ts`) | Grounded answers, refuses when unsupported |
| Exercise generation | Template generators + validator (`src/lib/generator.ts`) | No hallucination risk; validation before display |
| Audio | Web Speech API: `speechSynthesis` (multi-voice, accent-matched), `SpeechRecognition` + `MediaRecorder` | Free, local; real voice interaction |
| SRS | SM-2 variant (`src/lib/srs.ts`) | Proven, simple |
| Tests | Vitest (unit, engine, content validation) | Fast, matches Vite |
| Icons | lucide-react | Consistent stroke icon set |

## Why no LLM / backend yet
An LLM tutor or examiner requires a private API key, which must never be shipped to the browser. That needs a server (the Make backend option provisions Next.js + Payload). This build deliberately keeps every learning function working **without** any external AI service, and the tutor/evaluators are honest about being rule-based. Adding an LLM provider is an additive change: a server route that receives `{context, question}` and returns text, called from `tutorReply` when configured, with the KB passed as grounding.

## Module map
```
src/
  lib/        types, store, scoring, srs, answer, writingEval, generator, tutor, planner, analytics, speech, recordings
  data/       reading, listening, writing, writingLessons, speaking, grammar, vocab, strategies, kb, sources
  components/ ExamRunner (exam engine), QuestionGroup, AudioPlayer, Charts, Exercise, Explain, WordLookup, ui
  pages/      one file per navigation item (lazy-loaded)
  tests/      scoring, engines, content validation
```

## Exam engine
`ExamRunner` renders any list of reading passages or listening parts: split screen, question navigator, flags, timer with auto-submit, highlight/notes (offset-based ranges), autosave to `drafts`, restoration banner, exam-mode restrictions (no hints/dictionary/transcript; audio plays once), results with evidence highlighting, mistake recording, adaptive difficulty update.

## Security & privacy
No secrets exist in client code. All data is local; Settings provides export, import (schema-checked), delete recordings, delete tutor history, delete all. External requests: Google Fonts and the free dictionaryapi.dev (English definitions, only when a learner looks up a word outside the bank). Browser speech recognition may send audio to the browser vendor — disclosed in Settings.
