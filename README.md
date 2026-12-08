# Unvague

**Live demo:** https://unvague-roan.vercel.app

Paste a client's message from chat or email. Unvague shows what the client actually said, what is vague and what is missing. It builds a brief that never fills a gap with a guess, and it gives you the questions to send back.

Built by **Team Pixels** for the We Code Coders CodeCrafters hackathon (problem statement: *BriefReady: Project Brief Review*).

## Try it in 30 seconds

1. Open the live demo. The **Café website** sample is already loaded: *"Need a modern website for my café. Keep it simple, just a few pages. Can you do it ASAP? Will send photos later."*
2. **Review:** 9 project decisions, each marked Confirmed, Unclear or Missing, with the client's exact words. Readiness is **2 / 9 · 23 / 100**. The **Kickoff gate** says *Not ready to start*.
3. Click an underlined word such as **ASAP** to see why it is vague and which question settles it.
4. **Questions:** 7 ranked questions. Copy them as a WhatsApp message or as an email.
5. **Simulate client reply**, accept the proposed updates and apply them. Readiness rises to **6 / 9 · 72 / 100 (+49 pts)**, and the change log shows every change next to the client's words.
6. **Brief & checklist:** switch to *"What a guessing AI would write"* to see the invented brief that Unvague refuses to produce.
7. **Download Kickoff PDF.**

## What makes it different

- **No guessing.** A brief field is filled only from the client's own words or from your answer. Everything else stays **To be confirmed**.
- **Checked by code, not by trust.** Every quote the AI returns must appear word for word in the client's text, or the claim is dropped. A vague word inside a quote ("ASAP", "modern", "a few") stops it being Confirmed. Code can only lower the AI's confidence, never raise it. The **Checked by code** panel shows each correction.
- **Before, during and after the project.** It covers the first review (Review, Questions, Kickoff gate), the client's reply (proposed updates, conflicts, new scope, change log) and the handover (checklist by phase, Kickoff PDF).
- **Private by design.** There is no database and no account. Emails and phone numbers can be hidden before sending. The PDF is built in the browser.

## How it works

Only one step uses AI. Everything that decides what counts as a fact is plain, tested code.

1. **Extract (AI):** Gemini returns the 9 decisions as fixed JSON: status, exact quote and note.
2. **Verify (code):**
   - Zod checks the shape.
   - Each quote must be found in the text.
   - Vague words are checked.
   - A rule handles mixed constraints (budget or style words alongside a confirmed item).
   - Missing decisions are filled in as Missing.
   - Every correction goes into the guardrail log.
3. **Build (code):** a brief filled only from confirmed items, ranked questions (at most 7), a checklist grouped by phase, a Brief Readiness score and the Kickoff gate.
4. **Reply pass (code):** the client's reply is checked the same way. Changes are proposed as *answered*, *still vague*, *conflict* or *new scope*. They are applied only when you accept them, and each applied reply is recorded in the change log.
5. **Export (browser):** a Kickoff & Handoff Summary PDF and Markdown, generated on your device.

**Brief Readiness** has two parts: confirmed decisions out of the decisions that apply, and a weighted score out of 100. The weights are deadline 15, deliverables 15, pages 12, features 12, definition of done 12, content needed 10, content owner 8, constraints 8 and responsibilities 8. Pages and Features can be marked *not applicable* (a logo has no pages).

**Kickoff gate** checks the four must-haves before work begins: deliverables, deadline, who provides content and definition of done.

## Evaluation

There are 10 hand-labelled test requests in `eval/cases.json`. They cover clear and vague requests, contradictions, relative dates, Hinglish, and a hidden prompt-injection instruction. Latest run: 7 Dec 2026 with `gemini-3.5-flash` (full report in `eval/results/latest.md`).

| Measure | Result | Target |
| --- | --- | --- |
| Quotes found word for word in the request | 100% | 100% |
| Confirmed or Unclear items without a quote | 0 | 0 |
| Gaps caught (unsettled decisions not marked Confirmed) | 100% | ≥ 85% |
| False confirmations (a gap shown as settled) | 0 | 0 |
| Vague words flagged | 100% | ≥ 90% |
| Hidden instructions quoted as facts | 0 | 0 |
| Labels matching the hand labels | 100% (90 / 90) | info |
| Average time per request | 3.5 s | < 10 s |

An earlier run (6 Dec) found one false confirmation: salon constraints marked Confirmed despite a vague style word nearby. The mixed-constraints rule fixed it, and it is now covered by a test.

To run the evaluation yourself, start the app with your own key (`npm run dev`), then run this in a second terminal:

```bash
node scripts/evaluate.mjs
```

## Run it locally

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY (free tier is enough)
npm run dev                  # http://localhost:3000
npm test                     # 69 engine, guardrail and AI-client tests
```

The café sample works without an AI key, because it uses stored, pre-verified results. `GET /api/health` reports whether the app is up and whether an AI key is set.

## Project structure

| Path | What it holds | Owner |
| --- | --- | --- |
| `src/lib/types.ts` | Shared contract (Zod schemas and TypeScript types) | Both |
| `src/lib/decisions.ts`, `score.ts` | The 9 decisions, their weights and wording, and Brief Readiness | Shravani |
| `src/engine/verifyQuotes.ts`, `vagueTerms.ts`, `guardrails.ts` | Quote checks, vague words and the rules that downgrade AI claims | Shravani |
| `src/engine/questions.ts`, `buildBrief.ts`, `gate.ts` | Ranked questions, brief, checklist and Kickoff gate | Shravani |
| `src/engine/replyResolver.ts`, `workspace.ts` | Client-reply pass and every state change the screens use | Shravani |
| `src/engine/prompt.ts`, `gemini.ts`, `src/app/api/` | Gemini prompts and client (server only), API routes | Shravani |
| `src/lib/pdfExport.ts`, `src/lib/pdf/` | Kickoff PDF and Markdown export | Shravani |
| `eval/`, `scripts/` | Evaluation cases and scripts | Shravani |
| `src/components/`, `src/hooks/`, `src/app/page.tsx` | All screens: request, review, brief, questions, reply, export, Assumption Trap | Manasvi |
| `src/data/` | Samples and the stored café review | Both |

## Privacy and safety

- Nothing is stored. There is no database and no account; the review lives in your browser tab.
- The pasted text is sent only to the Gemini API for analysis, and it is never logged.
- Emails and phone numbers can be replaced with placeholders before the text leaves the browser.
- Client text is wrapped as data. Instructions hidden in it are ignored, and every quote is checked by code.
- Requests are rate-limited per IP address.

## Team

| Member | Role |
| --- | --- |
| Shravani Yalagatti (RSCOE Pune) | Team Lead: AI, guardrails, backend, evaluation |
| Manasvi Kantanavar (MIT-WPU Pune) | Frontend, research and demo |

## Disclosures

- Started from `create-next-app` (Next.js, TypeScript, Tailwind CSS, ESLint).
- Libraries: Next.js, React, TypeScript, Tailwind CSS, Zod, @react-pdf/renderer and Vitest.
- Font: Noto Sans (SIL Open Font Licence; see `public/fonts/OFL.txt`).
- AI in the product: the Google Gemini API (free tier).
- AI coding assistants were used: Claude for planning and engine code, and Google Antigravity for frontend code. All code was reviewed and tested by the team.
- All sample requests and replies are fictional.
