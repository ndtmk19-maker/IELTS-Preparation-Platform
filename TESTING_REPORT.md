# Testing Report

## Automated (Vitest) — `pnpm test`
**52 tests, all passing.**
- Scoring: official anchors, monotonic tables, scaling, rounding (.25/.75), ielts.org worked example, Writing weighting, CEFR mapping.
- Answer checking: case/punctuation, word limits. SRS interval growth and lapses.
- Writing evaluator: rule detection, minimal fixes, if-clause comma false-positive regression, ladder ordering (Band 5-style < Band 7/9-style), Task 1 overview cap, short-answer handling.
- Speech analysis: pronunciation never scored from text; insufficient-speech handling.
- Tutor: official source labelling, refusal outside KB, Arabic queries, vocabulary lookup, quiz generation.
- Planner: 1/3/5/7/14/30-day plans; mock scheduling.
- Content validation (see CONTENT_VALIDATION.md).

## Static
- `tsc --noEmit`: 0 errors. `vite build`: success, per-page code splitting.

## Browser (live preview, scripted as a learner)
| Journey | Result |
|---|---|
| All 22 routes render | Pass (after fixes below) |
| Reading exam: answer, submit, confirm dialog | Pass: 4/13 scored correctly, band 4.0 (scaled), 3-word answer rejected by 2-word limit |
| Mistakes recorded + flashcards created | Pass: 9 mistakes, 9 cards |
| Writing Task 2 submission | Pass: 10 inline marks, criteria 5.5/6/6.5/4.5 |
| Tutor (English mistakes analysis, Arabic scoring question) | Pass, grounded replies with source labels |
| Mistake revision resolves item on correct answer | Pass |
| Grammar exercise feedback; Arabic rendered `dir=rtl` | Pass |
| Study plan 7 days | Pass: 21 tasks, intensive, mock scheduled |
| Flashcard review (SM-2) | Pass: interval 1 day after "Good" |
| Dashboard estimates | Pass: shows "no data" for unassessed skills |
| Console | No runtime errors after fixes |

## Defects found and fixed
1. **Infinite render loop** — store selectors returning new arrays broke `useSyncExternalStore`. Fixed with per-state snapshot caching.
2. **Crash in Tutor/Mock** — expression-bodied effects returned a Promise (`scrollIntoView` in newer Chromium). Fixed.
3. **Comma-splice false positive** after introductory if-clauses. Fixed + regression test.
4. Render-phase side effects in mock writing timer/report. Moved to effects.

## Not tested / limitations
- Real microphone speech recognition and TTS audio output cannot be exercised by synthetic automation; code paths were reviewed and typed fallbacks verified.
- Full 2 h 45 min mock not run in real time; timer auto-submit logic is shared with the verified section runner.
- No automated axe audit was run; accessibility measures are by construction (labels, landmarks, focus styles, keyboard navigation, reduced motion).
