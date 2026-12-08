# Source Registry

The machine-readable registry lives in `src/data/sources.ts` and is displayed in **Resources → Source registry**. Access was checked with HTTP requests and, for websites, REA passive inspection. Publisher descriptions for Cambridge titles were read from the bookshop's public product JSON.

| Source | URL | Access status | Verified findings | Principles | Implemented features |
|---|---|---|---|---|---|
| IELTS Academic format | ielts.org/take-a-test/test-types/ielts-academic-test | Accessed, text read | Timings of all papers | Exam timing | Mock timers, KB |
| IELTS scoring in detail | ielts.org/take-a-test/your-results/ielts-scoring-in-detail | Accessed, text read | Rounding rule; L/R anchors; criteria; Task 2 weight | Estimates only | Scoring engine, evaluators |
| IELTS Academic samples | ielts.org/…/academic-test | Accessed + REA | Downloadable samples | Use official samples too | Resources |
| British Council Prepare | takeielts.britishcouncil.org/take-ielts/prepare | **HTTP 520 – not analysed** | — | — | Link only |
| IDP Prepare | ielts.idp.com/prepare | **CDN block – not analysed** | — | — | Link only |
| Cambridge English preparation | cambridgeenglish.org/…/preparation/ | Accessed + REA | Skill-organised resources | — | Resources |
| Official Cambridge Guide to IELTS | cambridgebookshop.co.uk/… | Publisher description | Band 4+; every question type; 8 tests, first guided | Explicit teaching, guided first test | Learning Center, Learn mode |
| IELTS Trainer 2 Academic | cambridgebookshop.co.uk/products/ielts-trainer-2-academic | Publisher description | 6 tests; guided → independent; explained key | Progression, explanations | Modes, explanations |
| IELTS Vocabulary up to 6.0 / 6.5+ | cambridgebookshop.co.uk/… | Publisher description | Contextual presentation; progress checks; typical errors | Context, checks | Vocab center, SRS |
| IELTS Grammar 6.5+ | cambridgebookshop.co.uk/… | Publisher description | Entry test; IELTS-task grammar | Diagnose first | Diagnostic, grammar lessons |
| Cambridge IELTS 16–21, Complete IELTS | shop.cambridge.org/english/exam/ielts | Catalogue (client-rendered) – contents not accessed | — | — | Resources |
| DELTA IELTS Advantage (Writing, Reading, Speaking & Listening) | deltapublishing.co.uk | Publisher pages; taglines only | "Step-by-step guide" | Procedural method | Strategy steps |
| Collins English for Exams series | collins.co.uk | Catalogue only – not analysed | — | — | Resources |
| Barron's IELTS Premium/Superpack | barronseduc.com | Home only – not analysed | — | — | Resources |
| IELTS Online Tests, Mini IELTS, IELTS Exam, IELTS Liz, IELTS Simon, IELTS Advantage, E2 | see REVERSE_ENGINEERING_REPORT.md | REA passive inspection | See report | See report | See FEATURE_COMPARISON.md |
