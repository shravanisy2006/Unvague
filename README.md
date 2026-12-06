# Unvague

Paste one client request from chat or email. Unvague shows what the client actually said, what is vague and what is missing, builds a brief that never fills a gap with a guess, and suggests questions to send back.

Built by **Team Pixels** for the We Code Coders CodeCrafters hackathon (problem statement: BriefReady — Project Brief Review).

## Run it locally

```bash
npm install
cp .env.example .env.local   # then add GEMINI_API_KEY and GEMINI_MODEL
npm run dev                  # http://localhost:3000
npm test                     # engine and guardrail tests
```

The café sample works even without an AI key (it uses stored, pre-verified results).

## How it works

Only one step uses AI. Everything that decides what counts as a fact is plain, tested code.

1. **Extract (AI):** Gemini returns the 9 decisions as fixed JSON: status, exact quote, note.
2. **Verify (code):** shape check (Zod) → quote must be found in the text → vague-word rule → missing decisions filled in.
3. **Build (code):** brief filled only from confirmed items (everything else is "To be confirmed"), ranked questions, Brief Readiness score.
4. **Reply pass (code):** the client's reply is checked the same way; changes are proposed (answered / still vague / conflict / new scope) and only applied when the user accepts them.
5. **Export (browser):** Kickoff & Handoff Summary PDF and Markdown, generated on the user's device.

## Project structure

| Path | What it holds | Owner |
| --- | --- | --- |
| `src/lib/types.ts` | Shared contract (Zod schemas + TypeScript types) | Both |
| `src/lib/decisions.ts` | The 9 decisions: weights, question order, phase, wording | Shravani |
| `src/lib/score.ts` | Brief Readiness (confirmed / decisions that apply, and /100) | Shravani |
| `src/engine/verifyQuotes.ts` | Finds quotes in the original text | Shravani |
| `src/engine/vagueTerms.ts` | Vague-word list and matching | Shravani |
| `src/engine/guardrails.ts` | Turns AI suggestions into trusted decision items | Shravani |
| `src/engine/questions.ts`, `buildBrief.ts` | Ranked questions, brief, checklist | Shravani |
| `src/engine/replyResolver.ts` | Client-reply pass | Shravani |
| `src/engine/workspace.ts` | All state changes used by the screens | Shravani |
| `src/engine/prompt.ts`, `gemini.ts` | Gemini prompts and API client (server only) | Shravani |
| `src/lib/pdfExport.ts`, `src/lib/pdf/` | Kickoff PDF and Markdown export | Shravani |
| `src/app/api/analyze/route.ts` | API route | Shravani |
| `src/data/` | Samples and the café sample review | Both |
| `src/components/`, `src/app/page.tsx` | Screens | Manasvi |

## Privacy

- Nothing is stored: no database, no accounts. The review lives in the browser.
- The pasted text is sent only to the Gemini API for analysis and is never logged.
- The PDF is generated in the browser.
- Text from clients is treated as data; instructions hidden in it are ignored, and every quote is checked by code.

## Team

| Member | Role |
| --- | --- |
| Shravani Yalagatti | Team Lead — AI, Guardrails & Backend |
| Manasvi Kantanavar | Frontend, Research & Demo |

## Disclosures

- Started from `create-next-app` (Next.js, TypeScript, Tailwind CSS, ESLint).
- Libraries: Next.js, React, TypeScript, Tailwind CSS, Zod, @react-pdf/renderer, Vitest.
- Font: Noto Sans (SIL Open Font Licence, see `public/fonts/OFL.txt`).
- AI in the product: Google Gemini API.
- AI assistance (Claude) was used for planning and for writing code.
- All sample requests and replies are fictional.
