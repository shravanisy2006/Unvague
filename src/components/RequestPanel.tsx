"use client";

// Renders the original request and client reply as sliced React spans (B4), highlighting quotes and underlining vague words.

import { allQuotes, DECISION_BY_KEY, formatSentAt, linkQuote } from "@/engine";
import type { DecisionItem, DecisionKey, Quote, TextSource, VagueFlag } from "@/lib/types";
import type { ClientChatText } from "@/types/briefready";
import { VagueWordPopover } from "./VagueWordPopover";

interface RequestPanelProps {
  request: string;
  reply: string | null;
  vagueFlags: VagueFlag[];
  selectedDecision: DecisionItem | null;
  selectedFlag: VagueFlag | null;
  onSelectFlag: (flag: VagueFlag | null) => void;
  onJumpToQuestion: (questionId: string) => void;
  decisions: DecisionItem[];
  onSelectDecision: (key: DecisionKey) => void;
  chat?: ClientChatText | null;
  onJumpToMessage?: (messageId: string) => void;
}

type StatusKind = "confirmed" | "unclear";

interface StatusRange {
  key: DecisionKey;
  kind: StatusKind;
  start: number;
  end: number;
}

/** Every quote the client actually wrote, coloured by what it settled. */
function statusRanges(decisions: DecisionItem[], source: TextSource, length: number): StatusRange[] {
  const out: StatusRange[] = [];
  for (const d of decisions) {
    if (!d.applies || !d.quote || d.confirmedBy === "user") continue;
    const kind: StatusKind | null = d.status === "confirmed" ? "confirmed" : d.status === "unclear" || d.status === "conflict" ? "unclear" : null;
    const range = kind ? clampRange(d.quote, source, length) : null;
    if (kind && range) out.push({ key: d.key, kind, ...range });
  }
  return out;
}

interface TextSlice {
  start: number;
  end: number;
  text: string;
  quoteKind: "primary" | "conflict" | null;
  flag: VagueFlag | null;
  status: StatusRange | null;
}

function isSameFlag(a: VagueFlag | null, b: VagueFlag | null): boolean {
  if (!a || !b) return false;
  return a.source === b.source && a.start === b.start && a.end === b.end && a.term === b.term;
}

function clampRange(quote: Quote | null, source: TextSource, length: number): { start: number; end: number } | null {
  if (!quote || quote.source !== source) return null;
  const start = Math.max(0, Math.min(length, quote.start));
  const end = Math.max(start, Math.min(length, quote.end));
  return end > start ? { start, end } : null;
}

function sliceAnnotatedText(
  text: string,
  source: TextSource,
  flags: VagueFlag[],
  primaryQuote: Quote | null,
  conflictQuote: Quote | null,
  statuses: StatusRange[],
): TextSlice[] {
  const length = text.length;
  if (length === 0) return [];

  const primary = clampRange(primaryQuote, source, length);
  const conflict = clampRange(conflictQuote, source, length);
  const sourceFlags = flags
    .filter((flag) => flag.source === source)
    .map((flag) => ({
      flag,
      start: Math.max(0, Math.min(length, flag.start)),
      end: Math.max(0, Math.min(length, flag.end)),
    }))
    .filter((item) => item.end > item.start);

  const boundaries = new Set<number>([0, length]);
  if (primary) {
    boundaries.add(primary.start);
    boundaries.add(primary.end);
  }
  if (conflict) {
    boundaries.add(conflict.start);
    boundaries.add(conflict.end);
  }
  for (const item of sourceFlags) {
    boundaries.add(item.start);
    boundaries.add(item.end);
  }
  for (const item of statuses) {
    boundaries.add(item.start);
    boundaries.add(item.end);
  }

  const sorted = Array.from(boundaries).sort((a, b) => a - b);
  const slices: TextSlice[] = [];

  for (let i = 0; i < sorted.length - 1; i += 1) {
    const start = sorted[i];
    const end = sorted[i + 1];
    if (end <= start) continue;

    const inPrimary = primary !== null && start >= primary.start && end <= primary.end;
    const inConflict = conflict !== null && start >= conflict.start && end <= conflict.end;
    const quoteKind: TextSlice["quoteKind"] = inPrimary
      ? "primary"
      : inConflict
        ? "conflict"
        : null;

    const matchingFlag =
      sourceFlags.find((item) => !item.flag.aiSuggested && start >= item.start && end <= item.end)?.flag ??
      sourceFlags.find((item) => start >= item.start && end <= item.end)?.flag ??
      null;

    slices.push({
      start,
      end,
      text: text.slice(start, end),
      quoteKind,
      flag: matchingFlag,
      // "unclear" wins over "confirmed" where two quotes overlap
      status:
        statuses.find((item) => item.kind === "unclear" && start >= item.start && end <= item.end) ??
        statuses.find((item) => start >= item.start && end <= item.end) ??
        null,
    });
  }

  return slices;
}

