"use client";

// Renders a single decision card (B5) with status label, quote, note, and inline "I know this" input.

import { useState } from "react";
import { allQuotes, DECISION_BY_KEY, isChangedLater, messageAt, provenanceLabel } from "@/engine";
import type { DecisionItem, DecisionKey, Quote } from "@/lib/types";
import type { ChatMessage } from "@/types/briefready";

interface DecisionCardProps {
  decision: DecisionItem;
  isSelected: boolean;
  onSelect: (key: DecisionKey) => void;
  onAnswer: (key: DecisionKey, text: string) => void;
  onInclude: (key: DecisionKey, applies: boolean) => void;
  /** The client's chat messages, so each quote can show which message and when. */
  messages?: ChatMessage[] | null;
  /** Scrolls the chat to a message when a source tag is clicked. */
  onJumpToMessage?: (messageId: string) => void;
}

/** Small monospace source label: "msg 3 · 12 Jan, 10:05 am", "request" or "client reply". */
function SourceTag({
  quote,
  messages,
  onJump,
}: {
  quote: Quote;
  messages: ChatMessage[] | null;
  onJump?: (messageId: string) => void;
}) {
  const label = `[${provenanceLabel(quote, messages)}]`;
  const message = quote.source === "request" && messages ? messageAt(messages, quote.start) : null;
  if (message && onJump) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onJump(message.id);
        }}
        title="Show this message in the chat"
        className="ml-1.5 whitespace-nowrap rounded font-mono text-[11px] not-italic text-slate-700 underline decoration-dotted underline-offset-2 hover:bg-[#ffe14d]/40 hover:text-[#0b0b0c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0b0b0c]"
      >
        {label}
      </button>
    );
  }
  return <span className="ml-1.5 whitespace-nowrap font-mono text-[11px] not-italic text-slate-600">{label}</span>;
}

