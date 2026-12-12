// "Anatomy of a brief": the real sample chat, run through the real engine, shown as
// three panels: Source (the client's messages) → Ledger (the 9 decisions) → Kickoff
// (the summary page). Static, no animation, no illustrations: what you see here is
// exactly what the tool produces for this chat.

import { createWorkspace } from "@/engine/workspace";
import { formatSentAt, isChangedLater, provenanceLabel } from "@/engine/chat";
import { DECISION_BY_KEY } from "@/lib/decisions";
import { TEMPLATES } from "@/data/templates";
import { sampleChatClient, sampleChatReview } from "@/data/sampleChat";
import type { DecisionItem } from "@/lib/types";

const ws = createWorkspace(sampleChatReview, sampleChatClient);
const messages = sampleChatClient.messages;

const INK = "text-[#0b0b0c]";
const LABEL = "font-mono text-xs uppercase tracking-[0.2em] text-[#0b0b0c]/65";
const TAG = "font-mono text-[11px] text-[#0b0b0c]/60";

function Badge({ d }: { d: DecisionItem }) {
  const [label, cls] = isChangedLater(d)
    ? ["Changed", "bg-[#0b0b0c] text-white ring-[#0b0b0c]"]
    : d.status === "confirmed"
      ? ["Confirmed", "bg-emerald-50 text-emerald-800 ring-emerald-200"]
      : d.status === "unclear"
        ? ["Unclear", "bg-yellow-50 text-yellow-800 ring-yellow-200"]
        : ["Missing", "bg-red-50 text-red-800 ring-red-200"];
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${cls}`}>{label}</span>;
}

function PanelHead({ n, title, note }: { n: string; title: string; note: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-black/10 px-5 py-3.5">
      <p className={`font-mono text-xs font-semibold uppercase tracking-[0.16em] ${INK}`}>
        <span className="text-[#0b0b0c]/45">{n}</span> {title}
      </p>
      <p className={TAG}>{note}</p>
    </div>
  );
}

export function BriefAnatomy() {
  const open = ws.decisions.filter((d) => d.applies && d.status !== "confirmed");
  const confirmed = ws.brief.filter((f) => f.value !== null);
  const missingSections = ws.sections.filter((s) => s.status === "notMentioned");

  return (
    <section id="anatomy" aria-labelledby="anatomy-title" className="scroll-mt-16 border-t border-black/10 bg-[#f6f6f4]">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <p className={LABEL}>Anatomy of a brief</p>
        <h2
          id="anatomy-title"
          className={`mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl ${INK}`}
        >
          Every line traces back to a message.
        </h2>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#0b0b0c]/70">
          A real WhatsApp chat, run through Unvague. Nothing below is a mock-up: each quote carries the message and time it
          came from, and anything the client did not settle stays To be confirmed.
        </p>

        <div className="mt-12 grid overflow-hidden rounded-2xl border border-black/10 bg-white lg:grid-cols-[0.95fr_1.25fr_1fr]">
          {/* 01 Source */}
          <div className="border-b border-black/10 lg:border-b-0 lg:border-r">
            <PanelHead n="01" title="Source" note={`${messages.length} messages · ${sampleChatClient.clientName}`} />
            <ol className="divide-y divide-black/[0.06]">
              {messages.map((m) => (
                <li key={m.id} className="px-5 py-3">
                  <p className={TAG}>
                    msg {m.index + 1} · {formatSentAt(m)}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#0b0b0c]/85">{m.text}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* 02 Ledger */}
          <div className="border-b border-black/10 lg:border-b-0 lg:border-r">
            <PanelHead n="02" title="Ledger" note={`${ws.readiness.confirmed} / ${ws.readiness.total} confirmed`} />
            <ul className="divide-y divide-black/[0.06]">
              {ws.decisions.map((d) => (
                <li key={d.key} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className={`text-sm font-semibold ${INK}`}>{DECISION_BY_KEY[d.key].label}</p>
                    <Badge d={d} />
                  </div>
                  {d.conflictQuote && d.quote ? (
                    <p className="mt-1 text-[13px] leading-relaxed text-[#0b0b0c]/80">
                      <span className="italic">&ldquo;{d.conflictQuote.text}&rdquo;</span>{" "}
                      <span className={TAG}>[{provenanceLabel(d.conflictQuote, messages)}]</span>
                      <span aria-hidden="true" className="mx-1.5 text-[#0b0b0c]/40">→</span>
                      <span className="sr-only">then</span>
                      <span className="italic">&ldquo;{d.quote.text}&rdquo;</span>{" "}
                      <span className={TAG}>[{provenanceLabel(d.quote, messages)}]</span>
                    </p>
                  ) : d.quote ? (
                    <p className="mt-1 text-[13px] leading-relaxed text-[#0b0b0c]/80">
                      <span className="italic">&ldquo;{d.quote.text}&rdquo;</span>{" "}
                      <span className={TAG}>[{provenanceLabel(d.quote, messages)}]</span>
                    </p>
                  ) : (
                    <p className="mt-1 text-[13px] text-[#0b0b0c]/60">Not mentioned in any message.</p>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* 03 Kickoff */}
          <div>
            <PanelHead n="03" title="Kickoff" note="PDF · made in your browser" />
            <div className="p-5">
              <div className="rounded-lg border border-black/10 p-5 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
                <p className={`font-display text-lg font-bold tracking-tight ${INK}`}>Kickoff &amp; Handoff Summary</p>
                <p className="mt-0.5 text-xs text-[#0b0b0c]/60">{TEMPLATES[ws.business.type].label} · from a WhatsApp chat</p>
                <div className="mt-4 rounded-md bg-red-50 px-3 py-2 ring-1 ring-red-200">
                  <p className="text-xs font-bold text-red-800">DRAFT — {open.length} open decisions</p>
                  <p className="mt-0.5 text-xs text-red-900/80">
                    Readiness {ws.readiness.confirmed} / {ws.readiness.total} · {ws.readiness.weighted} / 100
                  </p>
                </div>

                <p className={`mt-5 ${LABEL} !text-[10px]`}>Confirmed scope</p>
                <ul className="mt-2 space-y-2">
                  {confirmed.map((f) => (
                    <li key={f.key} className="text-[13px] leading-snug text-[#0b0b0c]/85">
                      <span className="font-semibold">{f.label}:</span> {f.value}
                    </li>
                  ))}
                </ul>

                <p className={`mt-5 ${LABEL} !text-[10px]`}>To be confirmed</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {open.map((d) => (
                    <li
                      key={d.key}
                      className="rounded bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200"
                    >
                      {DECISION_BY_KEY[d.key].label}
                    </li>
                  ))}
                  {missingSections.map((s) => (
                    <li
                      key={s.sectionId}
                      className="rounded bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200"
                    >
                      {s.label} page
                    </li>
                  ))}
                </ul>

                <p className="mt-5 border-t border-black/10 pt-3 text-[11px] leading-relaxed text-[#0b0b0c]/60">
                  Not a contract. Open items are listed first so nobody mistakes a draft for an agreed brief.
                </p>
              </div>
              <a
                href="#demo"
                className="mt-5 inline-flex min-h-10 items-center rounded-full bg-[#0b0b0c] px-4 text-sm font-semibold text-white hover:bg-black/80"
              >
                Open this chat in the tool →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
