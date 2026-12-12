"use client";

// Client answer form (Priority 2): renders up to 5 questions from the URL hash with quick options, short text, and "Copy my answers".

import { useState } from "react";
import { answersToReplyText } from "@/engine/answerLink";
import { DECISION_BY_KEY } from "@/lib/decisions";
import { ANSWER_LINK_LIMITS, type AnswerLinkPayload } from "@/types/briefready";

interface AnswerFormProps {
  payload: AnswerLinkPayload;
}

export function AnswerForm({ payload }: AnswerFormProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(() => payload.answers ?? {});
  const [copied, setCopied] = useState<boolean>(false);

  const replyText = answersToReplyText(payload, answers);

  function setAnswer(id: string, value: string) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    setCopied(false);
  }

  async function handleCopy() {
    if (!replyText) return;
    try {
      await navigator.clipboard.writeText(replyText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-black/55">
          Client questions &middot; Nothing stored on a server
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0b0b0c] sm:text-3xl">
          {payload.project || "Quick project questions"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-black/70">
          Pick an option or type a short answer for the questions you know. Leave any blank if you are not sure yet.
        </p>
      </div>

      <ol className="space-y-4">
        {payload.questions.map((q, index) => {
          const current = answers[q.id] ?? "";
          const topicLabel = q.id === "b-sections" ? "Sections" : DECISION_BY_KEY[q.key].label;

          return (
            <li
              key={q.id}
              className="rounded-2xl border border-black/10 bg-white p-5 shadow-xs"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-black/55">
                Question {index + 1} of {payload.questions.length} &middot; {topicLabel}
              </p>
              <p className="mt-1.5 text-base font-semibold leading-snug text-[#0b0b0c]">
                {q.text}
              </p>

              {q.options.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {q.options.map((opt) => {
                    const selected = current.trim() === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setAnswer(q.id, selected ? "" : opt)}
                        className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] ${
                          selected
                            ? "bg-[#0b0b0c] text-white"
                            : "border border-black/15 bg-[#fafaf9] text-[#0b0b0c] hover:bg-[#ffe14d]/40"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              <div className="mt-3">
                <label htmlFor={`answer-input-${q.id}`} className="sr-only">
                  Your answer for {topicLabel}
                </label>
                <input
                  id={`answer-input-${q.id}`}
                  type="text"
                  maxLength={ANSWER_LINK_LIMITS.maxAnswerChars}
                  value={current}
                  onChange={(event) => setAnswer(q.id, event.target.value)}
                  placeholder={q.options.length > 0 ? "Or type your own short answer..." : "Type your short answer..."}
                  className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#0b0b0c] placeholder:text-black/45 focus:border-[#0b0b0c] focus:outline-none focus:ring-2 focus:ring-black/15"
                />
              </div>
            </li>
          );
        })}
      </ol>

      <div className="rounded-2xl border border-black/10 bg-[#fafaf9] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#0b0b0c]">
              Ready to send back?
            </p>
            <p className="text-xs text-black/65">
              {replyText
                ? "Press Copy my answers and paste it into WhatsApp or email."
                : "Answer at least one question above to enable copying."}
            </p>
          </div>
          <button
            type="button"
            disabled={!replyText}
            onClick={() => void handleCopy()}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#0b0b0c] px-5 text-sm font-semibold text-white transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? "Copied! Paste into WhatsApp or email" : "Copy my answers"}
          </button>
        </div>

        {replyText ? (
          <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-black/10 bg-white p-3.5 font-mono text-xs leading-relaxed text-black/80">
            {replyText}
          </pre>
        ) : null}
      </div>
    </div>
  );
}