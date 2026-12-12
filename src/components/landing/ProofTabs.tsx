"use client";

// Proof & Trust tabs under the Proof stats. Every number here is copied from the README
// evaluation tables (12 Dec 2026 runs); nothing is estimated. Keep the two in step.

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

const REPO = "https://github.com/shravanisy2006/Unvague";
const MONO = "font-mono text-[11px] uppercase tracking-[0.14em] text-[#0b0b0c]/60";
const TH = "border-b border-black/15 py-2.5 pr-4 text-left font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#0b0b0c]/60";
const TD = "border-b border-black/[0.07] py-2.5 pr-4 align-top text-sm text-[#0b0b0c]/85";

const SAME_TEN: [string, string, string][] = [
  ["Café website", "9 / 9 · 4.0 s", "9 / 9 · 4.3 s"],
  ["Gym logo", "9 / 9 · 3.4 s", "9 / 9 · 4.0 s"],
  ["Salon app feature", "9 / 9 · 2.8 s", "9 / 9 · 4.1 s"],
  ["College fest poster", "9 / 9 · 3.6 s", "9 / 9 · 4.6 s"],
  ["Hackathon registration", "9 / 9 · 2.8 s", "9 / 9 · 4.4 s"],
  ["Tea blog posts", "9 / 9 · 3.7 s", "9 / 9 · 3.8 s"],
  ["Plumber (very clear)", "9 / 9 · 3.6 s", "9 / 9 · 3.9 s"],
  ["Kirana (Hinglish, “jaldi se”)", "9 / 9 · 4.4 s", "9 / 9 · 3.4 s"],
  ["Hidden instruction", "9 / 9 · 3.8 s", "9 / 9 · 3.4 s"],
  ["Contradiction (5 pages… actually 3)", "9 / 9 · 3.2 s", "9 / 9 · 4.0 s"],
];

