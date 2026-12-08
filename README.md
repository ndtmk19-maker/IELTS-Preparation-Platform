# Bandwise — IELTS Academic Preparation Platform

An interactive IELTS Academic academy, exam simulator and bilingual (English/Arabic) tutor that runs entirely in the browser.

## Run
```bash
pnpm install
pnpm dev        # development server (already running inside Figma Make)
pnpm test       # 52 unit, engine and content-validation tests
pnpm build      # production build to dist/
```
Node and pnpm versions are pinned in `.mise.toml`.

## Configuration
No environment variables are required. There is no database server: data is stored in the browser (localStorage + IndexedDB for recordings). Deploy `dist/` to any static host.

## What works today (no credentials needed)
- Dashboard, Study Plan (1–30 days + custom, Intensive mode), Performance Analytics — all from real activity.
- Diagnostic assessment with CEFR/band report and auto-generated plan.
- Reading (4 passages, all 14 question types) and Listening (4 parts, 40 questions) in Learn / Practice / Exam modes; full tests; skill trainers.
- Writing: 7 Task 1 visual types, 6 Task 2 types, lessons, builders, timed mode, evaluator with inline marks, minimal/corrected versions, Band 5–9-style model ladders, rewrite history.
- Speaking: voice examiner (TTS), speech recognition + recording, Parts 1–3, cue cards with preparation timer, follow-ups, fluency and shadowing drills, transcript feedback.
- Grammar (19 lessons), Vocabulary (56 entries, 10 exercise formats), Practice Center generator, Mock exams (full, skill, section, diagnostic, timed, custom), Mistake Notebook, Flashcards (SM-2), Tutor, Strategies, Resources, Settings (export/import/delete).

## AI, audio and speech
- **Tutor and evaluators are rule-based and retrieval-based**, not LLM-generated. They are labelled as estimates and refuse questions outside the knowledge base.
- **To add an LLM** (requires a server-side API key): add a backend route, store the key as a server environment variable, and call it from `tutorReply` with the retrieved KB entries as grounding. Never put API keys in client code.
- **Audio**: browser `speechSynthesis`. Accent fidelity depends on installed voices (Chrome/Edge include en-GB/en-US; en-AU/en-NZ vary). Missing accents fall back with a visible notice.
- **Speech recognition**: Chrome/Edge `SpeechRecognition` (may use the vendor's cloud service). Other browsers fall back to typed answers.
- **Pronunciation is not scored** — text transcripts cannot support it reliably.

## Documentation
REVERSE_ENGINEERING_REPORT.md · FEATURE_COMPARISON.md · EDUCATIONAL_RESEARCH.md · SOURCE_REGISTRY.md · ARCHITECTURE.md · IMPLEMENTATION_PLAN.md · CONTENT_VALIDATION.md · TESTING_REPORT.md

## Known limitations
- British Council and IDP sites could not be analysed (proxy error / CDN block). No book contents were accessible; only publisher descriptions were used.
- Content bank is an initial set (one full Reading test + one extra passage, one full Listening test).
- Band estimates are not official IELTS results.
- Data lives on one device; no accounts or sync.
