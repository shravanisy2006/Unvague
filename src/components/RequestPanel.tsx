"use client";

// Renders the original request and client reply as sliced React spans (B4), highlighting quotes and underlining vague words.

import { DECISION_BY_KEY } from "@/engine";
import type { DecisionItem, Quote, TextSource, VagueFlag } from "@/lib/types";
import { VagueWordPopover } from "./VagueWordPopover";

interface RequestPanelProps {
  request: string;
  reply: string | null;
  vagueFlags: VagueFlag[];
  selectedDecision: DecisionItem | null;
  selectedFlag: VagueFlag | null;
  onSelectFlag: (flag: VagueFlag | null) => void;
  onJumpToQuestion: (questionId: string) => void;
}

interface TextSlice {
  start: number;
  end: number;
  text: string;
  quoteKind: "primary" | "conflict" | null;
  flag: VagueFlag | null;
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
}: {
  text: string;
  source: TextSource;
  flags: VagueFlag[];
  primaryQuote: Quote | null;
  conflictQuote: Quote | null;
  selectedFlag: VagueFlag | null;
  onSelectFlag: (flag: VagueFlag | null) => void;
}) {
  const slices = sliceAnnotatedText(text, source, flags, primaryQuote, conflictQuote);

  return (
    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
      {slices.map((slice) => {
        const quoteClass =
          slice.quoteKind === "primary"
            ? "rounded-xs bg-indigo-100/90 px-0.5 text-slate-950"
            : slice.quoteKind === "conflict"
              ? "rounded-xs bg-red-100/90 px-0.5 text-red-950"
              : "";

        if (slice.flag) {
          const active = isSameFlag(slice.flag, selectedFlag);
          const underlineClass = slice.flag.aiSuggested
            ? "underline decoration-amber-300 decoration-dashed decoration-1 underline-offset-4"
            : "underline decoration-amber-500 decoration-2 underline-offset-4";
          const activeClass = active ? "rounded-xs bg-amber-100/90 ring-1 ring-amber-400" : "";

          return (
            <button
              key={`${source}-${slice.start}-${slice.end}`}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectFlag(active ? null : slice.flag)}
              title={`Vague word: "${slice.flag.term}". Click to inspect.`}
              className={`inline cursor-pointer appearance-none border-0 bg-transparent p-0 text-left font-inherit leading-inherit transition-colors hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${quoteClass} ${underlineClass} ${activeClass}`}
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
}: RequestPanelProps) {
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
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-3 rounded-xs bg-indigo-100 ring-1 ring-indigo-200" />
            Selected quote
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="underline decoration-amber-500 decoration-2 underline-offset-2">
              Vague
            </span>
          </span>
          {hasAiSuggested ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="underline decoration-amber-300 decoration-dashed decoration-1 underline-offset-2">
                AI-suggested
              </span>
            </span>
          ) : null}
        </div>
      </div>

      {selectedDecision ? (
        <p className="mt-3 text-xs text-slate-600">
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
      ) : (
        <p className="mt-3 text-xs text-slate-500">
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
      />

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