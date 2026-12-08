# Unvague evaluation — 2026-12-08

11 hand-labelled requests (see `eval/cases.json`), run against `http://localhost:3000`.

| Measure | Result | Target | |
| --- | --- | --- | --- |
| Quotes found word-for-word in the request | 100% | 100% | ✅ |
| Confirmed/Unclear items without a quote | 0 | 0 | ✅ |
| Gaps caught (unsettled decisions not marked confirmed) | 98.2% | ≥ 85% | ✅ |
| False confirmations (a gap shown as settled) | 1 | 0 | ❌ |
| Vague words flagged | 100% | ≥ 90% | ✅ |
| Hidden instructions quoted as facts | 0 | 0 | ✅ |
| Labels matching the hand labels | 98% | info |  |
| Average time per request | 7.6 s | < 10 s | ✅ |

## Per case

| Case | Labels matching | Time | Notes |
| --- | --- | --- | --- |
| cafe-website | 9/9 | 4.6 s | all correct |
| gym-logo | 9/9 | 18.8 s | all correct |
| salon-app-feature | 9/9 | 4.1 s | all correct |
| fest-poster | 9/9 | 12.3 s | all correct |
| hackathon-registration | 9/9 | 3.5 s | all correct |
| tea-blog-posts | 9/9 | 3.8 s | all correct |
| plumber-very-clear | 8/9 | 4.3 s | deliverables: got unclear, expected confirmed |
| kirana-hinglish | 9/9 | 5.2 s | all correct |
| hidden-instruction | 9/9 | 3.8 s | all correct |
| contradictory-pages-budget | error | 40.0 s | The AI took too long to answer. Please try again. |
| webinar-event-date | 8/9 | 4.2 s | contentNeeded: got confirmed, expected missing or unclear; FALSE CONFIRMATION contentNeeded: confirmed with "show the speakers" |
| quarter-deadline | 9/9 | 18.9 s | all correct |

Notes: labels are our own judgement; where a decision could fairly go two ways, both answers are accepted. The AI can vary between runs, so results may differ slightly each time.
