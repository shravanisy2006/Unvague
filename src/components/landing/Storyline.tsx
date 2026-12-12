"use client";

// "One chat, start to kickoff": a scroll story that follows the real sample WhatsApp chat through the tool.
// The stage on the right changes as each chapter reaches the middle of the screen, and the ScopeMarker
// figure on its edge reacts the way it does inside the tool. Every quote, status and score below is
// computed by the real engine from the sample chat; nothing is typed in by hand.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ScopeMarker, type ScopeMarkerState } from "@/components/ScopeMarker";
import { sampleChatClient, sampleChatReview, sampleChatTranscript } from "@/data/sampleChat";
import { applyUserAnswer, createWorkspace } from "@/engine/workspace";
import { formatSentAt, isChangedLater, provenanceLabel } from "@/engine/chat";
import { DECISION_BY_KEY } from "@/lib/decisions";
import type { DecisionItem } from "@/lib/types";

const INK = "text-[#0b0b0c]";
const SERIF = "font-serif font-normal tracking-[-0.015em]";
const MONO = "font-mono text-[11px] text-[#0b0b0c]/60";

// ---- Real engine output for the sample chat ------------------------------------------------------
const before = createWorkspace(sampleChatReview, sampleChatClient);
// Three example answers, as Priya might tap them into the answer link.
const ANSWERS: [DecisionItem["key"], string][] = [
  ["deadline", "Live by 10 February"],
  ["constraints", "15k is final, WhatsApp ordering only"],
  ["definitionOfDone", "Live on our domain, two rounds of changes"],
];
const after = ANSWERS.reduce((ws, [k, t]) => applyUserAnswer(ws, k, t), before);
const msgs = sampleChatClient.messages;
const chatLines = sampleChatTranscript.messages.filter((m) => m.sender !== "" && !/omitted|encrypted/i.test(m.text));

function statusChip(d: DecisionItem) {
  if (isChangedLater(d)) return { label: "Changed", cls: "bg-[#0b0b0c] text-white" };
  if (d.status === "confirmed") return { label: "Confirmed", cls: "border border-emerald-300 bg-emerald-50 text-emerald-800" };
  if (d.status === "missing") return { label: "Missing", cls: "border border-red-200 bg-red-50 text-red-700" };
  return { label: "Unclear", cls: "border border-amber-300 bg-amber-50 text-amber-800" };
}

