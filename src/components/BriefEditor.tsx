"use client";

// Editable project brief (B7): displays confirmed fields, marks unresolved fields To be confirmed, shows scope changes, and copies plain text.

import { useState } from "react";
import { TO_BE_CONFIRMED } from "@/engine";
import type { BriefField, ConfirmedBy, DecisionKey, ScopeChange } from "@/lib/types";

interface BriefEditorProps {
  brief: BriefField[];
  scopeChanges: ScopeChange[];
  onAnswer: (key: DecisionKey, text: string) => void;
  onInclude: (key: DecisionKey, applies: boolean) => void;
}

function getBasisBadge(basis: ConfirmedBy | null): { label: string; className: string } | null {
  if (basis === "request") {
    return {
      label: "Confirmed from request",
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }
  if (basis === "reply") {
    return {
      label: "Confirmed from client reply",
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }
  if (basis === "user") {
    return {
      label: "Confirmed by you",
      className: "border-blue-200 bg-blue-50 text-blue-800",
    };
  }
  return null;
}

function formatBriefPlainText(brief: BriefField[], scopeChanges: ScopeChange[]): string {
  const lines = ["PROJECT BRIEF", ""];
  for (const field of brief) {
    if (!field.applies) {
      lines.push(`${field.label}: Not applicable`);
    } else if (field.value) {
      lines.push(`${field.label}: ${field.value}`);
    } else {
      lines.push(`${field.label}: ${TO_BE_CONFIRMED}`);
    }
  }
  if (scopeChanges.length > 0) {
    lines.push("", "ADDED IN REPLY (SCOPE CHANGES)");
    for (const change of scopeChanges) {
      lines.push(`- "${change.quote.text}" (${change.note})`);
    }
  }
  return lines.join("\n");
}

export function BriefEditor({ brief, scopeChanges, onAnswer, onInclude }: BriefEditorProps) {
  const [editingKey, setEditingKey] = useState<DecisionKey | null>(null);
  const [draft, setDraft] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  function startEdit(field: BriefField) {
    setEditingKey(field.key);
    setDraft(field.value ?? "");
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>, key: DecisionKey) {
    event.preventDefault();
    onAnswer(key, draft.trim());
    setEditingKey(null);
  }

  async function handleCopyBrief() {
    try {
      await navigator.clipboard.writeText(formatBriefPlainText(brief, scopeChanges));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Editable Brief</h2>
          <p className="text-xs text-slate-500">
            Filled only from confirmed details. Unresolved fields stay {TO_BE_CONFIRMED}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleCopyBrief()}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {copied ? "Copied!" : "Copy brief"}
        </button>
      </div>

      <ul className="mt-4 divide-y divide-slate-100">
        {brief.map((field) => {
          const basisBadge = getBasisBadge(field.basis);
          const isEditing = editingKey === field.key;

          if (!field.applies) {
            return (
              <li
                key={field.key}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm text-slate-400"
              >
                <div>
                  <span className="font-medium text-slate-500">{field.label}</span>
                  <span className="ml-2 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                    Not applicable
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onInclude(field.key, true)}
                  className="text-xs font-medium text-indigo-700 underline hover:text-indigo-900"
                >
                  Include it
                </button>
              </li>
            );
          }

          return (
            <li key={field.key} className="py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{field.label}</span>
                  {basisBadge ? (
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${basisBadge.className}`}>
                      {basisBadge.label}
                    </span>
                  ) : null}
                </div>

                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => startEdit(field)}
                    className="text-xs font-medium text-indigo-700 underline hover:text-indigo-900"
                  >
                    {field.value ? "Edit" : "Fill in"}
                  </button>
                ) : null}
              </div>

              {isEditing ? (
                <form
                  onSubmit={(event) => handleSave(event, field.key)}
                  className="mt-2 flex flex-wrap items-center gap-2"
                >
                  <label htmlFor={`brief-input-${field.key}`} className="sr-only">
                    {field.label}
                  </label>
                  <input
                    id={`brief-input-${field.key}`}
                    type="text"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder={`Enter ${field.label.toLowerCase()} (leave empty to reset)...`}
                    className="min-w-[200px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingKey(null)}
                    className="text-xs font-medium text-slate-500 underline hover:text-slate-800"
                  >
                    Cancel
                  </button>
                </form>
              ) : field.value ? (
                <p className="mt-1 text-sm text-slate-800">{field.value}</p>
              ) : (
                <p className="mt-1">
                  <span className="inline-block rounded bg-orange-50 px-2 py-0.5 font-mono text-xs font-semibold text-orange-700 ring-1 ring-orange-200">
                    {TO_BE_CONFIRMED}
                  </span>
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {scopeChanges.length > 0 ? (
        <div className="mt-4 border-t border-slate-200 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-orange-800">
            Scope changes
          </h3>
          <ul className="mt-2 space-y-2">
            {scopeChanges.map((change, index) => (
              <li
                key={`${change.quote.start}-${index}`}
                className="rounded-lg border border-orange-200 bg-orange-50/60 p-3 text-sm"
              >
                <span className="inline-block rounded-full border border-orange-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-orange-800">
                  Added in reply &mdash; scope change
                </span>
                <p className="mt-1.5 italic text-slate-800">&ldquo;{change.quote.text}&rdquo;</p>
                {change.note ? <p className="mt-0.5 text-xs text-slate-600">{change.note}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}