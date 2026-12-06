# Unvague — Frontend Brief (Person B: Manasvi)

This file is the single source of truth for the frontend work. It is written for both Manasvi and the Antigravity agent. Read it fully before writing code.

---

## 1. What Unvague is (30-second version)

Unvague is a one-page website for freelancers and small teams. The user pastes **one** client request (from WhatsApp or email). Unvague shows:

- the **original request on the left**, the **review on the right**;
- 9 project decisions, each **Confirmed / Unclear / Missing** (or **Not applicable** for Pages/Features), with the **exact quote** from the client for Confirmed and Unclear;
- **vague words** underlined ("modern", "simple", "ASAP"...);
- an **editable brief and checklist** filled **only** from confirmed details — everything else shows **`To be confirmed`**;
- **5–7 ranked questions** to copy and send to the client;
- a **Brief Readiness score**, e.g. **2 / 9 · 23 / 100**;
- step 3: paste the **client's reply** → proposed updates the user accepts or rejects;
- step 4: export a **Kickoff & Handoff Summary PDF** (or copy as Markdown).

**The one rule we never break:** never show a guess as a fact. Every "confirmed" detail is either the client's quoted words or the user's own answer.

**The 30-second "aha" for judges:** on the pre-loaded café sample, the user clicks **Simulate client reply** → six fields flip from `To be confirmed` to **Confirmed from client reply**, the score jumps from **2 / 9 · 23 / 100** to **6 / 9 · 72 / 100**, "clean" stays Unclear, then **Export PDF**.

---

## 2. Who owns what (to avoid merge conflicts)

| Area | Owner | Manasvi may... |
| --- | --- | --- |
| `src/components/**` | **Manasvi** | create and edit freely |
| `src/hooks/**` | **Manasvi** | create and edit freely |
| `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css` | **Manasvi** | create and edit freely |
| `src/app/api/health/route.ts` | **Manasvi** | create |
| `public/` (images, video poster) | **Manasvi** | add files (do not touch `public/fonts/`) |
| `src/engine/**` | Shravani | **read and import only** |
| `src/lib/**` (types, decisions, score, pdfExport) | Shravani | **read and import only** |
| `src/app/api/analyze/route.ts` | Shravani | **do not edit** |
| `src/data/**` | Shravani | read and import; ask before changing |
| `package.json` | both | adding a UI library is OK — say so in the PR |

**If you need something changed in `src/lib/types.ts` or `src/engine/`** (a new field, a new function), do NOT edit it. Write the request in the PR description or message Shravani. The contract is shared.

---

## 3. Setup (once)

1. Accept the GitHub invite (email from GitHub, or github.com → notifications).
2. Install: **Node.js LTS**, **Git**, **Antigravity**.
3. Clone: in Antigravity choose *Clone Repository* → `https://github.com/shravanisy2006/unvague.git` (or in a terminal: `git clone https://github.com/shravanisy2006/unvague.git`).
4. In the project folder:
   ```
   npm install
   npm test        # should pass
   npm run dev     # open http://localhost:3000
   ```
