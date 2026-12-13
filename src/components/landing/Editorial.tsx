// Editorial sections for the front page: a live card for the hero, the problem
// statement, the gap, and the three Round 3 capabilities. Serif statements with a
// yellow highlighter accent; hairline rules; one small ScopeMarker figure on the live card. All numbers and
// quotes come from the real sample chat run through the real engine.

import Link from "next/link";
import { ScopeMarker } from "@/components/ScopeMarker";
import type { ReactNode } from "react";
import { createWorkspace } from "@/engine/workspace";
import { provenanceLabel } from "@/engine/chat";
import { DECISION_BY_KEY } from "@/lib/decisions";
import { sampleChatClient, sampleChatReview } from "@/data/sampleChat";

const ws = createWorkspace(sampleChatReview, sampleChatClient);
const INK = "text-[#0b0b0c]";
const LABEL = "font-mono text-xs uppercase tracking-[0.2em] text-[#0b0b0c]/65";
const SERIF = "font-serif font-normal tracking-[-0.015em]";

/** A word or phrase in serif italic with the yellow highlighter behind it. */
export function Mark({ children }: { children: ReactNode }) {
  // A background on an inline span, cloned per line, so the marker follows every wrapped line.
  return (
    <span className="bg-[linear-gradient(transparent_62%,#ffe14d_62%,#ffe14d_92%,transparent_92%)] px-[0.05em] italic [-webkit-box-decoration-break:clone] [box-decoration-break:clone]">
      {children}
    </span>
  );
}

