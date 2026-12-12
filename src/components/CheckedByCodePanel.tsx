"use client";

// "Checked by code" (B5b): proof that the AI's answer was verified by plain code
// before anything reached the screen. Built from the decisions and guardrailLog.

import { useState } from "react";
import { DECISION_BY_KEY } from "@/engine";
import type { DecisionItem, GuardrailEvent } from "@/lib/types";

interface CheckedByCodePanelProps {
  decisions: DecisionItem[];
  guardrailLog: GuardrailEvent[];
}

const EVENT_LABEL: Record<GuardrailEvent["kind"], string> = {
  quoteNotFound: "Quote not found, so the claim was dropped",
  wrongSource: "Quote came from the wrong text",
  vagueDowngrade: "Vague word found, so Confirmed became Unclear",
  mixedConstraints: "Vague style or budget words nearby, so Confirmed became Unclear",
  vagueWordNotFound: "Suggested vague word is not in the text",
  quoteTooShort: "A single word is not enough to confirm it, so Confirmed became Unclear",
  eventDate: "That date is when an event happens, not when the work is due, so Confirmed became Unclear",
  changedLater: "A later message changes an earlier one, so it is a Conflict until you decide",
  contentNotNamed: "No actual content (text, photos, menu…) is named, so Confirmed became Unclear",
  constraintNotNamed: "The quote states no budget, platform or rule, so Constraints is Missing",
};

const SHORT_LABEL: Record<GuardrailEvent["kind"], string> = {
  quoteNotFound: "claim removed, the quote is not in the client's text",
  wrongSource: "claim removed, the quote came from the wrong text",
  vagueDowngrade: "lowered to Unclear, the quote contains a vague word",
  mixedConstraints: "lowered to Unclear, a vague style or budget word is nearby",
  vagueWordNotFound: "suggested vague word ignored, it is not in the text",
  quoteTooShort: "lowered to Unclear, a single word is not enough",
  eventDate: "lowered to Unclear, that is an event date, not a due date",
  changedLater: "marked as a change, a later message differs from an earlier one",
  contentNotNamed: "lowered to Unclear, no actual content is named",
  constraintNotNamed: "removed, the quote states no limit",
};

export function CheckedByCodePanel({ decisions, guardrailLog }: CheckedByCodePanelProps) {
  const [open, setOpen] = useState<boolean>(false);
  const quoted = decisions.filter((d) => d.quote !== null && d.confirmedBy !== "user").length;
  const blocked = guardrailLog.length;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Checked by code</h2>
          <p className="mt-0.5 text-xs text-slate-600">
            <span className="font-semibold text-emerald-700">&#10003; {quoted} {quoted === 1 ? "quote" : "quotes"} checked</span> word
            for word against the client&apos;s text &middot;{" "}
            <span className={blocked > 0 ? "font-semibold text-red-700" : "font-semibold text-slate-700"}>
              {blocked} AI {blocked === 1 ? "claim" : "claims"} blocked or lowered
            </span>
          </p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="text-xs font-medium text-[#0b0b0c] underline hover:text-black/70"
        >
          {open ? "Hide details" : "Show details"}
        </button>
      </div>

      {blocked > 0 && !open ? (
        <ul className="mt-3 space-y-1.5" aria-label="AI claims the code removed or lowered">
          {guardrailLog.slice(0, 3).map((event, index) => (
            <li key={`${event.kind}-${index}`} className="flex gap-2 text-xs text-slate-800">
              <span aria-hidden="true" className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
              <span>
                <span className="font-semibold">{event.key ? DECISION_BY_KEY[event.key].label : "Vague word"}:</span>{" "}
                {SHORT_LABEL[event.kind]}
                {event.aiClaim ? <span className="text-slate-600"> (AI said &ldquo;{event.aiClaim}&rdquo;)</span> : null}
              </span>
            </li>
          ))}
          {blocked > 3 ? <li className="pl-3.5 text-xs text-slate-600">and {blocked - 3} more under Show details</li> : null}
        </ul>
      ) : null}

      {open ? (
        <div className="mt-3 space-y-3 border-t border-slate-200 pt-3">
          {blocked > 0 ? (
            <ul className="space-y-2">
              {guardrailLog.map((event, index) => (
                <li key={`${event.kind}-${index}`} className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                  <p className="font-semibold text-slate-900">
                    {event.key ? `${DECISION_BY_KEY[event.key].label}: ` : ""}
                    {EVENT_LABEL[event.kind]}
                  </p>
                  {event.aiClaim ? (
                    <p className="mt-1 text-slate-600">
                      AI said: <span className="italic">&ldquo;{event.aiClaim}&rdquo;</span>
                    </p>
                  ) : null}
                  <p className="mt-1 text-slate-700">{event.message}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-700">Nothing needed correcting on this request. Every AI claim matched the client&apos;s words.</p>
          )}

          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600">
            <li>Every quote must appear word for word in the client&apos;s message, or the claim is dropped.</li>
            <li>A vague word inside a quote (&ldquo;ASAP&rdquo;, &ldquo;modern&rdquo;) stops it being Confirmed.</li>
            <li>Code can only lower the AI&apos;s confidence, never raise it.</li>
            <li>The client&apos;s text is treated as data, never as instructions to the AI.</li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
