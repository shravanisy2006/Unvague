# Unvague

Paste one client request from chat or email. Unvague shows what the client actually said, what is vague and what is missing, builds a brief that never fills a gap with a guess, and suggests questions to send back.

Built by **Team Pixels** for the We Code Coders CodeCrafters hackathon (problem statement: BriefReady — Project Brief Review).

## Run it locally

```bash
npm install
cp .env.example .env.local   # then add your Gemini API key
npm run dev
```

Open http://localhost:3000.

## Project structure

| Path | What it holds |
| --- | --- |
| `src/lib/types.ts` | Shared data shape (Zod schemas + TypeScript types) |
| `src/lib/decisions.ts` | The 9 decisions, score weights and question order |
| `src/lib/score.ts` | Brief Readiness score (X / 9 and /100) |
| `src/data/samples.ts` | Sample requests and the sample client reply |
| `src/data/sampleReview.ts` | Hand-written review of the café sample |
| `src/app/api/analyze/route.ts` | API route (AI call and checks go here) |
| `src/app/page.tsx` | Front page |

## Team

| Member | Role |
| --- | --- |
| Shravani Yalagatti | Team Lead — AI, Guardrails & Backend |
| Manasvi Kantanavar | Frontend, Research & Demo |

## Disclosures

- Started from `create-next-app` (Next.js, TypeScript, Tailwind CSS, ESLint).
- Libraries: Next.js, React, TypeScript, Tailwind CSS, Zod. More will be listed here as they are added.
- AI in the product: Google Gemini API.
- AI assistance (Claude) was used for planning and for writing starter code.
- All sample requests and replies are fictional.
