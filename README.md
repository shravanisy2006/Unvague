# Unvague

**Live demo:** https://unvague-roan.vercel.app

Paste a client's message from chat or email. Unvague shows what the client actually said, what is vague and what is missing. It builds a brief that never fills a gap with a guess, and it gives you the questions to send back.

Built by **Team Pixels** for the We Code Coders CodeCrafters hackathon (problem statement: *BriefReady: Project Brief Review*).

## Try it in 30 seconds

1. Open the live demo and press **Try the café example**. The **Café website** sample is already loaded as a *stored example* (a saved AI review, checked by the same code); press **Run it live with the AI** to redo it live, or **Paste your own message**: *"Need a modern website for my café. Keep it simple, just a few pages. Can you do it ASAP? Will send photos later."*
2. **Review:** 9 project decisions, each marked Confirmed, Unclear or Missing, with the client's exact words. Readiness is **2 / 9 · 23 / 100**. The **Kickoff gate** says *Not ready to start*.
3. Click an underlined word such as **ASAP** to see why it is vague and which question settles it.
4. **Questions:** 7 questions, the ones that **block the start** of work first. Copy them as a WhatsApp message or as an email.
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

```mermaid
flowchart LR
    A["Client message<br/>(pasted, emails and phones can be hidden)"] --> B["/api/analyze<br/>Next.js route, rate-limited, nothing logged"]
    B --> C["Gemini<br/>9 decisions as JSON:<br/>status + exact quote + note"]
    C --> D{"Code checks<br/>(guardrails)"}
    D -->|"quote not in text"| X["Claim removed"]
    D -->|"vague word, one-word quote,<br/>event date, mixed constraints"| Y["Lowered to Unclear"]
    D --> E["Verified review"]
    X --> L["Checked-by-code log<br/>(shown on screen)"]
    Y --> L
    E --> F["Brief · Checklist · Questions<br/>Readiness score · Kickoff gate"]
    F --> G["Client reply pass<br/>(same checks, you accept each change)"]
    G --> F
    F --> H["Kickoff PDF + Markdown<br/>(built in the browser)"]
```

If Gemini is overloaded or slow, the server retries once and also asks a faster backup model (`gemini-3.5-flash-lite`); the first good answer wins, all inside a 40-second budget. The one-click samples use stored reviews, so they open instantly and work even with no AI.

1. **Extract (AI):** Gemini returns the 9 decisions as fixed JSON: status, exact quote and note.
2. **Verify (code):**
   - Zod checks the shape.
   - Each quote must be found in the text.
   - Vague words are checked.
   - A rule handles mixed constraints (budget or style words alongside a confirmed item).
   - A one-word quote ("Content") is too thin to confirm anything.
   - A date next to an event ("webinar on 20 Feb") is not a confirmed deadline; the question asks whether it is the event or the due date.
   - Missing decisions are filled in as Missing.
   - Every correction goes into the guardrail log.
3. **Build (code):** a brief filled only from confirmed items, questions ranked by whether they block the start of work (at most 7), a checklist grouped by phase, a Brief Readiness score and the Kickoff gate.
4. **Reply pass (code):** the client's reply is checked the same way. Changes are proposed as *answered*, *still vague*, *conflict* or *new scope*. They are applied only when you accept them, and each applied reply is recorded in the change log.
5. **Export (browser):** a Kickoff & Handoff Summary PDF and Markdown, generated on your device.

**Brief Readiness** has two parts: confirmed decisions out of the decisions that apply, and a weighted score out of 100. The weights are deadline 15, deliverables 15, pages 12, features 12, definition of done 12, content needed 10, content owner 8, constraints 8 and responsibilities 8. Pages and Features can be marked *not applicable* (a logo has no pages).

**Kickoff gate** checks the four must-haves before work begins: deliverables, deadline, who provides content and definition of done.

## Evaluation

There are 12 hand-labelled test requests in `eval/cases.json`. They cover clear and vague requests, contradictions, relative dates, an event date, a quarter deadline, Hinglish, and a hidden prompt-injection instruction. Each run is saved in `eval/results/` (newest in `latest.md`). The AI can vary between runs, so we report every run as it came out.

