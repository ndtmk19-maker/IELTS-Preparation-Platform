# Content Validation

Automated checks in `src/tests/content.test.ts` run on every `pnpm test`. A failing check blocks the content.

| Check | Applies to |
|---|---|
| Evidence string occurs verbatim in passage/transcript | every reading & listening question |
| Completion answer occurs in source and respects word limit | completion types |
| Letter answers exist in option lists; MCQ answer index in range | choice/matching types |
| Layout placeholders `{{n}}` match the group's questions exactly | tables, notes, flowcharts |
| Mock reading = 40 questions numbered 1–40; listening = 4 parts, 40 questions | exams |
| All 14 reading types present; ≥4 accents in listening | coverage |
| Every explanation has Arabic text | all questions, grammar lessons, mistakes, exercises, strategies |
| MCQ answer appears exactly once in options; identify-segment occurs in sentence; ordering chunks equal answer words | grammar |
| No duplicate exercise prompts | grammar |
| Unique words, IPA present, ≥2 examples, collocations; 14 categories | vocabulary |
| Generated items: unique prompts, unique correct option | generator (5 seeds) |
| Chart data: series length = labels; values within axis; pies sum to 100; table row widths | Task 1 visuals |
| Model-answer percentages exist in chart data | Band ladder (line graph) |
| Strategy sources exist in the registry | strategies |

Runtime validation: the Practice Center reports how many generated items passed or were rejected (duplicate prompt, ambiguous options, missing key, missing bilingual explanation, too similar).

## Defects caught by validation during development
- Ordering exercise contained an extra word ("should").
- Three Arabic explanations contained no Arabic text.
- An identify item exposed the answer through capitalisation.
- Band 5 model answer length assumptions corrected and labelled.

Manual review: answer keys were written alongside the passage text; distractors and NOT GIVEN items were checked by hand against the passage.