/** The live card in the hero: readiness and one change flag from the sample chat. */
export function HeroLiveCard() {
  const flag = ws.changeFlags.find((f) => f.decisionKey === "constraints") ?? ws.changeFlags[0];
  const pct = ws.readiness.weighted;
  return (
    <div className="relative pt-8">
    <ScopeMarker state="changed" className="absolute right-7 top-[-2px] z-10" />
    <a
      href="#demo"
      aria-label="Open the WhatsApp demo"
      className="group block rounded-2xl border border-black/10 bg-white/90 p-5 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.35)] transition-transform hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0b0b0c]/65">Brief readiness</p>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#0b0b0c]/65">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          sample chat
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-3">
        <p className={`${SERIF} text-6xl leading-none ${INK}`}>{pct}</p>
        <p className="text-sm font-semibold text-red-700">Not ready to start</p>
      </div>
      <div className="mt-3 h-1 w-full rounded-full bg-black/[0.08]">
        <div className="h-1 rounded-full bg-[#0b0b0c]" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-[#0b0b0c]/70">
        {ws.readiness.confirmed} of {ws.readiness.total} decisions confirmed · {ws.changeFlags.length} changed later
      </p>
      {flag ? (
        <div className="mt-4 border-t border-black/10 pt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#0b0b0c]">{DECISION_BY_KEY[flag.decisionKey].label}</p>
            <span className="rounded-full bg-[#0b0b0c] px-2 py-0.5 text-[10px] font-semibold text-white">Changed</span>
          </div>
          <p className="mt-1.5 text-[13px] leading-snug text-[#0b0b0c]/85">
            <span className="italic">&ldquo;{flag.earlier.text}&rdquo;</span>{" "}
            <span className="font-mono text-[10.5px] text-[#0b0b0c]/60">[{provenanceLabel(flag.earlier, sampleChatClient.messages)}]</span>
          </p>
          <p className="text-[13px] leading-snug text-[#0b0b0c]/85">
            <span aria-hidden="true" className="text-[#0b0b0c]/45">→ </span>
            <span className="italic">&ldquo;{flag.later.text}&rdquo;</span>{" "}
            <span className="font-mono text-[10.5px] text-[#0b0b0c]/60">[{provenanceLabel(flag.later, sampleChatClient.messages)}]</span>
          </p>
        </div>
      ) : null}
      <p className="mt-4 text-xs font-semibold text-[#0b0b0c] group-hover:underline">Open it in the tool →</p>
    </a>
    </div>
  );
}

export function ProblemSection() {
  return (
    <section id="problem" aria-labelledby="problem-title" className="scroll-mt-16 border-t border-black/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <p className={LABEL}>The problem</p>
        <h2 id="problem-title" className={`mt-8 max-w-5xl ${SERIF} text-[clamp(2.2rem,5.2vw,4.6rem)] leading-[1.04] ${INK}`}>
          The client writes &ldquo;modern, simple, ASAP&rdquo;. You quote for three pages. Two weeks later they meant an
          app with payments, and <Mark>nobody can show what was agreed.</Mark>
        </h2>
      </div>
    </section>
  );
}

const GAP_ROWS: { tool: string; has: string; misses: string }[] = [
  {
    tool: "WhatsApp chat",
    has: "Every word the client typed.",
    misses: "Which words are decisions, and which ones changed two days later.",
  },
  {
    tool: "Your notes or doc",
    has: "Your summary of the call.",
    misses: "Proof. It is your reading, not the client's words.",
  },
  {
    tool: "Quote or invoice",
    has: "The price.",
    misses: "The scope the price was for.",
  },
];

export function GapSection() {
  return (
    <section id="gap" aria-labelledby="gap-title" className="scroll-mt-16 border-t border-black/10 bg-[#f6f6f4]">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <p className={LABEL}>The gap</p>
          <h2 id="gap-title" className={`mt-8 ${SERIF} text-5xl leading-[1.02] sm:text-6xl ${INK}`}>
            Your tools each hold a piece. <Mark>None holds the agreement.</Mark>
          </h2>
          <p className={`mt-10 border-l-2 border-[#0b0b0c] pl-5 ${SERIF} text-2xl italic leading-snug text-[#0b0b0c]/80`}>
            &ldquo;What exactly did the client agree to, in their own words, and what is still open?&rdquo;
          </p>
        </div>
        <dl className="divide-y divide-black/10 border-y border-black/10 self-start">
          {GAP_ROWS.map((r) => (
            <div key={r.tool} className="grid gap-3 py-6 sm:grid-cols-[9rem_1fr]">
              <dt className="text-sm font-semibold text-[#0b0b0c]">{r.tool}</dt>
              <dd className="space-y-1.5 text-sm leading-relaxed text-[#0b0b0c]/80">
                <p>
                  <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.12em] text-emerald-700">Has</span>
                  {r.has}
                </p>
                <p>
                  <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.12em] text-red-700">Misses</span>
                  {r.misses}
                </p>
              </dd>
            </div>
          ))}
          <div className="grid gap-3 py-6 sm:grid-cols-[9rem_1fr]">
            <dt className="text-sm font-semibold text-[#0b0b0c]">Unvague</dt>
            <dd className="text-sm leading-relaxed text-[#0b0b0c]/85">
              Each of the 9 decisions with the client&apos;s exact words, the message and the time they came from.
              Anything not settled stays{" "}
              <span className="whitespace-nowrap rounded bg-white px-1.5 py-0.5 font-mono text-xs font-semibold ring-1 ring-black/10">
                To be confirmed
              </span>
              .
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

const CAPABILITIES: { tag: string; title: ReactNode; body: string; result: string; href: string; cta: string }[] = [
  {
    tag: "Improvement 1 · WhatsApp chats",
    title: (
      <>
        Every change, <Mark>caught</Mark>
      </>
    ),
    body: "Paste or upload a chat export. Each quote links to its message and time, and when a later message changes an earlier one, both are shown until someone decides.",
    result: "2 / 2 client changes caught · 20 / 20 quotes linked to their message",
    href: "#demo",
    cta: "See the chat demo",
  },
  {
    tag: "Improvement 2 · Client answer link",
    title: (
      <>
        Answers in <Mark>one go</Mark>
      </>
    ),
    body: "Send a link with the top questions and tap-able options. The client copies their answers back, and they are checked like any reply. Nothing is stored on a server.",
    result: "Up to 5 questions in the link · same checks as any reply",
    href: "/#example",
    cta: "See it in the example, step 3",
  },

  {
    tag: "Improvement 3 · Business templates",
    title: (
      <>
        The pages you&apos;d <Mark>forget</Mark>
      </>
    ),
    body: "Café, school, shop, service or campaign: each has its must-have sections and its own questions. Cart and returns policy for a shop, admissions and notices for a school.",
    result: "30 hand-labelled cases · gaps raised to the client 0% → 93%",
    href: "/app",
    cta: "Try it on your own client",
  },
];

export function CapabilitiesSection() {
  return (
    <section id="capabilities" aria-labelledby="cap-title" className="scroll-mt-16 border-t border-black/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0b0b0c]/65">New in Round 3</p>
            <h2 id="cap-title" className={`mt-5 ${SERIF} text-5xl leading-[1.02] sm:text-6xl ${INK}`}>
              Three improvements, <Mark>all built.</Mark>
            </h2>
          </div>
          <p className="text-base leading-relaxed text-[#0b0b0c]/70">
            What we promised in Round 2 and added on top of the review. Each one is checked by code, so the AI never gets
            the last word.
          </p>
        </div>
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 md:grid-cols-3">
          {CAPABILITIES.map((c) => (
            <article key={c.tag} className="flex flex-col bg-white p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0b0b0c]/65">{c.tag}</p>
              <h3 className={`mt-4 ${SERIF} text-4xl leading-[1.05] ${INK}`}>{c.title}</h3>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-[#0b0b0c]/75">{c.body}</p>
              <p className="mt-5 border-t border-black/10 pt-3 font-mono text-[12px] leading-relaxed text-[#0b0b0c]">{c.result}</p>
              <Link href={c.href} className="mt-6 text-sm font-semibold text-[#0b0b0c] underline-offset-4 hover:underline">
                {c.cta} →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
