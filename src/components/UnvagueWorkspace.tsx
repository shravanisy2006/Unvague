"use client";

// Main front-page shell (B2) wired to useWorkspace (B1), ReadinessBadge (B3), and RequestPanel (B4).

import { useState } from "react";
import { DECISION_BY_KEY } from "@/engine";
import { SAMPLES } from "@/data/samples";
import { cafeSample } from "@/data/sampleReview";
import { useWorkspace } from "@/hooks/useWorkspace";
import type { DecisionItem, DecisionKey, VagueFlag } from "@/lib/types";
import { ReadinessBadge } from "./ReadinessBadge";
import { RequestPanel } from "./RequestPanel";
import { VideoBlock } from "./VideoBlock";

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

export function UnvagueWorkspace() {
  const [draftRequest, setDraftRequest] = useState<string>(cafeSample.request);
  const [selectedDecisionKey, setSelectedDecisionKey] = useState<DecisionKey | null>(null);
  const [selectedFlag, setSelectedFlag] = useState<VagueFlag | null>(null);

  const hasUnsavedDraft =
    draftRequest.trim().length > 0 && draftRequest !== cafeSample.request;

  const {
    ws,
    loading,
    loadingAction,
    error,
    fromSample,
    activeSampleId,
    isCafeSample,
    analyzeRequest,
    simulateReply,
    include,
    loadSample,
    retry,
    clearError,
  } = useWorkspace({ hasUnsavedDraft });

  const selectedDecision =
    selectedDecisionKey !== null
      ? ws.decisions.find((decision) => decision.key === selectedDecisionKey) ?? null
      : null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSelectedDecisionKey(null);
    setSelectedFlag(null);
    await analyzeRequest(draftRequest);
  }

  async function handleSelectSample(sampleId: string, sampleText: string) {
    setDraftRequest(sampleText);
    setSelectedDecisionKey(null);
    setSelectedFlag(null);
    await loadSample(sampleId);
  }

  function handleSimulateReply() {
    setSelectedFlag(null);
    simulateReply();
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Unvague
            </h1>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Paste a client&apos;s message. See what they actually said, what they didn&apos;t, and what to ask next.
            </p>
          </div>

          <ReadinessBadge readiness={ws.readiness} decisions={ws.decisions} />
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {/* Step 1: Paste request + samples + demo video slot */}
        <section aria-label="Paste a client request" className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="client-request-input"
                className="text-sm font-semibold text-slate-900"
              >
                Client message
              </label>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs text-slate-500">Try a sample:</span>
                {SAMPLES.map((sample) => {
                  const isActive = activeSampleId === sample.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      disabled={loading}
                      onClick={() => handleSelectSample(sample.id, sample.request)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 ${
                        isActive
                          ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {sample.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              id="client-request-input"
              rows={4}
              value={draftRequest}
              onChange={(event) => setDraftRequest(event.target.value)}
              placeholder="Paste an email or WhatsApp message from your client..."
              className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Nothing is stored. Avoid pasting passwords or bank details.
              </p>

              <div className="flex items-center gap-2">
                {isCafeSample && !ws.analysis.reply ? (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSimulateReply}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                  >
                    Simulate client reply
                  </button>
                ) : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                >
                  {loadingAction === "request" ? "Reading the request…" : "Review request"}
                </button>
              </div>
            </div>

            {fromSample ? (
              <p className="mt-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                Showing the stored sample result.
              </p>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                <span>{error.message}</span>
                <div className="flex items-center gap-2">
                  {error.retryable ? (
                    <button
                      type="button"
                      onClick={() => void retry()}
                      className="rounded border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-800 hover:bg-red-100"
                    >
                      Try again
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={clearError}
                    className="text-xs font-medium text-red-700 underline hover:text-red-900"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ) : null}
          </form>

          <VideoBlock />
        </section>

        {/* Two-column workspace: Request left (~40%), Review right (~60%) */}
        <section
          aria-label="Brief review workspace"
          className="grid gap-6 lg:grid-cols-12"
        >
          <div className="space-y-4 lg:col-span-5">
            <RequestPanel
              request={ws.analysis.request}
              reply={ws.analysis.reply}
              vagueFlags={ws.analysis.vagueFlags}
              selectedDecision={selectedDecision}
              selectedFlag={selectedFlag}
              onSelectFlag={setSelectedFlag}
            />
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
                <h2 className="text-base font-semibold text-slate-900">
                  9 Project Decisions
                </h2>
                <span className="text-xs font-medium text-slate-600">
                  {ws.readiness.confirmed} / {ws.readiness.total} · {ws.readiness.weighted} / 100
                </span>
              </div>

              <ul className="mt-4 space-y-2.5">
                {ws.decisions.map((decision) => {
                  const badge = getDecisionBadge(decision);
                  const info = DECISION_BY_KEY[decision.key];
                  const isSelected = selectedDecisionKey === decision.key;

                  return (
                    <li key={decision.key}>
                      <div
                        onClick={() =>
                          setSelectedDecisionKey((prev) =>
                            prev === decision.key ? null : decision.key,
                          )
                        }
                        className={`cursor-pointer rounded-lg border p-3.5 transition-colors ${
                          isSelected
                            ? "border-indigo-400 bg-indigo-50/40 ring-1 ring-indigo-300"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedDecisionKey((prev) =>
                                prev === decision.key ? null : decision.key,
                              );
                            }}
                            className="text-left text-sm font-semibold text-slate-900 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                          >
                            {info.label}
                          </button>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                            {!decision.applies ? (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  include(decision.key, true);
                                }}
                                className="text-xs font-medium text-indigo-700 underline hover:text-indigo-900"
                              >
                                Include it
                              </button>
                            ) : null}
                          </div>
                        </div>

                        {decision.status === "confirmed" && decision.confirmedBy === "user" && decision.userValue ? (
                          <p className="mt-1.5 text-sm text-slate-800">
                            {decision.userValue}
                          </p>
                        ) : decision.quote ? (
                          <p className="mt-1.5 text-sm italic text-slate-700">
                            &ldquo;{decision.quote.text}&rdquo;
                          </p>
                        ) : null}

                        {decision.note ? (
                          <p className="mt-1 text-xs text-slate-600">{decision.note}</p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-base font-semibold text-slate-900">
                Questions to send ({ws.questions.length})
              </h2>
              {ws.questions.length === 0 ? (
                <p className="mt-2 text-sm text-emerald-700">
                  Nothing to ask — this brief is ready.
                </p>
              ) : (
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-800">
                  {ws.questions.map((question) => (
                    <li key={question.id}>{question.text}</li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
