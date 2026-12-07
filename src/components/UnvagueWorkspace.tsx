"use client";

// Main front-page shell (B2) wired to useWorkspace (B1), B3-B12 components, KickoffGateCard, and right-side workspace tabs.

import { useState } from "react";
import { clientMessage, kickoffGate } from "@/engine";
import { SAMPLES } from "@/data/samples";
import { cafeSample } from "@/data/sampleReview";
import { useWorkspace } from "@/hooks/useWorkspace";
import type { DecisionKey, VagueFlag } from "@/lib/types";
import { AssumptionTrapToggle } from "./AssumptionTrapToggle";
import { BriefEditor } from "./BriefEditor";
import { CheckedByCodePanel } from "./CheckedByCodePanel";
import { ChecklistEditor } from "./ChecklistEditor";
import { ExportButtons } from "./ExportButtons";
import { KickoffGateCard } from "./KickoffGateCard";
import { QuestionsPanel } from "./QuestionsPanel";
import { ReadinessBadge } from "./ReadinessBadge";
import { ReplyChangeLog, DeltaPill, scoreDelta } from "./ReplyChangeLog";
import { ReplyPanel } from "./ReplyPanel";
import { RequestPanel } from "./RequestPanel";
import { ReviewPanel } from "./ReviewPanel";
import { VideoBlock } from "./VideoBlock";

type WorkspaceTab = "review" | "brief" | "questions" | "reply";

export function UnvagueWorkspace() {
  const [draftRequest, setDraftRequest] = useState<string>(cafeSample.request);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("review");
  const [selectedDecisionKey, setSelectedDecisionKey] = useState<DecisionKey | null>(null);
  const [selectedFlag, setSelectedFlag] = useState<VagueFlag | null>(null);
  const [highlightedQuestionId, setHighlightedQuestionId] = useState<string | null>(null);
  const [showAssumptionTrap, setShowAssumptionTrap] = useState<boolean>(false);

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
    hideContacts,
    setHideContacts,
    maskedCounts,
    analyzeRequest,
    analyzeReply,
    simulateReply,
    decide,
    applyReply,
    answer,
    include,
    tick,
    editQuestion,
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
    setHighlightedQuestionId(null);
    setShowAssumptionTrap(false);
    await analyzeRequest(draftRequest);
  }

  async function handleSelectSample(sampleId: string, sampleText: string) {
    setDraftRequest(sampleText);
    setSelectedDecisionKey(null);
    setSelectedFlag(null);
    setHighlightedQuestionId(null);
    setShowAssumptionTrap(false);
    await loadSample(sampleId);
  }

  function handleSimulateReply() {
    setSelectedFlag(null);
    setHighlightedQuestionId(null);
    simulateReply();
    setActiveTab("reply");
  }

  function handleSelectDecision(key: DecisionKey) {
    setSelectedDecisionKey((prev) => (prev === key ? null : key));
  }

  function handleJumpToQuestion(questionId: string) {
    setActiveTab("questions");
    setHighlightedQuestionId(questionId);
    window.setTimeout(() => {
      const element = document.getElementById(`question-${questionId}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);
  }

  const gate = kickoffGate(ws);
  const lastRound = ws.changeLog.length > 0 ? ws.changeLog[ws.changeLog.length - 1] : null;

  const tabs: { id: WorkspaceTab; label: string }[] = [
    { id: "review", label: "Review" },
    { id: "brief", label: "Brief & checklist" },
    { id: "questions", label: `Questions (${ws.questions.length})` },
    {
      id: "reply",
      label: ws.pendingReply.length > 0 ? `Client reply (${ws.pendingReply.length})` : "Client reply",
    },
  ];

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

          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            <div className="flex items-center gap-2">
              {lastRound ? (
                <span key={lastRound.round} title={`After client reply ${lastRound.round}`}>
                  <DeltaPill delta={scoreDelta(lastRound)} />
                </span>
              ) : null}
              <ReadinessBadge readiness={ws.readiness} decisions={ws.decisions} />
            </div>
            <ExportButtons ws={ws} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {/* Step 1: Paste request + samples + demo video slot */}
        <section aria-label="Paste a client request" className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleSubmit}
            aria-busy={loading}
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
              <div className="space-y-1">
                <p className="text-xs text-slate-500">
                  Nothing is stored. Avoid pasting passwords or bank details.
                </p>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={hideContacts}
                    onChange={(event) => setHideContacts(event.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Hide emails and phone numbers
                </label>
              </div>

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
                  {loadingAction === "request" ? "Reading the request..." : "Review request"}
                </button>
              </div>
            </div>

            {maskedCounts ? (
              <p className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                Hid {maskedCounts.emails} email{maskedCounts.emails === 1 ? "" : "s"} and{" "}
                {maskedCounts.phones} phone number{maskedCounts.phones === 1 ? "" : "s"} before sending.
              </p>
            ) : null}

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

        {/* Two-column workspace: Request left (~40%), Review/Brief/Questions/Reply right (~60%) */}
        <section
          aria-label="Brief review workspace"
          className="grid gap-6 lg:grid-cols-12"
        >
          <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-4 lg:self-start">
            <RequestPanel
              request={ws.analysis.request}
              reply={ws.analysis.reply}
              vagueFlags={ws.analysis.vagueFlags}
              selectedDecision={selectedDecision}
              selectedFlag={selectedFlag}
              onSelectFlag={setSelectedFlag}
              onJumpToQuestion={handleJumpToQuestion}
            />
            <KickoffGateCard gate={gate} onJumpToQuestion={handleJumpToQuestion} />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div
              role="tablist"
              aria-label="Review sections"
              className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                      isActive
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === "review" ? (
              <CheckedByCodePanel decisions={ws.decisions} guardrailLog={ws.analysis.guardrailLog} />
            ) : null}

            {activeTab === "review" ? (
              <ReviewPanel
                decisions={ws.decisions}
                readiness={ws.readiness}
                selectedDecisionKey={selectedDecisionKey}
                onSelectDecision={handleSelectDecision}
                onAnswer={answer}
                onInclude={include}
              />
            ) : null}

            {activeTab === "brief" ? (
              <div className="space-y-6">
                {isCafeSample ? (
                  <AssumptionTrapToggle
                    showTrap={showAssumptionTrap}
                    onToggle={setShowAssumptionTrap}
                  />
                ) : null}

                {!(isCafeSample && showAssumptionTrap) ? (
                  <>
                    <BriefEditor
                      brief={ws.brief}
                      scopeChanges={ws.analysis.scopeChanges}
                      onAnswer={answer}
                      onInclude={include}
                    />
                    <ChecklistEditor
                      checklist={ws.checklist}
                      onTick={tick}
                    />
                  </>
                ) : null}
              </div>
            ) : null}

            {activeTab === "questions" ? (
              <QuestionsPanel
                questions={ws.questions}
                highlightedQuestionId={highlightedQuestionId}
                onEditQuestion={editQuestion}
                whatsappText={clientMessage(ws, "chat")}
                emailText={clientMessage(ws, "email")}
              />
            ) : null}

            {activeTab === "reply" ? (
              <ReplyPanel
                pendingReply={ws.pendingReply}
                hasReply={ws.analysis.reply !== null}
                isCafeSample={isCafeSample}
                loading={loading}
                loadingReply={loadingAction === "reply"}
                onAnalyzeReply={analyzeReply}
                onSimulateReply={handleSimulateReply}
                onDecide={decide}
                onApply={applyReply}
              />
            ) : null}

            {activeTab === "reply" ? <ReplyChangeLog changeLog={ws.changeLog} /> : null}
          </div>
        </section>
      </main>
    </div>
  );
}