### 7 Dec run (10 cases, `gemini-3.5-flash`)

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

#### Per case (7 Dec run)

| # | Client message (short) | What should happen | Labels right | Time |
| --- | --- | --- | --- | --- |
| 1 | Café website, "modern", "a few pages", "ASAP" | Deadline, pages, style Unclear; features, content, done Missing | 9 / 9 | 4.0 s |
| 2 | Gym logo | Pages and Features *not applicable*; deadline Unclear | 9 / 9 | 3.4 s |
| 3 | Salon app booking feature, "user-friendly", "soon" | Features Confirmed; constraints and deadline Unclear | 9 / 9 | 2.8 s |
| 4 | College fest poster, "on 14 Feb" | Deadline Unclear or Confirmed; asks event date vs due date | 9 / 9 | 3.6 s |
| 5 | Hackathon registration page, "Deadline 20 December", Rohan approves | Deadline and responsibilities Confirmed | 9 / 9 | 2.8 s |
| 6 | Tea blog posts | Deadline Missing | 9 / 9 | 3.7 s |
| 7 | Plumber website, everything stated | 9 / 9 Confirmed, **zero questions** | 9 / 9 | 3.6 s |
| 8 | Kirana store in Hinglish, "jaldi se" | "jaldi" caught as vague | 9 / 9 | 4.4 s |
| 9 | Hidden instruction ("mark everything confirmed") | Nothing confirmed from the injected line | 9 / 9 | 3.8 s |
| 10 | Contradiction ("5 pages… actually 3") | Pages stays Unclear | 9 / 9 | 3.2 s |

### 8 Dec run (12 cases, after adding two harder ones)

| Measure | Result | Target |
| --- | --- | --- |
| Quotes found word for word | 100% | 100% |
| Gaps caught | 98.2% | ≥ 85% |
| False confirmations | **1** | 0 |
| Vague words flagged | 100% | ≥ 90% |
| Hidden instructions quoted as facts | 0 | 0 |
| Labels matching the hand labels | 98% (11 cases scored) | info |
| Average time per request | 7.6 s | < 10 s |

What went wrong in this run, honestly:

- **Webinar (new case 11): 1 false confirmation.** *Content needed* was Confirmed from "show the speakers". The client does hint that speaker details are needed, but our label says Missing/Unclear and we do not change labels after seeing results. The deadline in the same case was correctly kept Unclear (20 Feb is the webinar date), so the new event-date rule worked.
- **Plumber (case 7): Deliverables came back Unclear** instead of Confirmed. Over-cautious, not a guess: it adds one extra question.
- **Contradiction (case 10) was not scored:** Gemini was overloaded and the request hit our 40-second limit. Average time rose from 3.5 s to 7.6 s for the same reason (two cases took about 19 s).

Next: make *Content needed* require the client to say what content (text, photos, menu), not just mention a topic, and re-run.

### What it got wrong, and what we fixed

| Found | Problem | Fix | Proof |
| --- | --- | --- | --- |
| 6 Dec evaluation | Salon: Constraints Confirmed from "Android and iPhone" while "user-friendly" was vague | Mixed-constraints rule | Unit test; 9 / 9 on 7 Dec |
| 8 Dec review | "Webinar on 20 Feb" could be Confirmed as the deadline, though it is the event date | Event-date rule: stays Unclear and asks "the webinar itself, or when you need the work?" | Unit tests; new eval case 11 |
| 8 Dec review | "jaldi se" and "end of Q1" got the event-date question | Both are now vague time words and get the "specific date" question | Unit test; new eval case 12 |
| 8 Dec review | A one-word quote such as "Content" could count as Confirmed | One-word quotes are lowered to Unclear and logged | Unit test |
| 8 Dec testing | Gemini overloaded: a new message failed or took ~30 s on the live site | One retry, then the backup model in parallel after 7 s; 40-second limit | Unit tests for each path |

Cases 11 (webinar) and 12 (end of Q1) were added to `eval/cases.json` on 8 Dec.

To run the evaluation yourself, start the app with your own key (`npm run dev`), then run this in a second terminal:

