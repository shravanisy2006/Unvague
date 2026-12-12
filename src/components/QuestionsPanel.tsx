"use client";

// Ranked client questions panel (B8 + Priority 2) with inline editing, copy formats, and Create client link.

import { useState } from "react";
import { DECISION_BY_KEY, blocksStart } from "@/engine";
import { createAnswerLink } from "@/engine/answerLink";
import type { ClientQuestion, Workspace } from "@/lib/types";

interface QuestionsPanelProps {
  questions: ClientQuestion[];
  highlightedQuestionId: string | null;
  onEditQuestion: (id: string, text: string) => void;
  whatsappText: string;
  emailText: string;
  ws?: Workspace;
}

export function QuestionsPanel({
  questions,
  highlightedQuestionId,
  onEditQuestion,
  whatsappText,
  emailText,
  ws,
}: QuestionsPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedFormat, setCopiedFormat] = useState<"chat" | "email" | null>(null);
  const [clientLink, setClientLink] = useState<{ url: string; count: number; left: number; copied: boolean } | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);

  async function handleCreateLink() {
    if (!ws) return;
    setLinkError(null);
    const created = await createAnswerLink(ws, window.location.origin);
    if (!created) {
      setLinkError("Could not fit the questions into a shareable link.");
      return;
    }
    let copied = false;
    try {
      await navigator.clipboard.writeText(created.url);
      copied = true;
    } catch {
      copied = false;
    }
    setClientLink({ ...created, copied });
  }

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
            {ws ? (
              <button
                type="button"
                onClick={() => void handleCreateLink()}
                className="rounded-lg bg-[#ffe14d] px-3 py-1.5 text-xs font-semibold text-[#0b0b0c] ring-1 ring-black/15 transition-colors hover:bg-[#ffda1f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c]"
              >
                {clientLink?.copied ? "Client link copied!" : "Create client link"}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {linkError ? (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          {linkError}
        </p>
      ) : null}

      {clientLink ? (
        <div className="mt-3 rounded-lg border border-black/10 bg-[#fafaf9] p-3 text-xs text-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[#0b0b0c]">
              {clientLink.copied ? "Link copied to clipboard" : "Shareable client link ready"} ({clientLink.count} question{clientLink.count === 1 ? "" : "s"}
              {clientLink.left > 0 ? `, ${clientLink.left} left out to keep the link short` : ""})
            </span>
            <a
              href={clientLink.url}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#0b0b0c] underline"
            >
              Open link &rarr;
            </a>
          </div>
          <p className="mt-1.5 break-all font-mono text-[11px] text-slate-500">
            {clientLink.url}
          </p>
        </div>
      ) : null}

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
                    ? "border-[#0b0b0c] bg-slate-50 ring-1 ring-black/20"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                    Q{index + 1} &middot; {decisionLabel}
                    {blocksStart(question.decision) ? (
                      <span className="rounded-full bg-[#0b0b0c] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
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
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-[#0b0b0c] focus:outline-none focus:ring-2 focus:ring-black/15"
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