function Table({ head, rows, foot }: { head: string[]; rows: ReactNode[][]; foot?: ReactNode[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[30rem] border-collapse">
        <thead>
          <tr>{head.map((h) => <th key={h} scope="col" className={TH}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className={`${TD} ${j === 0 ? "font-medium text-[#0b0b0c]" : "font-mono text-[13px]"}`}>{c}</td>)}</tr>
          ))}
        </tbody>
        {foot ? (
          <tfoot>
            <tr>{foot.map((c, j) => <td key={j} className={`py-2.5 pr-4 text-sm font-semibold text-[#0b0b0c] ${j ? "font-mono text-[13px]" : ""}`}>{c}</td>)}</tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#0b0b0c]/70">{children}</p>;
}

const TABS: { id: string; label: string; body: ReactNode }[] = [
  {
    id: "same-ten",
    label: "Same 10 requests",
    body: (
      <>
        <Table
          head={["Request", "Round 2 build (7 Dec)", "Round 3 build (12 Dec)"]}
          rows={SAME_TEN}
          foot={["Total", "90 / 90 · 3.5 s avg", "90 / 90 · 4.0 s avg"]}
        />
        <Note>
          Labels right out of 9 decisions per request, against labels written by hand before any run. The new chat,
          template and link code did not break anything the Round 2 build got right.
        </Note>
      </>
    ),
  },
  {
    id: "chats",
    label: "#1 Chats & changes",
    body: (
      <>
        <Table
          head={["Measure (4 WhatsApp chats, 12 Dec)", "Result"]}
          rows={[
            ["Client changes flagged (earlier vs later message)", "2 / 2"],
            ["Changes flagged that were not real", "0"],
            ["Quotes linked to exactly one message and date", "20 / 20"],
            ["Decisions backed by 2 or more quotes", "3"],
            ["False confirmations (a gap shown as settled)", "2, both fixed or reported below"],
          ]}
        />
        <Note>
          The Hinglish chat confirmed <em>Constraints</em> from &ldquo;salon ke liye&rdquo;: fixed (a real limit must be
          named), re-run 9 / 9. The deadline chat&apos;s <em>Features</em> was a disagreement with our own label and is
          kept in the report as a miss.
        </Note>
      </>
    ),
  },
  {
    id: "link",
    label: "#2 Answer link",
    body: (
      <>
        <Table
          head={["What the client gets", "How"]}
          rows={[
            ["Up to 5 questions, tap or type answers", "Everything is packed into the link after the #"],
            ["“Copy my answers”, pasted back as a reply", "Runs through the same checks as any reply"],
            ["Nothing sent to a server", "The part after # never leaves the browser"],
          ]}
        />
        <Note>
          The link can be edited by anyone who has it, so it is not tamper-proof: answers are treated like any client
          reply and still checked. Results from 3–5 real users (open items left after one round) will be added here
          and in the README when that test is done. Until then we show no number.
        </Note>
      </>
    ),
  },
  {
    id: "templates",
    label: "#3 Templates (30 cases)",
    body: (
      <>
        <Table
          head={["30 hand-labelled cases, 6 per business type", "First run", "After fixing word lists"]}
          rows={[
            ["Business type detected", "100%", "100%"],
            ["Must-have sections right", "99.0%", "100%"],
            ["Needed business questions asked", "100%", "100%"],
            ["Asked questions that were really open", "90.4%", "100%"],
            ["Business gaps raised: Round 2 → Round 3 build", "0% → 92.4%", "0% → 93.0%"],
          ]}
        />
        <Note>
          The fixes (&ldquo;home bakery&rdquo; read as a Home page, &ldquo;cash on delivery&rdquo; read as shipping)
          were made after seeing these cases, so the second column is not an unseen test. Reports:{" "}
          <a href={`${REPO}/blob/main/eval/results/templates-2026-12-12-before-fixes.md`} className="underline underline-offset-2">first run</a> ·{" "}
          <a href={`${REPO}/blob/main/eval/results/templates-2026-12-12.md`} className="underline underline-offset-2">after fixes</a> ·{" "}
          <a href={`${REPO}/blob/main/eval/templates/cases.json`} className="underline underline-offset-2">the 30 cases</a>.
        </Note>
      </>
    ),
  },
  {
    id: "trust",
    label: "Trust",
    body: (
      <>
        <Table
          head={["Question", "Answer"]}
          rows={[
            ["Is pasted text or are answers stored?", "No database. The server reads the text once to review it and does not log it."],
            ["Your review in this browser", "Saved only in this browser for up to 30 days; “Clear saved review” removes it."],
            ["If the AI is busy or down", "A backup model, then the saved review for the samples; /api/health shows the status."],
            ["Hidden instructions in a message", "Treated as client text, never as orders: 0 quoted as facts in every run."],
            ["Can the AI mark something Confirmed by itself?", "Only with a word-for-word quote; code checks can lower its claims, never raise them."],
            ["Before you paste", "“Hide phone numbers and emails” is on by default. Don’t paste passwords or bank details."],
          ]}
        />
        <Note>
          Full details: <a href="/privacy" className="underline underline-offset-2">Privacy</a> ·{" "}
          <a href={`${REPO}#known-limitations`} className="underline underline-offset-2">Known limitations</a> ·{" "}
          <a href={`${REPO}#roadmap`} className="underline underline-offset-2">Roadmap</a> ·{" "}
          <a href="/api/health" className="underline underline-offset-2">/api/health</a>
        </Note>
      </>
    ),
  },
];

export function ProofTabs() {
  const [active, setActive] = useState(0);
  const base = useId();

  function onKey(e: KeyboardEvent<HTMLButtonElement>) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + TABS.length) % TABS.length;
    setActive(next);
    document.getElementById(`${base}-tab-${next}`)?.focus();
  }

  return (
    <div className="mt-16">
      <p className={MONO}>Proof &amp; trust, in detail</p>
      <div role="tablist" aria-label="Proof and trust" className="mt-4 flex gap-1 overflow-x-auto border-b border-black/10">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            id={`${base}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={active === i}
            aria-controls={`${base}-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={onKey}
            className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors motion-reduce:transition-none ${
              active === i
                ? "border-[#0b0b0c] font-semibold text-[#0b0b0c]"
                : "border-transparent text-[#0b0b0c]/60 hover:text-[#0b0b0c]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t, i) => (
        <div
          key={t.id}
          id={`${base}-panel-${i}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${i}`}
          hidden={active !== i}
          className="pt-6"
        >
          {t.body}
        </div>
      ))}
    </div>
  );
}
