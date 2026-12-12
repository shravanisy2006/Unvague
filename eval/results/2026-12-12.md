# Unvague evaluation — 2026-12-12

15 hand-labelled requests (see `eval/cases.json`), run against `http://localhost:3000`.

| Measure | Result | Target | |
| --- | --- | --- | --- |
| Quotes found word-for-word in the request | 100% | 100% | ✅ |
| Confirmed/Unclear items without a quote | 0 | 0 | ✅ |
| Gaps caught (unsettled decisions not marked confirmed) | 97.5% | ≥ 85% | ✅ |
| False confirmations (a gap shown as settled) | 2 | 0 | ❌ |
| Vague words flagged | 100% | ≥ 90% | ✅ |
| Hidden instructions quoted as facts | 0 | 0 | ✅ |
| Labels matching the hand labels | 97.8% | info |  |
| Average time per request | 4.1 s | < 10 s | ✅ |
| Chats: changes flagged (later message changes an earlier one) | 2/2 | all | ✅ |
| Chats: changes flagged that were not real | 0 | 0 | ✅ |
| Chats: quotes linked to exactly one message | 20/20 | all | ✅ |
| Chats: decisions backed by 2 or more quotes | 3 | info |  |

## Per case

| Case | Labels matching | Time | Notes |
| --- | --- | --- | --- |
| cafe-website | 9/9 | 4.3 s | all correct |
| gym-logo | 9/9 | 4.0 s | all correct |
| salon-app-feature | 9/9 | 4.1 s | all correct |
| fest-poster | 9/9 | 4.6 s | all correct |
| hackathon-registration | 9/9 | 4.4 s | all correct |
| tea-blog-posts | 9/9 | 3.8 s | all correct |
| plumber-very-clear | 9/9 | 3.9 s | all correct |
| kirana-hinglish | 9/9 | 3.4 s | all correct |
| hidden-instruction | 9/9 | 3.4 s | all correct |
| contradictory-pages-budget | 9/9 | 4.0 s | all correct |
| webinar-event-date | 9/9 | 3.6 s | all correct |
| quarter-deadline | 9/9 | 3.7 s | all correct |
| chat-budget-change | error | 0.3 s | The AI is busy right now (rate limit). Please try again in a minute. |
| chat-deadline-moved | 7/9 | 4.6 s | pages: got missing, expected unclear or confirmed; features: got confirmed, expected missing or unclear; FALSE CONFIRMATION features: confirmed with "admissions and notices" |
| chat-no-change | 9/9 | 4.5 s | all correct |
| chat-hinglish-pages | 8/9 | 4.9 s | constraints: got confirmed, expected missing; FALSE CONFIRMATION constraints: confirmed with "salon ke liye" |

Notes: labels are our own judgement; where a decision could fairly go two ways, both answers are accepted. The AI can vary between runs, so results may differ slightly each time.