function AnnotatedText({
  text,
  source,
  flags,
  primaryQuote,
  conflictQuote,
  selectedFlag,
  onSelectFlag,
  decisions,
  onSelectDecision,
}: {
  decisions: DecisionItem[];
  onSelectDecision: (key: DecisionKey) => void;
  text: string;
  source: TextSource;
  flags: VagueFlag[];
  primaryQuote: Quote | null;
  conflictQuote: Quote | null;
  selectedFlag: VagueFlag | null;
  onSelectFlag: (flag: VagueFlag | null) => void;
}) {
  const slices = sliceAnnotatedText(
    text,
    source,
    flags,
    primaryQuote,
    conflictQuote,
    statusRanges(decisions, source, text.length),
  );

  return (
    <p className="mt-3 whitespace-pre-wrap text-sm leading-[1.9] text-slate-800">
      {slices.map((slice) => {
        const statusClass =
          slice.status?.kind === "confirmed"
            ? "bg-emerald-100/70 shadow-[inset_0_-2px_0_#10b981]"
            : slice.status?.kind === "unclear"
              ? "bg-yellow-100/70"
              : "";
        const quoteClass =
          slice.quoteKind === "primary"
            ? "bg-[#0b0b0c] text-white"
            : slice.quoteKind === "conflict"
              ? "bg-red-100/90 text-red-950"
              : statusClass;

        if (slice.flag) {
          const active = isSameFlag(slice.flag, selectedFlag);
          const underlineClass = slice.flag.aiSuggested
            ? "underline decoration-yellow-300 decoration-dashed decoration-1 underline-offset-4"
            : "underline decoration-yellow-400 decoration-2 underline-offset-4";
          const activeClass = active ? "rounded-xs bg-yellow-100/90 ring-1 ring-yellow-400" : "";

          return (
            <button
              key={`${source}-${slice.start}-${slice.end}`}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectFlag(active ? null : slice.flag)}
              title={`Vague word: "${slice.flag.term}". Click to inspect.`}
              className={`inline cursor-pointer appearance-none border-0 bg-transparent p-0 text-left font-inherit leading-inherit transition-colors hover:bg-yellow-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] ${quoteClass} ${underlineClass} ${activeClass}`}
            >
              {slice.text}
            </button>
          );
        }

        if (slice.quoteKind) {
          return (
            <mark
              key={`${source}-${slice.start}-${slice.end}`}
              className={quoteClass}
            >
              {slice.text}
            </mark>
          );
        }

        if (slice.status) {
          const label = DECISION_BY_KEY[slice.status.key].label;
          return (
            <button
              key={`${source}-${slice.start}-${slice.end}`}
              type="button"
              onClick={() => onSelectDecision(slice.status!.key)}
              title={`${slice.status.kind === "confirmed" ? "Confirmed" : "Unclear"}: ${label}. Click to open.`}
              className={`inline cursor-pointer appearance-none border-0 p-0 text-left font-inherit leading-inherit text-slate-900 transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] ${quoteClass}`}
            >
              {slice.text}
            </button>
          );
        }

        return (
          <span key={`${source}-${slice.start}-${slice.end}`}>
            {slice.text}
          </span>
        );
      })}
    </p>
  );
}