function getDecisionBadge(decision: DecisionItem): { label: string; className: string } {
  if (!decision.applies) {
    return {
      label: "Not applicable",
      className: "border-slate-200 bg-slate-100 text-slate-600",
    };
  }
  if (decision.status === "confirmed") {
    if (decision.confirmedBy === "user") {
      return {
        label: "Confirmed by you",
        className: "border-emerald-200 bg-emerald-50 text-emerald-800",
      };
    }
    if (decision.confirmedBy === "reply") {
      return {
        label: "Confirmed from client reply",
        className: "border-emerald-200 bg-emerald-50 text-emerald-800",
      };
    }
    return {
      label: "Confirmed from request",
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }
  if (decision.status === "unclear") {
    return {
      label: "Unclear",
      className: "border-yellow-200 bg-yellow-50 text-yellow-800",
    };
  }
  if (isChangedLater(decision)) {
    return {
      label: "Changed",
      className: "border-[#0b0b0c] bg-[#0b0b0c] text-white",
    };
  }
  if (decision.status === "conflict") {
    return {
      label: "Conflict",
      className: "border-red-200 bg-red-50 text-red-800",
    };
  }
  return {
    label: "Missing",
    className: "border-red-200 bg-red-50 text-red-800",
  };
}

export function DecisionCard({
  decision,
  isSelected,
  onSelect,
  onAnswer,
  onInclude,
  messages = null,
  onJumpToMessage,
}: DecisionCardProps) {
  const sourceMessages = messages ?? null;
  const [editing, setEditing] = useState<boolean>(false);
  const [draft, setDraft] = useState<string>(decision.userValue ?? "");

  const badge = getDecisionBadge(decision);
  const info = DECISION_BY_KEY[decision.key];
  const isUserConfirmed = decision.status === "confirmed" && decision.confirmedBy === "user";
  const canEnterAnswer = decision.applies && (decision.status !== "confirmed" || isUserConfirmed);

  function openEditor() {
    setDraft(decision.userValue ?? "");
    setEditing(true);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onAnswer(decision.key, draft.trim());
    setEditing(false);
  }

  function handleClear() {
    setDraft("");
    onAnswer(decision.key, "");
    setEditing(false);
  }

  return (
    <div
      onClick={() => onSelect(decision.key)}
      className={`cursor-pointer rounded-lg border p-3.5 transition-colors ${
        isSelected
          ? "border-[#0b0b0c] bg-slate-50 ring-1 ring-black/25"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(decision.key);
          }}
          className="text-left text-[15px] font-semibold text-slate-900 hover:text-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
        >
          {info.label}
        </button>

        <div className="flex items-center gap-2">
          <span
            key={`${decision.status}-${decision.confirmedBy ?? ""}`}
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className} ${
              decision.status === "confirmed" ? "unvague-stamp" : ""
            }`}
          >
            {badge.label}
          </span>
          {!decision.applies ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onInclude(decision.key, true);
              }}
              className="text-xs font-medium text-[#0b0b0c] underline hover:text-black/70"
            >
              Include it
            </button>
          ) : null}
        </div>
      </div>

      {decision.status === "conflict" && (decision.conflictQuote || decision.quote) ? (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {decision.conflictQuote ? (
            <div className="rounded border border-red-200 bg-red-50/60 p-2 text-sm text-red-900">
              <span className="font-semibold">Earlier: </span>
              <span className="italic">&ldquo;{decision.conflictQuote.text}&rdquo;</span>
              <SourceTag quote={decision.conflictQuote} messages={sourceMessages} onJump={onJumpToMessage} />
            </div>
          ) : null}
          {decision.quote ? (
            <div className="rounded border border-red-200 bg-red-50/60 p-2 text-sm text-red-900">
              <span className="font-semibold">{decision.quote.source === "reply" ? "Reply: " : "Later: "}</span>
              <span className="italic">&ldquo;{decision.quote.text}&rdquo;</span>
              <SourceTag quote={decision.quote} messages={sourceMessages} onJump={onJumpToMessage} />
            </div>
          ) : null}
        </div>
      ) : isUserConfirmed && decision.userValue ? (
        <p className="mt-1.5 text-[15px] font-medium text-emerald-950">{decision.userValue}</p>
      ) : decision.quote ? (
        <ul className="mt-1.5 space-y-1">
          {allQuotes(decision).map((q) => (
            <li key={`${q.source}-${q.start}`} className="text-[15px] italic leading-relaxed text-slate-800">
              &ldquo;{q.text}&rdquo;
              <SourceTag quote={q} messages={sourceMessages} onJump={onJumpToMessage} />
            </li>
          ))}
        </ul>
      ) : null}

      {decision.note ? (
        <p className="mt-1 text-sm leading-relaxed text-slate-700">{decision.note}</p>
      ) : null}

      {canEnterAnswer ? (
        <div
          className="mt-2.5 border-t border-slate-100 pt-2"
          onClick={(event) => event.stopPropagation()}
        >
          {editing ? (
            <form onSubmit={handleSave} className="flex flex-wrap items-center gap-2">
              <label htmlFor={`answer-${decision.key}`} className="sr-only">
                Your answer for {info.label}
              </label>
              <input
                id={`answer-${decision.key}`}
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={`Enter ${info.label.toLowerCase()}...`}
                className="min-w-[180px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b0b0c] focus:outline-none focus:ring-2 focus:ring-black/15"
              />
              <button
                type="submit"
                className="rounded-md bg-[#0b0b0c] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-black/80"
              >
                Save
              </button>
              {isUserConfirmed ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="text-xs font-medium text-slate-600 underline hover:text-slate-800"
              >
                Cancel
              </button>
            </form>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openEditor}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              >
                {isUserConfirmed ? "Edit answer" : "I know this"}
              </button>
              {isUserConfirmed ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-medium text-slate-600 underline hover:text-slate-800"
                >
                  Clear
                </button>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}