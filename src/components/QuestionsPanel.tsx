"use client";

// Ranked client questions panel (B8) with inline editing, single-question copy, and Copy all.

import { useState } from "react";
import { DECISION_BY_KEY, blocksStart } from "@/engine";
import type { ClientQuestion } from "@/lib/types";

interface QuestionsPanelProps {
  questions: ClientQuestion[];
  highlightedQuestionId: string | null;
  onEditQuestion: (id: string, text: string) => void;
  whatsappText: string;
  emailText: string;
}

export function QuestionsPanel({
  questions,
  highlightedQuestionId,
  onEditQuestion,
  whatsappText,
  emailText,
}: QuestionsPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedFormat, setCopiedFormat] = useState<"chat" | "email" | null>(null);

  async function handleCopyFormat(format: "chat" | "email") {
    try {
      await navigator.clipboard.writeText(format === "chat" ? whatsappText : emailText);
      setCopiedFormat(format);
      window.setTimeout(() => setCopiedFormat((prev) => (prev === format ? null : prev)), 2000);
    } catch {
      setCopiedFormat(null);
    }
  }

  function startEdit(question: ClientQuestion) {
    setEditingId(question.id);
    setDraft(question.text);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    onEditQuestion(id, draft.trim());
    setEditingId(null);
  }

  async function handleCopyOne(question: ClientQuestion) {
    try {
      await navigator.clipboard.writeText(question.text);
      setCopiedId(question.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === question.id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  }

  async function handleCopyAll() {
    if (questions.length === 0) return;
    const text = questions.map((q, index) => `${index + 1}. ${q.text}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      setCopiedAll(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Questions to send ({questions.length})
          </h2>
          <p className="text-xs text-slate-600">
            Ranked by what blocks work most. Edit or copy into WhatsApp or email.
          </p>
        </div>

        {questions.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopyFormat("chat")}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
            >
              {copiedFormat === "chat" ? "Copied!" : "Copy as WhatsApp message"}
            </button>
            <button
              type="button"
              onClick={() => void handleCopyFormat("email")}
              className="rounded-lg bg-[#0b0b0c] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
            >
              {copiedFormat === "email" ? "Copied!" : "Copy as email"}
            </button>
            <button
              type="button"
              onClick={() => void handleCopyAll()}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
            >
              {copiedAll ? "Copied!" : "Copy list"}
            </button>
          </div>
        ) : null}
      </div>

      {questions.length === 0 ? (
        <p className="mt-4 text-sm font-medium text-emerald-700">
          Nothing to ask &mdash; this brief is ready.
        </p>
      ) : (
        <ol className="mt-4 space-y-3">
          {questions.map((question, index) => {
            const isHighlighted = highlightedQuestionId === question.id;
            const isEditing = editingId === question.id;
            const decisionLabel = DECISION_BY_KEY[question.decision].label;

            return (
              <li
                key={question.id}
                id={`question-${question.id}`}
                className={`rounded-lg border p-3.5 transition-colors ${
                  isHighlighted
                    ? "border-amber-400 bg-amber-50/70 ring-1 ring-amber-300"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                    Q{index + 1} &middot; {decisionLabel}
                    {blocksStart(question.decision) ? (
                      <span className="rounded-full bg-[#0b0b0c] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#ffe14d]">
                        Blocks the start
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                        Can wait
                      </span>
                    )}
                  </span>

                  <div className="flex items-center gap-2">
                    {!isEditing ? (
                      <button
                        type="button"
                        onClick={() => startEdit(question)}
                        className="text-xs font-medium text-[#0b0b0c] underline hover:text-black/70"
                      >
                        Edit
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => void handleCopyOne(question)}
                      className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {copiedId === question.id ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <form
                    onSubmit={(event) => handleSave(event, question.id)}
                    className="mt-2 space-y-2"
                  >
                    <label htmlFor={`question-edit-${question.id}`} className="sr-only">
                      Edit question {index + 1}
                    </label>
                    <textarea
                      id={`question-edit-${question.id}`}
                      rows={2}
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-[#0b0b0c] focus:outline-none focus:ring-2 focus:ring-[#ffe14d]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="rounded-md bg-[#0b0b0c] px-2.5 py-1 text-xs font-semibold text-white hover:bg-black/80"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onEditQuestion(question.id, "");
                          setEditingId(null);
                        }}
                        className="text-xs font-medium text-slate-600 underline hover:text-slate-800"
                      >
                        Restore original
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-xs font-medium text-slate-600 underline hover:text-slate-800"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                    {question.text}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}