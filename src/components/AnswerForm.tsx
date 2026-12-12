"use client";

// The client's side of the answer link (Improvement 2). Reads the questions from
// the "#" part of the link, lets the client pick an option or type a short answer,
// and copies the answers as plain text to send back. Nothing is sent anywhere.
// First working version by Person A; Person B owns the design from here on.

import { useEffect, useState } from "react";
import { answersToReplyText, decodeAnswerLink, type DecodeResult } from "@/engine/answerLink";
import { ANSWER_LINK_LIMITS } from "@/types/briefready";

export function AnswerForm() {
  const [state, setState] = useState<DecodeResult | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  useEffect(() => {
    let cancelled = false;
    const read = () => {
      decodeAnswerLink(window.location.hash).then((r) => {
        if (!cancelled) setState(r);
      });
    };
    read();
    window.addEventListener("hashchange", read);
    return () => {
      cancelled = true;
      window.removeEventListener("hashchange", read);
    };
  }, []);

  if (!state) {
    return <p className="mx-auto max-w-2xl text-base text-slate-700">Opening the questions…</p>;
  }
  if (!state.ok) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-red-200 bg-white p-6">
        <h1 className="text-xl font-semibold text-slate-900">This link could not be opened</h1>
        <p className="mt-2 text-base text-slate-700">{state.error}</p>
      </div>
    );
  }

  const { payload } = state;
  const replyText = answersToReplyText(payload, answers);
  const answered = payload.questions.filter((q) => (answers[q.id] ?? "").trim()).length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(replyText);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">Unvague · {payload.project}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0b0b0c]">A few quick questions before work starts</h1>
      <p className="mt-3 text-base text-slate-700">
        Pick an option or type a short answer. Skip anything you are not sure about yet. When you are done, copy your
        answers and send them back on WhatsApp or email.
      </p>
      <p className="mt-2 text-sm text-slate-600">Nothing you type here is saved or sent anywhere by this page.</p>

      <ol className="mt-8 space-y-5">
        {payload.questions.map((q, i) => {
          const value = answers[q.id] ?? "";
          const set = (v: string) => {
            setAnswers((prev) => ({ ...prev, [q.id]: v }));
            setCopied(null);
          };
          return (
            <li key={q.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <label htmlFor={`answer-${q.id}`} className="block text-[15px] font-medium leading-relaxed text-slate-900">
                <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0b0b0c] text-xs font-semibold text-white">
                  {i + 1}
                </span>
                {q.text}
              </label>
              {q.options.length ? (
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`Options for question ${i + 1}`}>
                  {q.options.map((o) => (
                    <button
                      key={o}
                      type="button"
                      aria-pressed={value === o}
                      onClick={() => set(value === o ? "" : o)}
                      className={`min-h-10 rounded-full px-3.5 text-sm font-medium ring-1 transition-colors ${
                        value === o ? "bg-[#0b0b0c] text-white ring-[#0b0b0c]" : "bg-white text-slate-800 ring-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              ) : null}
              <input
                id={`answer-${q.id}`}
                type="text"
                value={value}
                maxLength={ANSWER_LINK_LIMITS.maxAnswerChars}
                onChange={(e) => set(e.target.value)}
                placeholder={q.options.length ? "Or type your own answer" : "Your answer"}
                className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base text-slate-900 placeholder:text-slate-500 focus:border-[#0b0b0c] focus:outline-none focus:ring-2 focus:ring-black/15"
              />
            </li>
          );
        })}
      </ol>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={copy}
            disabled={answered === 0}
            className="min-h-11 rounded-full bg-[#0b0b0c] px-5 text-sm font-semibold text-white disabled:opacity-40"
          >
            Copy my answers
          </button>
          <span className="text-sm text-slate-700" aria-live="polite">
            {copied === "yes"
              ? "Copied. Paste it into WhatsApp or email and send it back."
              : copied === "failed"
                ? "Could not copy automatically. Select the text below and copy it."
                : `${answered} of ${payload.questions.length} answered`}
          </span>
        </div>
        {answered > 0 ? (
          <textarea
            readOnly
            value={replyText}
            aria-label="Your answers as text"
            rows={Math.min(8, answered + 1)}
            className="mt-4 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-sm text-slate-800"
          />
        ) : null}
      </div>
    </div>
  );
}
