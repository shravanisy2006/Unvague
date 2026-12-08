"use client";

// Renders a single decision card (B5) with status label, quote, note, and inline "I already know this" input.

import { useState } from "react";
import { DECISION_BY_KEY } from "@/engine";
import type { DecisionItem, DecisionKey } from "@/lib/types";

interface DecisionCardProps {
  decision: DecisionItem;
  isSelected: boolean;
  onSelect: (key: DecisionKey) => void;
  onAnswer: (key: DecisionKey, text: string) => void;
  onInclude: (key: DecisionKey, applies: boolean) => void;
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
        className: "border-blue-200 bg-blue-50 text-blue-800",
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
      className: "border-amber-200 bg-amber-50 text-amber-800",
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
}: DecisionCardProps) {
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
          ? "border-[#0b0b0c] bg-[#fffbe6] ring-1 ring-[#e8cf4a]"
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
          className="text-left text-sm font-semibold text-slate-900 hover:text-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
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
            <div className="rounded border border-red-200 bg-red-50/60 p-2 text-xs text-red-900">
              <span className="font-semibold">Earlier: </span>
              <span className="italic">&ldquo;{decision.conflictQuote.text}&rdquo;</span>
            </div>
          ) : null}
          {decision.quote ? (
            <div className="rounded border border-red-200 bg-red-50/60 p-2 text-xs text-red-900">
              <span className="font-semibold">Reply: </span>
              <span className="italic">&ldquo;{decision.quote.text}&rdquo;</span>
            </div>
          ) : null}
        </div>
      ) : isUserConfirmed && decision.userValue ? (
        <p className="mt-1.5 text-sm font-medium text-blue-950">{decision.userValue}</p>
      ) : decision.quote ? (
        <p className="mt-1.5 text-sm italic text-slate-700">
          &ldquo;{decision.quote.text}&rdquo;
        </p>
      ) : null}

      {decision.note ? (
        <p className="mt-1 text-xs text-slate-600">{decision.note}</p>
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
                className="min-w-[180px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0b0b0c] focus:outline-none focus:ring-2 focus:ring-[#ffe14d]"
              />
              <button
                type="submit"
                className="rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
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
                className="text-xs font-medium text-slate-500 underline hover:text-slate-800"
              >
                Cancel
              </button>
            </form>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openEditor}
                className="text-xs font-medium text-[#0b0b0c] underline hover:text-black/70"
              >
                {isUserConfirmed ? "Edit your answer" : "I already know this"}
              </button>
              {isUserConfirmed ? (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-medium text-slate-500 underline hover:text-slate-800"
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