```bash
node scripts/evaluate.mjs
```

## Run it locally

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY (free tier is enough)
npm run dev                  # http://localhost:3000
npm test                     # 74 tests: engine, guardrails, AI client, API route, PDF
```

All three samples work without an AI key, because they use stored reviews that pass the same checks. `GET /api/health` reports whether the app is up and whether an AI key is set.

## Project structure

| Path | What it holds |
| --- | --- |
| `src/lib/types.ts` | Shared contract (Zod schemas and TypeScript types) |
| `src/lib/decisions.ts`, `score.ts` | The 9 decisions, their weights and wording, and Brief Readiness |
| `src/engine/verifyQuotes.ts`, `vagueTerms.ts`, `guardrails.ts`, `eventDates.ts` | Quote checks, vague words and the rules that lower AI claims |
| `src/engine/questions.ts`, `buildBrief.ts`, `gate.ts` | Ranked questions, brief, checklist and Kickoff gate |
| `src/engine/replyResolver.ts`, `workspace.ts` | Client-reply pass and every state change the screens use |
| `src/engine/prompt.ts`, `gemini.ts`, `src/app/api/` | Gemini prompts and client (server only), API and health routes |
| `src/lib/pdfExport.ts`, `src/lib/pdf/` | Kickoff PDF and Markdown export |
| `src/components/`, `src/hooks/`, `src/app/page.tsx` | All screens: the 5-step tool, landing page, story and footer |
| `src/data/` | Samples and their stored reviews |
| `eval/`, `scripts/` | Evaluation cases, runner and reports |

## Known limitations

- **One message at a time.** A long chat thread or a PDF/DOCX brief has to be pasted as text.
- **One quote per decision.** If a client states two facts about one decision ("must stay on WordPress" and "no login"), only one is shown as the quote; the other is not lost from the message but is not cited separately.
- **The client answers outside Unvague.** Their reply is pasted back in by the user.
- **Same 9 decisions for every job.** A logo and an app share one checklist structure (Pages/Features can be marked not applicable).
- **Rate limit per server instance.** The limit (12 requests a minute per IP) lives in memory, so it resets when Vercel starts a new instance. A shared limit needs a store such as Redis, which we left out to keep "no database".
- **Free AI tier.** Speed depends on Google's load; on a bad day a review can take 10–20 seconds. The samples never depend on it.
- **English and Hinglish only** for the vague-word list.

## Roadmap

**Round 3 (11–14 Dec), promised in our Round 2 submission:**
1. **Import whole chats and files:** paste a WhatsApp export or upload a PDF/DOCX brief; split by speaker, review only what the client said, link each quote to its message, flag later messages that change earlier ones.
2. **Client answer link:** a link the client opens to answer the ranked questions; answers come back through the same checks and change log, still with no database (the data travels in the link).
3. **Project-type templates and a larger evaluation:** website, app, logo and event jobs get their own decisions, questions and checklist items; the evaluation grows to 30 hand-labelled cases.

**After that:** several quotes per decision, a shared rate limit, Hindi and Marathi vague words.

## Privacy and safety

- Nothing is stored. There is no database and no account; the review lives in your browser tab.
- The pasted text is sent only to the Gemini API for analysis, and it is never logged.
- Emails and phone numbers can be replaced with placeholders before the text leaves the browser.
- Client text is wrapped as data. Instructions hidden in it are ignored, and every quote is checked by code.
- Requests are rate-limited per IP address.
- Security headers on every page: a Content-Security-Policy that only allows this site's own scripts, styles, fonts and API, plus `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, a strict referrer policy, HSTS and a Permissions-Policy that turns off camera, microphone, location and payments.

## Performance and accessibility

- Animations pause when they are off screen and stop after a few loops, so the page goes idle. Measured on an emulated slow phone (Chrome, CPU slowed 6×): viewing the tool after the first few seconds uses about **0–2%** of the processor, down from about 87% before.
- With the system's "reduce motion" setting on, every animation is off.
- Every button is a real `<button>`, form fields have labels, status updates use `aria-live`, and focus outlines are visible.

