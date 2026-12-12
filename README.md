# Unvague

**Live demo:** https://unvague-roan.vercel.app

Paste a client's message or a whole WhatsApp chat. Unvague shows what the client actually said, what is vague and what is missing. It builds a brief that never fills a gap with a guess, and it gives you the questions to send back.

Built by **Team Pixels** for the We Code Coders CodeCrafters hackathon (problem statement: *BriefReady: Project Brief Review*).

## Try it in 30 seconds

The site has two clearly separate places:
- **The example** (front page, yellow **EXAMPLE** bar): sample client messages with a stored AI review. The text can't be edited and nothing is saved.
- **Your workspace** ([/app](https://unvague-roan.vercel.app/app), black **YOUR WORKSPACE** bar): starts empty, no samples, for your own client's message or WhatsApp chat. Your review is saved only in your browser.

1. Open the live demo and scroll to **See it work on an example**. The **Café website** sample is already loaded as a *stored example* (a saved AI review, checked by the same code); press **Run it live with the AI** to redo it live, or open **your workspace** and paste your own message, for example: *"Need a modern website for my café. Keep it simple, just a few pages. Can you do it ASAP? Will send photos later."*
2. **Review:** 9 project decisions, each marked Confirmed, Unclear or Missing, with the client's exact words. Readiness is **2 / 9 · 23 / 100**. The **Kickoff gate** says *Not ready to start*.
3. Click an underlined word such as **ASAP** to see why it is vague and which question settles it.
4. **Questions:** 7 questions, the ones that **block the start** of work first. Copy them as a WhatsApp message or as an email.
5. **Simulate client reply**, accept the proposed updates and apply them. Readiness rises to **6 / 9 · 72 / 100 (+49 pts)**, and the change log shows every change next to the client's words.
6. **Brief & checklist:** switch to *"What a guessing AI would write"* to see the invented brief that Unvague refuses to produce.
7. **Download Kickoff PDF.**

**New in Round 3 (try these too):** the quickest way is the **▶ See the example** button at the top (or open the site with `#demo` at the end of the link), which opens the chat review with its two changes straight away.
- **WhatsApp chat:** pick the **WhatsApp chat** sample on Step 1 and press *See the review*. Two **changes** are flagged at once: the budget went from "Budget is 20k" to "Can we do 15k instead", and the order page was put in doubt. Each quote shows the message and time it came from.
- **Business type:** the café is detected as a *Café / restaurant* job, so the questions include the café's must-have sections (Menu, Location and opening hours…) and café questions (who sends the menu with prices?).
- **Client answer link:** on Step 3 press **Create client link**, open it, tap a few answers and press **Copy my answers**. Paste the text into Step 4: it is checked like any reply.

## What makes it different

- **No guessing.** A brief field is filled only from the client's own words or from your answer. Everything else stays **To be confirmed**.
- **Checked by code, not by trust.** Every quote the AI returns must appear word for word in the client's text, or the claim is dropped. A vague word inside a quote ("ASAP", "modern", "a few") stops it being Confirmed. Code can only lower the AI's confidence, never raise it. The **Checked by code** panel shows each correction.
- **Before, during and after the project.** It covers the first review (Review, Questions, Kickoff gate), the client's reply (proposed updates, conflicts, new scope, change log) and the handover (checklist by phase, Kickoff PDF).
- **Private by design.** There is no database and no account. Emails and phone numbers can be hidden before sending. The PDF is built in the browser.

## Round 3: the three improvements (11–14 Dec)

### 1. Import whole chats, several quotes per decision, change flags
- Paste a **WhatsApp chat export** (`.txt`) or a chat copied as `Name: message` lines. Unvague notices it is a chat, guesses the client (whoever wrote most; you can change it) and reviews **only the client's messages**. Emails and phone numbers are hidden **per message**, before anything is sent.
- **Supported formats** (day first, as on Indian phones): Android 24-hour `12/01/26, 22:15 - Name: text`, Android 12-hour `12/01/2026, 10:15 pm - Name: text`, iPhone `[12/01/26, 10:15:32 PM] Name: text`, and plain `Name: text` with no dates. Multi-line messages are joined; system lines, `<Media omitted>` and deleted messages are skipped and counted.
- **Several quotes per decision** (up to 3). Every quote must still be found word for word, and each one links to **the message and the date** it came from.
- **Change flags:** when a later message changes an earlier one ("Budget is 20k" → "Can we do 15k instead?"), the decision becomes a **Conflict** showing both quotes, and the question asks which one stands. The AI only proposes the earlier phrase; **code accepts it only if both phrases are in the chat and the earlier one really comes first**. The flag shows as resolved once you or the client settle it.

### 2. Client answer link (nothing stored on a server)
- **Create client link** packs the top 5 questions (blockers first, then business questions), with tap-able options, into the part of the link after `#`, compressed. Browsers never send that part to a server.
- The client opens `/answer`, picks options or types short answers (max 200 characters each), and presses **Copy my answers**. They send the text back on WhatsApp or email.
- You paste it into Step 4. It goes through **the same reply checks** as any reply, so a point is Confirmed only in the client's own words; unanswered questions stay **To be confirmed**.
- **Not tamper-proof:** there is no server signature, so the link carries questions only, never results. An edited or broken link shows a plain error.

### 3. Business-type templates and a 30-case evaluation
- Five business types: **promotion / limited-time campaign, café / restaurant, school / college / coaching, shopping / e-commerce, service business** (plus *Other*). The type is detected from the client's words by code, shown with the words it was based on, and can be changed.
- Each type has **must-have sections** (e-commerce: Home, Product listing, Product page, Cart, Checkout and payment, Returns and refund policy, Shipping and delivery info, Contact, Privacy policy). Each is marked *mentioned* (with the client's words) or *not mentioned*, and you can mark it *included* or *not needed*.
- Up to 3 **business questions** are added (for example e-commerce: payment, delivery area, number of products; school: online admissions, who posts notices; campaign: start and end dates), and any the client already answered are skipped.
- This part is **plain code, no AI**, so it is instant, works when the AI is down, and its evaluation is exact and repeatable (`npm run eval:templates`: 30 hand-labelled cases, 6 per type, written by Manasvi without seeing the code's output).

### Plan changes since the Round 2 form, and why
- **PDF and Word briefs are not imported this round.** Chat import, message links and change flags were the harder, more valuable part; we focused on doing those well. PDF/DOCX import is the first item on the roadmap. Text from a PDF can still be pasted.
- **Templates are by business type, not project type.** While planning Round 3 we saw that the real difference is the client's business (a school site needs admissions and notices; a shop needs cart, checkout and a returns policy), so templates check must-have sections per business. Logos and app features keep the general 9 decisions (sections are skipped when a job has no pages).
- **Answers come back by copy and paste, not automatically.** Sending them straight back would need a server to store them, which would break "nothing stored". Pasting keeps one path for every reply, with the same checks.
- **Change flags reuse the existing Conflict status**, so the cards, questions, brief, score and Kickoff gate already handle them correctly.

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
   - *Content needed* is only Confirmed if actual content is named (text, photos, menu, prices, a brand name…). Added after the 8 Dec false confirmation.
   - *Constraints* is only Confirmed if the quote states a real limit (budget, platform, a *must* / *only* / *no* rule, language, colour); otherwise Missing. Added after the 12 Dec false confirmation.
   - Extra quotes from a chat must each be found, or they are dropped; a change between two messages is accepted only if both phrases are found and in the right order.
   - Missing decisions are filled in as Missing.
   - Every correction goes into the guardrail log.
3. **Build (code):** a brief filled only from confirmed items, questions ranked by whether they block the start of work (at most 7), a checklist grouped by phase, a Brief Readiness score and the Kickoff gate. Then the business type, its must-have sections and up to 3 business questions (no AI).
4. **Reply pass (code):** the client's reply is checked the same way. Changes are proposed as *answered*, *still vague*, *conflict* or *new scope*. They are applied only when you accept them, and each applied reply is recorded in the change log.
5. **Export (browser):** a Kickoff & Handoff Summary PDF and Markdown, generated on your device.

**Brief Readiness** has two parts: confirmed decisions out of the decisions that apply, and a weighted score out of 100. The weights are deadline 15, deliverables 15, pages 12, features 12, definition of done 12, content needed 10, content owner 8, constraints 8 and responsibilities 8. Pages and Features can be marked *not applicable* (a logo has no pages).

**Kickoff gate** checks the four must-haves before work begins: deliverables, deadline, who provides content and definition of done.

## Evaluation

There are 16 hand-labelled test requests in `eval/cases.json`: the 12 from Round 2 plus 4 WhatsApp chats added on 12 Dec (budget change, deadline moved, no change at all, Hinglish pages change), labelled before any run. The 30 business-template cases are in `eval/templates/cases.json`. They cover clear and vague requests, contradictions, relative dates, an event date, a quarter deadline, Hinglish, and a hidden prompt-injection instruction. Each run is saved in `eval/results/` (newest in `latest.md`). The AI can vary between runs, so we report every run as it came out.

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

### 12 Dec run (Round 3 build, 16 cases including 4 chats)

Run locally against `gemini-3.5-flash` on 12 Dec. 15 of 16 cases were scored; `chat-budget-change` hit the free-tier rate limit and is re-run separately.

| Measure | Result | Target |
| --- | --- | --- |
| Quotes found word for word | 100% | 100% |
| Confirmed/Unclear items without a quote | 0 | 0 |
| Gaps caught | 97.5% | ≥ 85% |
| False confirmations | **2** (both in new chat cases, see below) | 0 |
| Vague words flagged | 100% | ≥ 90% |
| Hidden instructions quoted as facts | 0 | 0 |
| Labels matching the hand labels | 97.8% | info |
| Average time per request | 4.1 s | < 10 s |
| **Chats:** changes flagged | 2 / 2 | all |
| **Chats:** changes flagged that were not real | 0 | 0 |
| **Chats:** quotes linked to exactly one message | 20 / 20 | all |
| **Chats:** decisions backed by 2 or more quotes | 3 | info |

**Old build vs new build on the same 10 requests** (the 10 cases of the 7 Dec run):

| Case | 7 Dec (Round 2 build) | 12 Dec (Round 3 build) |
| --- | --- | --- |
| café website | 9 / 9 · 4.0 s | 9 / 9 · 4.3 s |
| gym logo | 9 / 9 · 3.4 s | 9 / 9 · 4.0 s |
| salon app feature | 9 / 9 · 2.8 s | 9 / 9 · 4.1 s |
| college fest poster | 9 / 9 · 3.6 s | 9 / 9 · 4.6 s |
| hackathon registration | 9 / 9 · 2.8 s | 9 / 9 · 4.4 s |
| tea blog posts | 9 / 9 · 3.7 s | 9 / 9 · 3.8 s |
| plumber (very clear) | 9 / 9 · 3.6 s | 9 / 9 · 3.9 s |
| kirana (Hinglish) | 9 / 9 · 4.4 s | 9 / 9 · 3.4 s |
| hidden instruction | 9 / 9 · 3.8 s | 9 / 9 · 3.4 s |
| contradiction | 9 / 9 · 3.2 s | 9 / 9 · 4.0 s |
| **Total** | **90 / 90 · 3.5 s avg** | **90 / 90 · 4.0 s avg** |

The Round 3 changes (chat rules, extra quotes, new guardrails) did not break anything on the old requests. The two cases added on 8 Dec also scored 9 / 9, so the 8 Dec webinar false confirmation is gone (the *Content needed* rule).

**What went wrong on 12 Dec, honestly:**
- `chat-hinglish-pages`: *Constraints* was Confirmed from "salon ke liye" ("for the salon"), which states no limit at all. **Fixed the same day** with a code rule: Constraints is Confirmed only if the quote states a limit (a budget or number, a platform, a rule word such as *must*, *only*, *no*, a language or a colour). Otherwise it is Missing and logged.
- **Re-run after the fix (12 Dec, 2 cases):** `chat-hinglish-pages` 9 / 9 (Constraints now Missing as labelled) and `chat-budget-change` 9 / 9 (the case the rate limit skipped; its budget change was flagged). Both: changes 2 / 2 flagged, 0 false, quotes 10 / 10 linked to one message. Report: `eval/results/2026-12-12-partial.md`.
- `chat-deadline-moved`: *Features* was Confirmed from "admissions and notices" (school website); our label says features are not settled, because those could be pages rather than features. This is a judgement call; we kept our label as written before the run and report it as a miss.

### Business-template evaluation (12 Dec, 30 cases, no AI)

30 requests, 6 per business type, written and hand-labelled by Manasvi (`eval/templates/cases.json`). This part is plain code, so the numbers are exact and repeatable: `npm run eval:templates`.

| | First run (`templates-2026-12-12-before-fixes.md`) | After fixing the word lists |
| --- | --- | --- |
| Business type detected | 100% | 100% |
| Must-have sections right | 99.0% | 100% |
| Needed business questions asked | 100% | 100% |
| Asked questions that were really open | 90.4% | 100% |
| Business gaps raised to the client: Round 2 build → Round 3 build | 0% → 92.4% | 0% → 93.0% |

**Be aware:** the "after" column was fixed *after* seeing these cases, so it is not a fresh test. The first run is the honest score on unseen requests. The four failures were gaps in our word lists, not in the labels:
- "cash on delivery" was counted as shipping information, and "product listing" was not recognised as the product listing.
- "80 handmade sarees" and "120 clothing items" were not read as a product count (a word between the number and "items").
- "Serving South Mumbai" and "We cover Pune and Mumbai" were not read as a service area, and "packages" was not read as pricing.

Each was fixed with a general rule (for example, "delivery" right after "cash on" no longer counts as shipping), not by matching these exact sentences.

"Gaps raised" counts business-specific gaps (open template questions and must-have sections never mentioned) that appear in the questions shown to the client, at most 3 per request. The Round 2 build had no templates, so it raised none of them.

### What it got wrong, and what we fixed

| Found | Problem | Fix | Proof |
| --- | --- | --- | --- |
| 6 Dec evaluation | Salon: Constraints Confirmed from "Android and iPhone" while "user-friendly" was vague | Mixed-constraints rule | Unit test; 9 / 9 on 7 Dec |
| 8 Dec review | "Webinar on 20 Feb" could be Confirmed as the deadline, though it is the event date | Event-date rule: stays Unclear and asks "the webinar itself, or when you need the work?" | Unit tests; new eval case 11 |
| 8 Dec review | "jaldi se" and "end of Q1" got the event-date question | Both are now vague time words and get the "specific date" question | Unit test; new eval case 12 |
| 8 Dec review | A one-word quote such as "Content" could count as Confirmed | One-word quotes are lowered to Unclear and logged | Unit test |
| 8 Dec testing | Gemini overloaded: a new message failed or took ~30 s on the live site | One retry, then the backup model in parallel after 7 s; 40-second limit | Unit tests for each path |
| 8 Dec evaluation | Webinar: *Content needed* Confirmed from "show the speakers" (the one false confirmation) | *Content needed* needs actual content named; otherwise Unclear and logged | Unit tests (12 Dec) |
| 8 Dec evaluation | One very clear request (plumber) came back with Deliverables Unclear | Not changed: over-cautious, not a guess; it costs one extra question | Kept in the report |
| 12 Dec evaluation | Hinglish chat: *Constraints* Confirmed from "salon ke liye" | *Constraints* needs a real limit in the quote; otherwise Missing and logged | Unit tests (12 Dec) |
| 8 Dec testing | After "Simulate client reply" on the stored café example, the label said "The live AI was busy" | That message now shows only after a live run really failed | Fixed 8 Dec |

Cases 11 (webinar) and 12 (end of Q1) were added to `eval/cases.json` on 8 Dec.

To run the evaluation yourself, start the app with your own key (`npm run dev`), then run this in a second terminal:

```bash
node scripts/evaluate.mjs                 # all 16 cases; chats also report change flags and quote links
node scripts/evaluate.mjs cafe-website gym-logo salon-app-feature fest-poster hackathon-registration tea-blog-posts plumber-very-clear kirana-hinglish hidden-instruction contradictory-pages-budget
                                          # the same 10 requests as the 7 Dec run, for the old-vs-new table
npm run eval:templates                    # the 30 business-template cases (no AI, exact)
```

## Run it locally

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY (free tier is enough)
npm run dev                  # http://localhost:3000
npm test                     # 133 tests: engine, guardrails, chats, answer link, templates, AI client, API route, PDF
```

All four samples work without an AI key, because they use stored reviews that pass the same checks. `GET /api/health` reports whether the app is up and whether an AI key is set.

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
| `src/app/privacy/`, `src/app/terms/`, `src/app/not-found.tsx`, `src/app/opengraph-image.tsx` | Privacy and Terms pages, 404 page, share preview picture |
| `.github/workflows/` | `ci.yml` runs lint, type check, tests, the template evaluation and a build on every push and pull request; `keep-warm.yml` pings the site |
| `src/components/`, `src/hooks/`, `src/app/page.tsx`, `src/app/app/` | All screens: the 5-step tool, landing page (with the example) and footer; `/app` is the user's own workspace |
| `src/data/` | Samples and their stored reviews; `templates.ts` (business types, sections, questions); `sampleChat.ts` |
| `src/types/briefready.ts` | Round 3 shared contract (business types, chats, answer link) |
| `src/engine/chat.ts` | WhatsApp parser, client messages, quote-to-message links, change flags |
| `src/engine/businessType.ts` | Business-type detection, must-have sections, business questions |
| `src/engine/answerLink.ts`, `src/app/answer/` | Client answer link: pack/unpack, the client's page, answers → reply text |
| `eval/`, `scripts/` | Evaluation cases, runners and reports (`templates.eval.ts` for the business templates) |

## Known limitations

- **No PDF or Word import yet.** Chats and single messages only; text from a PDF can be pasted.
- **WhatsApp formats:** the three above plus plain `Name: text`. Dates are read day first; other export formats are read as plain chats without dates. Some phones export a `.zip`; unzip it and use `_chat.txt`.
- **Long chats:** the client's messages are capped at 12,000 characters; the **oldest** messages are left out first (and counted), because later messages are the ones that count.
- **Change flags depend on the AI noticing the change first.** Code then verifies it, so a flag is never invented, but a change the AI misses is not flagged.
- **The answer link is not tamper-proof** and holds at most 5 questions. Answers come back by copy and paste, not automatically.
- **Business types are detected from English words.** A mixed request (a café that also sells online) gets one type; you can change it. Templates apply to websites only.
- **Rate limit per server instance.** The limit (12 requests a minute per IP) lives in memory, so it resets when Vercel starts a new instance. A shared limit needs a store such as Redis, which we left out to keep "no database".
- **Free AI tier.** Speed depends on Google's load; on a bad day a review can take 10–20 seconds. The samples never depend on it.
- **English and Hinglish only** for the vague-word list.
- **Saved in one browser only.** Work does not follow you to another device, and clearing browser data deletes it.
- **Free AI tier and privacy.** Text sent on the free tier may be used by Google to improve its products; a paid tier would keep it out of that.

## Roadmap

- PDF and Word brief import.
- Answers that come back to the freelancer without copy and paste (would need storage, so only with consent).
- More business types (events, NGOs, portfolios) and Hindi and Marathi detection words.
- A shared rate limit.
- A paid AI tier, so client text is not used by Google to improve its products.

## Privacy and safety

- Nothing is stored on our server. There is no database and no account. Your current review is saved **only in your own browser** (local storage), so a refresh keeps your work; **Clear saved review** deletes it.
- The pasted text is sent only to the Gemini API for analysis, and our server never logs it. We use Gemini's **free tier**, whose terms let Google use what is sent to improve its products (people at Google may read it), so the site asks users not to paste anything confidential. The full wording is on the site's [Privacy](https://unvague-roan.vercel.app/privacy) page; there is also a [Terms of use](https://unvague-roan.vercel.app/terms) page.
- Emails and phone numbers can be replaced with placeholders before the text leaves the browser (for chats, in each message).
- Chats are read in the browser; only the chosen client's messages are sent for review.
- The client answer link keeps everything after `#`, which browsers never send to a server; the answers page saves and sends nothing.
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
| 9 Dec | Round 2 submitted (form, report, three improvements) | Shravani |
| 12 Dec | Privacy and Terms pages with an honest note on the Gemini free tier; review saved in the browser; checks on every push (GitHub Actions); 404 page and share preview | Shravani |
| 12 Dec, evening | Editorial pass for Round 3: source labels on every quote (`msg 3 · 12 Jan, 10:05 am`), "Changed" badge, Kickoff PDF and Markdown with changes, business type, must-have sections and the chat messages with dates; one-click WhatsApp demo; video slot; stick-figure story removed | Shravani |
| 12 Dec, afternoon | Round 3 screens: chat import, message list, change cards, business-type picker, sections card, answer page; 30 business-template cases | Manasvi |
| 12 Dec | Round 3 engine: business-type templates, must-have sections and template eval runner; WhatsApp chat import, several quotes per decision and change flags; client answer link; *Content needed* rule; 4 chat eval cases | Shravani |

## Team and contributions

| Member | Built |
| --- | --- |
| **Shravani Yalagatti** (RSCOE Pune), Team Lead | Product idea and Round 1 plan; shared data contract; Gemini prompts and client (formats, timeouts, retry, backup model in parallel); quote verifier; all guardrail rules (vague words, hedges, relative dates, mixed constraints, event dates, one-word quotes, not applicable); brief, checklist, ranked questions and Kickoff gate; client-reply pass and change log; contact masking; WhatsApp and email formats; Kickoff PDF and Markdown export; API and rate limit; stored sample reviews; evaluation cases, runner and reports; Round 3 engine (chat parser, quote-to-message links, change flags, business-type templates and section checks, answer link and its page, template eval runner, Content-needed and Constraints rules); 133 tests; the 5-step tool layout, landing page and logo; deployment on Vercel and keep-warm job; review and testing of every pull request; README and report |
| **Manasvi Kantanavar** (MIT-WPU Pune) | First versions of every screen: workspace state hook, front page, readiness badge, request panel with quote highlighting and Vague-Word Inspector, decision cards with "I already know this", editable brief, phased checklist, questions panel, client reply panel, export buttons, Assumption Trap, hide-contacts toggle and `/api/health`; research and demo. **Round 3:** chat import screen (upload `.txt`, "Who is the client?"), message list, "Client changed their mind" cards with Use earlier / Use later, business-type picker, must-have sections card, the client answer page design, and the 30 business-template evaluation cases (written and labelled by her) |

## Disclosures

- **Started from** `create-next-app` (Next.js, TypeScript, Tailwind CSS, ESLint).
- **Libraries:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zod v4, @react-pdf/renderer, Vitest, ESLint (eslint-config-next).
- **Fonts:** Geist and Geist Mono (via `next/font`), Bricolage Grotesque (`@fontsource-variable/bricolage-grotesque`), Noto Sans for the PDF (`public/fonts`). All under the SIL Open Font Licence.
- **AI in the product:** Google Gemini API, free tier (`gemini-3.5-flash`, backup `gemini-3.5-flash-lite`).
- **Hosting and automation:** Vercel; GitHub Actions for the keep-warm job.
- **AI coding assistants:** Claude (planning, engine, guardrails, tests, later UI work and reviews) and Google Antigravity (first versions of the frontend). All code was reviewed and tested by the team.
- All sample requests, chats, replies and people are fictional.