// ---- Stages -------------------------------------------------------------------------------------
function StageChat() {
  return (
    <div className="space-y-2">
      <p className={MONO}>WhatsApp · Priya (home bakery, Baner)</p>
      {chatLines.slice(0, 6).map((m) => {
        const client = m.sender === "Priya";
        return (
          <div key={m.id} className={`flex ${client ? "justify-start" : "justify-end"}`}>
            <p
              className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-[13.5px] leading-snug ${
                client ? "rounded-bl-sm bg-[#f1f1ef] text-[#0b0b0c]" : "rounded-br-sm bg-[#0b0b0c] text-white"
              }`}
            >
              {m.text}
              <span className={`ml-2 font-mono text-[10px] ${client ? "text-black/45" : "text-white/50"}`}>
                {formatSentAt(m)?.split(", ")[1]}
              </span>
            </p>
          </div>
        );
      })}
    </div>
  );
}

function StageDecisions({ ws }: { ws: typeof before }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className={MONO}>9 project decisions</p>
        <p className="font-mono text-[11px] text-[#0b0b0c]/70">
          {ws.readiness.confirmed}/{ws.readiness.total} confirmed
        </p>
      </div>
      <p className={`${SERIF} mt-1 text-6xl leading-none ${INK}`}>
        {ws.readiness.weighted}
        <span className="ml-1 font-sans text-sm text-[#0b0b0c]/50">/ 100</span>
      </p>
      <ul className="mt-4 divide-y divide-black/[0.07] border-y border-black/[0.07]">
        {ws.decisions.map((d) => {
          const c = statusChip(d);
          return (
            <li key={d.key} className="flex items-center justify-between gap-3 py-1.5">
              <span className="text-[13px] text-[#0b0b0c]/85">{DECISION_BY_KEY[d.key].label}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${c.cls}`}>{c.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function StageChanges() {
  return (
    <div className="space-y-3">
      <p className={MONO}>Changed later in the chat ({before.changeFlags.length})</p>
      {before.changeFlags.map((f) => (
        <div key={f.decisionKey} className="rounded-xl border border-black/10 p-3.5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#0b0b0c]">{DECISION_BY_KEY[f.decisionKey].label}</p>
            <span className="rounded-full bg-[#0b0b0c] px-2 py-0.5 text-[10.5px] font-semibold text-white">Changed</span>
          </div>
          <p className="mt-2 text-[13px] text-[#0b0b0c]/55 line-through decoration-black/30">
            &ldquo;{f.earlier.text}&rdquo; <span className="font-mono text-[10.5px] no-underline">[{provenanceLabel(f.earlier, msgs)}]</span>
          </p>
          <p className="mt-0.5 text-[13px] text-[#0b0b0c]">
            <span className="bg-[linear-gradient(transparent_60%,#ffe14d_60%)]">&ldquo;{f.later.text}&rdquo;</span>{" "}
            <span className="font-mono text-[10.5px] text-[#0b0b0c]/60">[{provenanceLabel(f.later, msgs)}]</span>
          </p>
        </div>
      ))}
      <p className="text-[12.5px] text-[#0b0b0c]/65">Neither version is picked for you. Both go to the client as one question.</p>
    </div>
  );
}

function StageLink() {
  return (
    <div className="mx-auto max-w-[17rem] rounded-[1.6rem] border-[6px] border-[#0b0b0c] bg-white p-3.5 shadow-[0_20px_40px_-25px_rgba(0,0,0,0.5)]">
      <p className="truncate rounded-md bg-[#f1f1ef] px-2 py-1 font-mono text-[9.5px] text-[#0b0b0c]/60">unvague…/answer#a=a1.eNpd…</p>
      <p className="mt-3 text-[13px] font-semibold text-[#0b0b0c]">Rahul has {before.questions.length > 5 ? 5 : before.questions.length} quick questions</p>
      <ol className="mt-2 space-y-2">
        {before.questions.slice(0, 3).map((q, i) => (
          <li key={q.id} className="rounded-lg border border-black/10 p-2 text-[11.5px] leading-snug text-[#0b0b0c]/85">
            <span className="font-mono text-[10px] text-[#0b0b0c]/50">{i + 1}. </span>
            {q.text.length > 92 ? `${q.text.slice(0, 90).trimEnd()}…` : q.text}
          </li>
        ))}
      </ol>
      <p className="mt-3 rounded-full bg-[#0b0b0c] py-1.5 text-center text-[11.5px] font-semibold text-white">Copy my answers</p>
      <p className="mt-2 text-center text-[10px] text-[#0b0b0c]/55">Nothing is sent to a server</p>
    </div>
  );
}

function StageKickoff() {
  const open = after.decisions.filter((d) => d.applies && d.status !== "confirmed");
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className={MONO}>Kickoff &amp; handoff · PDF</p>
        <p className="font-mono text-[11px] text-[#0b0b0c]/70">
          {before.readiness.weighted} → {after.readiness.weighted}
        </p>
      </div>
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b0b0c]/70">Confirmed</p>
      <ul className="mt-1 space-y-1">
        {after.decisions
          .filter((d) => d.status === "confirmed")
          .map((d) => (
            <li key={d.key} className="flex gap-2 text-[13px] text-[#0b0b0c]">
              <span aria-hidden="true">✓</span>
              {DECISION_BY_KEY[d.key].label}
            </li>
          ))}
      </ul>
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b0b0c]/70">Still open</p>
      <ul className="mt-1 space-y-1">
        {open.map((d) => (
          <li key={d.key} className="flex items-center justify-between text-[13px] text-[#0b0b0c]/80">
            {DECISION_BY_KEY[d.key].label}
            <span className="rounded border border-dashed border-black/30 px-1.5 font-mono text-[10px] text-[#0b0b0c]/70">To be confirmed</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- Chapters -----------------------------------------------------------------------------------
interface Chapter {
  stamp: string;
  title: ReactNode;
  body: ReactNode;
  stage: ReactNode;
  marker: ScopeMarkerState;
  score?: number;
}

const CHAPTERS: Chapter[] = [
  {
    stamp: "12 Jan · 10:02 am",
    title: "Priya sends the brief.",
    body: "Pages, a budget, a deadline and a look, all in half an hour of messages. It feels settled. Rahul is ready to quote.",
    stage: <StageChat />,
    marker: "calm",
  },
  {
    stamp: "12 Jan · 10:32 am",
    title: (
      <>
        It isn&apos;t <em className="italic">settled</em>.
      </>
    ),
    body: (
      <>
        &ldquo;Before Valentine&apos;s day&rdquo; is not a date. &ldquo;Modern&rdquo; is not a design. Only{" "}
        {before.readiness.confirmed} of 9 decisions have the client&apos;s own words behind them, so Unvague marks the
        rest and waits instead of guessing.
      </>
    ),
    stage: <StageDecisions ws={before} />,
    marker: "waiting",
    score: before.readiness.weighted,
  },
  {
    stamp: "13 Jan · 9:15 pm",
    title: "Then the next night, it moves.",
    body: "“Can we do 15k instead?” and “maybe skip the order page”. In a long chat these slip past. Here each one is caught, with both quotes, the message number and the time.",
    stage: <StageChanges />,
    marker: "changed",
  },
  {
    stamp: "Next · the answer link",
    title: "One link. Only the questions that matter.",
    body: "The top questions go to Priya as a link. She taps her answers on her phone and sends them back with one button. The answers live in the link itself.",
    stage: <StageLink />,
    marker: "waiting",
  },
  {
    stamp: "After the answers",
    title: (
      <>
        Three answers. <em className="italic">{before.readiness.weighted} → {after.readiness.weighted}.</em>
      </>
    ),
    body: "Say Priya answers the date, the budget and what “done” means. The score climbs, and the kickoff PDF lists what is agreed. Whatever is still open stays To be confirmed, never filled in for her.",
    stage: <StageKickoff />,
    marker: "waiting",
    score: after.readiness.weighted,
  },
];

function Stage({ chapter, marker = true }: { chapter: Chapter; marker?: boolean }) {
  return (
    <div className="relative pt-8">
      {marker ? <ScopeMarker state={chapter.marker} score={chapter.score} className="absolute right-7 top-[-2px] z-10" /> : null}
      <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.35)]">
        {chapter.stage}
      </div>
    </div>
  );
}

export function Storyline() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  // The score the figure sees only ever comes from a chapter that has one, so it perks up at the end.
  const score = CHAPTERS.slice(0, active + 1).reduce<number | undefined>((s, c) => c.score ?? s, undefined);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="story" aria-labelledby="story-title" className="scroll-mt-16 border-t border-black/10 bg-[#f6f6f4]">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0b0b0c]/65">One chat, start to kickoff</p>
        <h2 id="story-title" className={`mt-6 max-w-4xl ${SERIF} text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.04] ${INK}`}>
          Follow one real client chat through Unvague.{" "}
          <span className="bg-[linear-gradient(transparent_62%,#ffe14d_62%,#ffe14d_92%,transparent_92%)] italic [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">
            Nothing gets lost on the way.
          </span>
        </h2>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-[#0b0b0c]/70">
          Priya runs a home bakery; Rahul builds her website. Every quote, status and score below is worked out by the
          tool from this chat.
        </p>

        <div className="mt-16 grid gap-12 md:grid-cols-[1fr_24rem] md:gap-16">
          <ol className="relative border-l border-black/15">
            {CHAPTERS.map((c, i) => (
              <li
                key={c.stamp}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                className="relative pb-16 pl-8 last:pb-0 md:flex md:min-h-[62vh] md:flex-col md:justify-center md:pb-0"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[6px] top-1.5 h-[11px] w-[11px] rounded-full border border-[#0b0b0c] transition-colors duration-300 motion-reduce:transition-none md:top-1/2 ${
                    i <= active ? "bg-[#ffe14d]" : "bg-white"
                  }`}
                />
                <div
                  className={`transition-opacity duration-500 motion-reduce:transition-none ${i === active ? "md:opacity-100" : "md:opacity-35"}`}
                >
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#0b0b0c]/65">{c.stamp}</p>
                  <h3 className={`mt-3 ${SERIF} text-3xl leading-[1.08] sm:text-4xl ${INK}`}>{c.title}</h3>
                  <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#0b0b0c]/75">{c.body}</p>
                </div>
                {/* Phones: each chapter shows its own stage */}
                <div className="mt-6 md:hidden">
                  <Stage chapter={c} />
                </div>
              </li>
            ))}
          </ol>

          {/* Laptops: one stage that stays in view and changes with the chapter */}
          <div className="hidden md:block">
            <div className="sticky top-28">
              <div className="relative grid">
                {/* One figure for the whole story, so it reacts when the score changes */}
                <ScopeMarker state={CHAPTERS[active].marker} score={score} className="absolute right-7 top-[-2px] z-20" />
                {CHAPTERS.map((c, i) => (
                  <div
                    key={c.stamp}
                    aria-hidden={i !== active}
                    className={`col-start-1 row-start-1 transition-all duration-500 ease-out motion-reduce:transition-none ${
                      i === active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
                    }`}
                  >
                    <Stage chapter={c} marker={false} />
                  </div>
                ))}
              </div>
              <a
                href="#demo"
                className="mt-6 inline-flex min-h-10 items-center rounded-full bg-[#0b0b0c] px-5 text-sm font-semibold text-white hover:bg-black/80"
              >
                Open this exact chat in the tool →
              </a>
            </div>
          </div>
        </div>
        <a
          href="#demo"
          className="mt-10 inline-flex min-h-10 items-center rounded-full bg-[#0b0b0c] px-5 text-sm font-semibold text-white md:hidden"
        >
          Open this exact chat in the tool →
        </a>
      </div>
    </section>
  );
}