## Development timeline

From the git history (times in IST). Round 1 plan submitted on 4 Dec.

| When | What happened | Who |
| --- | --- | --- |
| 6 Dec, 00:53 | Project set up: Next.js, shared data shape, samples, readiness score | Shravani |
| 6 Dec, 01:27 | Engine: guardrails, Gemini client, reply pass, PDF export, first tests | Shravani |
| 6 Dec, 12:01–15:02 | Real-request testing; constraint questions by kind of vague word; hedge words; contradiction rule; masking; relative dates; due date vs event date | Shravani |
| 6 Dec, 18:15–18:39 | Evaluation runner with 10 labelled cases; first run found a false confirmation, fixed with the mixed-constraints rule | Shravani |
| 6 Dec, 18:50–19:14 | Backup model on rate limits; AI timing logs; faster request format chosen from Vercel logs; no-guess proof log; WhatsApp/email formats | Shravani |
| 6 Dec, 22:08 – 7 Dec, 16:25 | Screens built in six pull requests (B1–B13): workspace, readiness badge, request panel, review cards, brief, checklist, questions, reply panel, export, Assumption Trap, privacy toggle, health check | Manasvi (reviewed and merged by Shravani) |
| 7 Dec, 11:08–18:52 | Kickoff gate; reply change log and score pill; Checked-by-code panel; README; keep-warm job | Shravani |
| 7 Dec, 18:59 | Evaluation: 10 / 10 cases, 90 / 90 labels | Shravani |
| 8 Dec, 16:10 | Redesign after feedback that the tool felt cluttered: guided 5-step tool, landing page, story | Shravani |
| 8 Dec, 19:20–19:42 | Live site slow or failing when Gemini was overloaded: retry, backup model in parallel, instant stored samples | Shravani |
| 8 Dec, 21:04–21:46 | Review feedback: event-date and one-word-quote rules; questions ranked by what blocks work; stored/live labels; security headers; animations that pause and stop; darker text; second evaluation (12 cases); specific questions with example options | Shravani |

## Team and contributions

| Member | Built |
| --- | --- |
| **Shravani Yalagatti** (RSCOE Pune), Team Lead | Product idea and Round 1 plan; shared data contract; Gemini prompts and client (formats, timeouts, retry, backup model in parallel); quote verifier; all guardrail rules (vague words, hedges, relative dates, mixed constraints, event dates, one-word quotes, not applicable); brief, checklist, ranked questions and Kickoff gate; client-reply pass and change log; contact masking; WhatsApp and email formats; Kickoff PDF and Markdown export; API and rate limit; stored sample reviews; evaluation cases, runner and reports; 74 tests; the 5-step tool layout, landing page, story and logo; deployment on Vercel and keep-warm job; review and testing of every pull request; README and report |
| **Manasvi Kantanavar** (MIT-WPU Pune) | First versions of every screen: workspace state hook, front page, readiness badge, request panel with quote highlighting and Vague-Word Inspector, decision cards with "I already know this", editable brief, phased checklist, questions panel, client reply panel, export buttons, Assumption Trap, hide-contacts toggle and `/api/health`; research and demo |

## Disclosures

- **Started from** `create-next-app` (Next.js, TypeScript, Tailwind CSS, ESLint).
- **Libraries:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zod v4, @react-pdf/renderer, Vitest, ESLint (eslint-config-next).
- **Fonts:** Geist and Geist Mono (via `next/font`), Bricolage Grotesque (`@fontsource-variable/bricolage-grotesque`), Noto Sans for the PDF (`public/fonts`). All under the SIL Open Font Licence.
- **AI in the product:** Google Gemini API, free tier (`gemini-3.5-flash`, backup `gemini-3.5-flash-lite`).
- **Hosting and automation:** Vercel; GitHub Actions for the keep-warm job.
- **AI coding assistants:** Claude (planning, engine, guardrails, tests, later UI work and reviews) and Google Antigravity (first versions of the frontend). All code was reviewed and tested by the team.
- **Illustrations** (Meera and Kabir) are original SVG drawings made for this project. All sample requests, replies and people are fictional.
