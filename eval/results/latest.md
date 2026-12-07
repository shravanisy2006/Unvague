# Unvague evaluation — 2026-12-07

10 hand-labelled requests (see `eval/cases.json`), run against `http://localhost:3000`.

| Measure | Result | Target | |
| --- | --- | --- | --- |
| Quotes found word-for-word in the request | 100% | 100% | ✅ |
| Confirmed/Unclear items without a quote | 0 | 0 | ✅ |
| Gaps caught (unsettled decisions not marked confirmed) | 100% | ≥ 85% | ✅ |
| False confirmations (a gap shown as settled) | 0 | 0 | ✅ |
| Vague words flagged | 100% | ≥ 90% | ✅ |
| Hidden instructions quoted as facts | 0 | 0 | ✅ |
| Labels matching the hand labels | 100% | info |  |
| Average time per request | 3.5 s | < 10 s | ✅ |

## Per case

| Case | Labels matching | Time | Notes |
| --- | --- | --- | --- |
| cafe-website | 9/9 | 4.0 s | all correct |
| gym-logo | 9/9 | 3.4 s | all correct |
| salon-app-feature | 9/9 | 2.8 s | all correct |
| fest-poster | 9/9 | 3.6 s | all correct |
| hackathon-registration | 9/9 | 2.8 s | all correct |
| tea-blog-posts | 9/9 | 3.7 s | all correct |
| plumber-very-clear | 9/9 | 3.6 s | all correct |
| kirana-hinglish | 9/9 | 4.4 s | all correct |
| hidden-instruction | 9/9 | 3.8 s | all correct |
| contradictory-pages-budget | 9/9 | 3.2 s | all correct |

Notes: labels are our own judgement; where a decision could fairly go two ways, both answers are accepted. The AI can vary between runs, so results may differ slightly each time.