export function RequestPanel({
  request,
  reply,
  vagueFlags,
  selectedDecision,
  selectedFlag,
  onSelectFlag,
  onJumpToQuestion,
  decisions,
  onSelectDecision,
  chat = null,
  onJumpToMessage,
}: RequestPanelProps) {
  const missing = decisions.filter((d) => d.applies && d.status === "missing");
  const primaryQuote = selectedDecision?.quote ?? null;
  const conflictQuote = selectedDecision?.conflictQuote ?? null;
  const selectedLabel = selectedDecision ? DECISION_BY_KEY[selectedDecision.key].label : null;
  const hasAiSuggested = vagueFlags.some((flag) => flag.aiSuggested);

  return (
    <section
      aria-label="Client messages"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Original request
        </h2>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-3 bg-emerald-100 shadow-[inset_0_-2px_0_#10b981]" />
            Confirmed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-3 bg-yellow-100" />
            Unclear
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-3 bg-[#0b0b0c]" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="underline decoration-yellow-400 decoration-2 underline-offset-2">
              Vague
            </span>
          </span>
          {hasAiSuggested ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="underline decoration-yellow-300 decoration-dashed decoration-1 underline-offset-2">
                AI-suggested
              </span>
            </span>
          ) : null}
        </div>
      </div>

      {selectedDecision ? (
        <div className="mt-3 space-y-2 text-xs text-slate-600">
          <p>
            {primaryQuote ? (
              <>
                Highlighting quote for <span className="font-semibold text-slate-900">{selectedLabel}</span>
                {conflictQuote ? " (and earlier conflicting quote)" : ""}.
              </>
            ) : (
              <>
                No client quote in the text for <span className="font-semibold text-slate-900">{selectedLabel}</span>.
              </>
            )}
          </p>
          {chat && onJumpToMessage ? (
            <div className="flex flex-wrap gap-1.5">
              {allQuotes(selectedDecision).map((q, idx) => {
                const ref = linkQuote(q, chat.messages);
                if (!ref.messageId) return null;
                const timeLabel = ref.sentAt ? formatSentAt({ sentAt: ref.sentAt, rawDate: "" }) : "Message";
                return (
                  <button
                    key={`${q.start}-${idx}`}
                    type="button"
                    onClick={() => onJumpToMessage(ref.messageId!)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#fafaf9] px-2.5 py-1 text-[11px] font-medium text-[#0b0b0c] hover:bg-[#ffe14d]/40"
                  >
                    <span className="font-mono">{timeLabel}</span>
                    <span className="max-w-[16rem] truncate italic">&ldquo;{q.text}&rdquo;</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 text-xs text-slate-600">
          Click a decision on the right to highlight its quote, or click any underlined word to see why it is vague.
        </p>
      )}

      <AnnotatedText
        text={request}
        source="request"
        flags={vagueFlags}
        primaryQuote={primaryQuote}
        conflictQuote={conflictQuote}
        selectedFlag={selectedFlag}
        onSelectFlag={onSelectFlag}
        decisions={decisions}
        onSelectDecision={onSelectDecision}
      />

      {missing.length > 0 ? (
        <div className="mt-4 border-t border-dashed border-slate-200 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
            Not mentioned at all ({missing.length})
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {missing.map((d) => (
              <li key={d.key}>
                <button
                  type="button"
                  onClick={() => onSelectDecision(d.key)}
                  className="rounded-md border border-dashed border-red-300 bg-red-50/60 px-2 py-0.5 text-xs font-medium text-red-800 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
                >
                  {DECISION_BY_KEY[d.key].label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 border-t border-dashed border-slate-200 pt-3 text-xs font-medium text-emerald-700">
          Every decision is at least mentioned by the client.
        </p>
      )}

      {reply ? (
        <div className="mt-5 border-t border-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Client&apos;s reply
          </h3>
          <AnnotatedText
            text={reply}
            source="reply"
            flags={vagueFlags}
            primaryQuote={primaryQuote}
            conflictQuote={conflictQuote}
            selectedFlag={selectedFlag}
            onSelectFlag={onSelectFlag}
            decisions={decisions}
            onSelectDecision={onSelectDecision}
          />
        </div>
      ) : null}

      {selectedFlag ? (
        <VagueWordPopover
          flag={selectedFlag}
          onJumpToQuestion={onJumpToQuestion}
          onClose={() => onSelectFlag(null)}
        />
      ) : null}
    </section>
  );
}