5. **AI key (optional at first):** the café sample works with **no key**. To test your own pasted text, create your own free key at aistudio.google.com, then copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY` and `GEMINI_MODEL=gemini-3.5-flash`. **Never commit `.env.local` and never share keys in chat.**

## 4. Git workflow (every work session)

```
git checkout main
git pull                          # get Shravani's latest work
git checkout -b ui/<short-name>   # e.g. ui/review-panel   (or: git checkout ui/<name> to continue)
# ...work...
npm run lint && npm test && npm run build
git add .
git commit -m "UI: <what you did>"
git push -u origin ui/<short-name>
```
Then open a **Pull Request** on GitHub into `main`. Shravani reviews and merges. Small PRs (one or two modules each) are best.

Commit under **your own** GitHub account — the judges check who built what.

---

## 5. How the frontend talks to the engine

Everything below is already built and tested. Import from these paths:

```ts
import type { Workspace, AnalyzeResponse, DecisionItem, BriefField, ChecklistItem, ReplyUpdate, VagueFlag } from "@/lib/types";
import {
  createWorkspace, applyUserAnswer, setApplies, setChecklistDone, editQuestion,
  setPendingReply, decideReplyUpdate, applyDecidedReplyUpdates, acceptAllReplyUpdates,
  TO_BE_CONFIRMED, DECISIONS, DECISION_BY_KEY, PHASE_LABEL,
} from "@/engine";
import { SAMPLES } from "@/data/samples";
import { sampleReview, sampleReplyUpdates, cafeSample } from "@/data/sampleReview";
import { exportKickoffPdf, downloadBlob, kickoffFileName, kickoffMarkdown } from "@/lib/pdfExport";
import { clientMessage, describeStatus } from "@/engine";
```

New (added Dec 6):
- `ws.analysis.guardrailLog` — every AI claim the code blocked or lowered: `{ key, kind, aiClaim, message }` (show `message`).
- `ws.changeLog` — one entry per applied client reply: `{ round, changes: [{ label, from, to, quote }], stillOpen, scoreBefore, scoreAfter }`.
- `clientMessage(ws, "chat" | "email")` — the questions as a ready-to-send WhatsApp message or email.

### The Workspace (all screen state)

`Workspace` holds everything the screen shows. **Never change it by hand** — always call an engine function, which returns a **new** Workspace with the brief, checklist, questions and score rebuilt:

```ts
const [ws, setWs] = useState<Workspace>(() => createWorkspace(sampleReview)); // café sample on first load
setWs(applyUserAnswer(ws, "deadline", "15 January"));   // "Confirmed by you"; empty text removes it
setWs(setApplies(ws, "pages", true));                   // "Actually, include it" (Pages/Features only)
setWs(setChecklistDone(ws, "c-deliverables", true));    // tick a checklist item
setWs(editQuestion(ws, "q-deadline", "New wording"));   // empty text restores the original
```

Useful fields: `ws.decisions` (9 items as shown), `ws.brief`, `ws.checklist`, `ws.questions` (already ranked, max 7), `ws.readiness` (`{ confirmed, total, weighted }`), `ws.analysis.request`, `ws.analysis.reply`, `ws.analysis.vagueFlags`, `ws.analysis.scopeChanges`, `ws.pendingReply`.

### Analysing a pasted request (step 1)

```ts
const res = await fetch("/api/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ mode: "request", request: text }),
});
const data: AnalyzeResponse = await res.json();
if (data.ok && data.mode === "request") setWs(createWorkspace(data.analysis));
else if (!data.ok) showError(data.error, data.retryable);   // show data.error as-is; offer "Try again" if retryable
```
`data.fromSample === true` means the stored café result was used (no key / AI busy) — show a small note "Showing the stored sample result".

### Analysing the client's reply (step 3)

```ts
body: JSON.stringify({ mode: "reply", request: ws.analysis.request, reply, analysis: ws.analysis })
// on success:
setWs(setPendingReply(ws, reply, data.updates));
// then for each proposed update the user clicks Accept / Reject:
setWs(decideReplyUpdate(ws, update.id, true /* or false */));
// then "Apply":
setWs(applyDecidedReplyUpdates(ws));
```

### Simulate client reply (the demo button, café sample only, no AI needed)

```ts
const withReply = setPendingReply(ws, cafeSample.reply!, sampleReplyUpdates);
setWs(withReply);                         // show the proposals for ~1 second (optional)
setWs(acceptAllReplyUpdates(withReply));  // accept all except conflicts and apply
```
Expected result: **6 / 9 · 72 / 100**, "Constraints" still Unclear.

### Export (step 4)

```ts
const blob = await exportKickoffPdf(ws);       // runs in the browser, uses /fonts/NotoSans-*.ttf
downloadBlob(blob, kickoffFileName());
await navigator.clipboard.writeText(kickoffMarkdown(ws));   // "Copy as Markdown"
```

### How to show each decision's label

| Condition | Label | Colour idea |
| --- | --- | --- |
| `!d.applies` | **Not applicable** + button "Include it" (`setApplies(ws, d.key, true)`) | grey |
| `status === "confirmed" && confirmedBy === "request"` | **Confirmed from request** | green |
| `status === "confirmed" && confirmedBy === "reply"` | **Confirmed from client reply** | green |
| `status === "confirmed" && confirmedBy === "user"` | **Confirmed by you** (show `d.userValue`) | blue |
| `status === "unclear"` | **Unclear** (show `d.quote.text`) | amber |
| `status === "missing"` | **Missing** | red |
| `status === "conflict"` | **Conflict** — show `d.conflictQuote.text` (earlier) vs `d.quote.text` (reply) | red |

Labels for decisions: `DECISION_BY_KEY[d.key].label`. A brief field with `value === null` shows `TO_BE_CONFIRMED`. Always also show `d.note` (one line).

---

## 6. Modules to build (in this order)

Each module lists what "done" means. Tick them off in the PR description.

**B1. `useWorkspace` hook** — `src/hooks/useWorkspace.ts`
- Holds `ws` in React state (browser memory only — **no localStorage, no cookies, no server storage** of client text).
- Exposes small wrapper functions (`answer`, `include`, `tick`, `editQuestion`, `analyzeRequest`, `analyzeReply`, `simulateReply`, `decide`, `applyReply`, `loadSample`) plus `loading` and `error` state.
- Warns before the page is closed/refreshed when the user has unsaved work (`beforeunload`).
- *Done when:* every screen gets its data only through this hook.

**B2. Front page shell** — `src/app/page.tsx`
- Top: product name **Unvague**, one-line pitch: *"Paste a client's message. See what they actually said, what they didn't, and what to ask next."*
- A paste box + **Review request** button, and **3 sample buttons** from `SAMPLES` (café first). Loads the café sample on first visit so the page is never empty.
- A **2-minute video slot** (`VideoBlock`): a placeholder card "Demo video coming soon" now; later an embedded `<video>` or YouTube iframe.
- *Done when:* a first-time visitor understands what to do without reading anything else.

**B3. Readiness badge** — `ReadinessBadge`
- Large **`{confirmed} / {total} decisions confirmed · {weighted} / 100`**.
- Hover/tap shows the weights from `DECISIONS` (Deadline 15, Deliverables 15, Pages 12, Features 12, Definition of done 12, Content needed 10, Who provides content 8, Constraints 8, Responsibilities 8) and "Not applicable items are left out".
- Animates when the number changes (simple transition is enough).

**B4. Original request panel** — `RequestPanel`
- Shows `ws.analysis.request` (and below it `ws.analysis.reply` once there is one), with:
  - the selected decision's quote **highlighted** (use `quote.start`/`quote.end` and `quote.source`),
  - every vague word **underlined** (use `ws.analysis.vagueFlags`), AI-suggested ones in a lighter style.
- **Render as text by slicing the string into spans — never use `dangerouslySetInnerHTML`.**

**B5. Review panel** — `ReviewPanel` + `DecisionCard`
- 9 cards in `DECISIONS` order with the label rules in section 5, quote, note.
- Clicking a card selects it → highlight in B4.
- Each non-confirmed card has an **"I already know this"** input → `applyUserAnswer`. Confirmed-by-you cards can be edited or cleared.

**B5b. "Checked by code" panel (no-guess proof)** — `GuardrailPanel`
- A small panel under the review: **"Unvague refused to guess N times"** listing each `ws.analysis.guardrailLog[i].message` (e.g. *"The AI said Pages was confirmed, quoting 'five pages'. Those words are not in the text, so it stays To be confirmed."*).
- If the log is empty: "Every AI suggestion was backed by the client's own words."
- Also list decisions kept **To be confirmed** with one line each ("No page count was given — kept To be confirmed"), using `d.note`.

**B6. Vague-Word Inspector** — `VagueWordPopover`
- Clicking an underlined word shows `flag.term`, `flag.reason`, "AI-suggested" if `flag.aiSuggested`, and a button **"See the question"** that scrolls to/highlights the question with id `flag.questionId` (if not null).

**B7. Brief & checklist** — `BriefEditor`, `ChecklistEditor`
- Brief: one row per `ws.brief` field: label, value or **`To be confirmed`** (styled), source badge (`basis`), "Not applicable" rows greyed with "Include it". Editing a value calls `applyUserAnswer` (it becomes "Confirmed by you").
- Checklist grouped by `PHASE_LABEL` (Before work begins / During work / Handoff). Checkbox → `setChecklistDone`. `blocked` items greyed with "(waiting for confirmation)".
- **Copy brief** button (plain text) — build the text from `ws.brief`.

**B8. Questions panel** — `QuestionsPanel`
- Numbered `ws.questions` (already ranked). Each editable inline (`editQuestion`), **Copy** per question, plus two buttons: **Copy as WhatsApp message** (`clientMessage(ws, "chat")`) and **Copy as email** (`clientMessage(ws, "email")`). Show "Copied!" feedback.
- If there are no questions: "Nothing to ask — this brief is ready."

**B9. Client reply panel** — `ReplyPanel`
- Textarea "Paste the client's reply" + **Check reply** button (step 3), plus the **Simulate client reply** button when the café sample is loaded.
- Lists `ws.pendingReply`: kind badge (Answered / Still vague / Conflict / New scope), quote from the reply, note, **Accept / Reject**. Conflicts show the earlier value vs the reply side by side. **Apply** button → `applyDecidedReplyUpdates`.
- After applying, accepted scope changes appear in the brief area as "Added in reply — scope change".
- **Reply change log** from `ws.changeLog`: for each round show "Reply 1: 2 / 9 → 6 / 9", then each change as *label: from → to* with the quote, and "Still To be confirmed: …" from `stillOpen` (labels via `DECISION_BY_KEY`).

**B10. Export buttons** — `ExportButtons`
- **Download Kickoff PDF** (`exportKickoffPdf` + `downloadBlob`), **Copy as Markdown**. Show a spinner while the PDF builds; show the "Draft — X open decisions" state on the button tooltip if anything is open.

**B11. Assumption Trap toggle** — `AssumptionTrapToggle`
- Data: `import { assumptionTrapCafe, ASSUMPTION_TRAP_TITLE, ASSUMPTION_TRAP_WARNING } from "@/data/assumptionTrap";` — 9 fields `{ key, label, value, guessed, why }` in brief order.
- For the café sample only: toggle between **ASSUMPTION_TRAP_TITLE** (red border, the warning text at the top, each `guessed` value struck through or marked "Guess", `why` shown on hover/tap; never copyable or exportable) and **"Unvague's safe brief"** (`ws.brief`).
- Best shown side by side on desktop so judges see the difference in one glance.

**B12. Privacy notice, states and polish**
- Small notice near the paste box: *"Nothing is stored. Your text is sent only to Google's Gemini API to be analysed. Avoid pasting passwords or bank details."*
- **"Hide emails and phone numbers"** toggle (on by default). Before sending, run `const { text, emails, phones } = maskContactDetails(pasted)` (from `@/engine`) and send **`text`** (the masked version). Show "Hidden: 1 email, 2 phone numbers" when anything was masked. The masked text is what appears in the request panel too, so quote positions stay correct. Apply the same to the client reply.
- Loading state while analysing ("Reading the request…"), friendly error box with **Try again**, empty states.
- Works on mobile (panels stack), keyboard accessible, visible focus, labels on inputs, colour is never the only signal (labels are words).

**B13. Health check** — `src/app/api/health/route.ts`
- `GET` returns `{ ok: true, aiConfigured: boolean, time: string }`. Use `aiConfigured()` from `@/engine/gemini`. **Must not call Gemini** (it is pinged every few minutes on judging days).

**Also yours (non-code):** collect and anonymise 20 test requests + replies and label them against the 9 decisions; run the short freelancer survey; record the 2-minute demo video; README screenshots and "who built what" for your parts.

---

## 7. Design direction

- Clean, calm, professional — a tool a freelancer trusts. White background, one accent colour, lots of spacing.
- Desktop: two columns (request left ~40%, review right ~60%). Right side uses tabs: **Review · Brief & checklist · Questions · Client reply**. Readiness badge always visible at the top right.
- Status colours (with words, never colour alone): green Confirmed, blue Confirmed by you, amber Unclear, red Missing/Conflict, grey Not applicable.
- `To be confirmed` should look deliberately unfinished (e.g. orange mono text on a light background) — it is a feature, not an error.
- Tailwind CSS v4 is already set up. Keep it light theme (see `globals.css`). Use simple, readable fonts.

---

## 8. Rules for the agent

1. This project uses **Next.js 16** (App Router), React 19, TypeScript, Tailwind v4. **Read `AGENTS.md` and the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code** — APIs differ from older versions.
2. Components that use state or browser APIs need `"use client"` at the top.
3. **Do not edit** `src/engine/**`, `src/lib/**`, `src/app/api/analyze/**`, `public/fonts/**`. Import from them only.
4. **Never invent data in the UI.** Only show what the Workspace contains. No placeholder "facts".
5. **Never** use `dangerouslySetInnerHTML`, never store client text in localStorage/sessionStorage/cookies, never log client text.
6. Keep TypeScript strict: no `any`. Use the exported types.
7. Before every commit: `npm run lint`, `npm test`, `npm run build` must all pass.
8. Small, readable components (one per file in `src/components/`), with a one-line comment at the top saying what it does.
9. If something in the engine seems wrong or missing, **stop and describe it** for Shravani instead of working around it.

---

## 9. Definition of done for the whole frontend

- [ ] Opening the site shows the café sample with **2 / 9 · 23 / 100** — no blank page.
- [ ] Clicking a decision highlights its quote; clicking a vague word explains it and links to its question.
- [ ] Typing an answer makes it "Confirmed by you" and the score rises; clearing it lowers the score.
- [ ] **Simulate client reply** gives **6 / 9 · 72 / 100** with "Confirmed from client reply" badges.
- [ ] Pasting a new request (with a key) produces a full review; errors are friendly.
- [ ] Questions can be edited and copied; brief can be edited and copied.
- [ ] PDF downloads with "DRAFT — X open decisions"; Markdown copies.
- [ ] Works on a phone screen; keyboard usable.
- [ ] Lint, tests and build pass. PR opened from your own account.
