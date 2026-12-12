"use client";

// The working tool as a guided, five-step app: Message → Review → Questions →
// Client reply → Brief & export. One step is shown at a time, each with a short
// "what to do here" line and a Next button, so a first-time visitor always
// knows where they are and what comes next.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useMemo, useState } from "react";
import { clientMessage, detectBusinessType, kickoffGate, TEMPLATES } from "@/engine";
import type { BusinessType, BusinessTypeResult } from "@/types/briefready";
import { SAMPLES } from "@/data/samples";
import { CHAT_SAMPLE_ID } from "@/data/sampleChat";
import { cafeSample } from "@/data/sampleReview";
import { useWorkspace } from "@/hooks/useWorkspace";
import type { DecisionKey, VagueFlag } from "@/lib/types";
import { AssumptionTrapToggle } from "./AssumptionTrapToggle";
import { BriefEditor } from "./BriefEditor";
import { BusinessTypePicker } from "./BusinessTypePicker";
import { ChangeFlagCard } from "./ChangeFlagCard";
import { ChatImport } from "./ChatImport";
import { CheckedByCodePanel } from "./CheckedByCodePanel";
import { ChecklistEditor } from "./ChecklistEditor";
import { ExportButtons } from "./ExportButtons";
import { FirstUseTip } from "./FirstUseTip";
import { KickoffGateCard } from "./KickoffGateCard";
import { MessageList } from "./MessageList";
import { ClientLinkButton } from "./ClientLinkButton";
import { QuestionsPanel } from "./QuestionsPanel";
import { ReadinessBadge } from "./ReadinessBadge";
import { ReplyChangeLog, DeltaPill, scoreDelta } from "./ReplyChangeLog";
import { ReplyPanel } from "./ReplyPanel";
import { RequestPanel } from "./RequestPanel";
import { ReviewPanel } from "./ReviewPanel";
import { ReviewProgress } from "./ReviewProgress";
import { SectionsCard } from "./SectionsCard";
import { TopQuestionsCard } from "./TopQuestionsCard";

type Step = "message" | "review" | "questions" | "reply" | "brief";

const STEP_ORDER: Step[] = ["message", "review", "questions", "reply", "brief"];

const STEP_INFO: Record<Step, { label: string; title: string; help: string }> = {
  message: {
    label: "Message",
    title: "The client's message",
    help: "Paste a client's message or a whole WhatsApp chat, or upload a WhatsApp .txt export. Then press Review.",
  },
  review: {
    label: "Review",
    title: "What the client actually said",
    help: "Each of the 9 decisions is Confirmed, Unclear or Missing, with the client's exact words. Click a coloured phrase or a card to connect them.",
  },
  questions: {
    label: "Questions",
    title: "Questions to send the client",
    help: "Only what is still open, most important first. Edit any question, then copy them as a WhatsApp message or an email.",
  },
  reply: {
    label: "Client reply",
    title: "Check the client's reply",
    help: "Paste the client's answer. Each proposed update shows the quote it came from; nothing changes until you accept it.",
  },
  brief: {
    label: "Brief & export",
    title: "Your brief and kickoff checklist",
    help: "Built only from confirmed details. Anything unsettled stays To be confirmed. Download the kickoff PDF when you are ready.",
  },
};

const PRIMARY =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#0b0b0c] px-5 text-sm font-semibold text-white transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] disabled:cursor-not-allowed disabled:opacity-40";
const SECONDARY =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold text-[#0b0b0c] ring-1 ring-black/15 transition-colors hover:bg-black/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] disabled:opacity-40";

/**
 * mode "example": the front-page example. Sample messages only, nothing typed, nothing saved.
 * mode "own": the user's own workspace (/app). Starts empty, saved in this browser, no samples.
 */
export function UnvagueWorkspace({ mode = "own" }: { mode?: "example" | "own" }) {
  const isExample = mode === "example";
  const router = useRouter();
  const [draftRequest, setDraftRequest] = useState<string>(isExample ? cafeSample.request : "");
  // Own workspace: steps 2–5 open only once the user's own message has been reviewed.
  const [hasOwnReview, setHasOwnReview] = useState<boolean>(false);
  const [step, setStep] = useState<Step>("message");
  const [selectedDecisionKey, setSelectedDecisionKey] = useState<DecisionKey | null>(null);
  const [selectedFlag, setSelectedFlag] = useState<VagueFlag | null>(null);
  const [highlightedQuestionId, setHighlightedQuestionId] = useState<string | null>(null);
  const [showAssumptionTrap, setShowAssumptionTrap] = useState<boolean>(false);
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);
  // false while a stored, code-checked sample review is on screen; true after a live AI run
  const [liveRunFlag, setLiveRun] = useState<boolean>(false);

  // The example never saves. In your own workspace, any typed message or finished review is worth keeping.
  const hasUnsavedDraft = isExample ? false : draftRequest.trim().length > 0 || hasOwnReview;

  // Saved in this browser with the review, so a refresh brings everything back.
  const screenState = useMemo(
    () => ({ draft: draftRequest, liveRun: liveRunFlag, reviewed: hasOwnReview }),
    [draftRequest, liveRunFlag, hasOwnReview],
  );
  const handleRestore = useCallback((saved: { draft: string; liveRun: boolean; reviewed?: boolean }) => {
    const reviewed = saved.reviewed !== false;
    setDraftRequest(saved.draft);
    setLiveRun(saved.liveRun);
    setHasOwnReview(reviewed);
    // A message that was typed but never reviewed comes back on Step 1, not as someone else's review.
    setStep(reviewed ? "review" : "message");
  }, []);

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
    setBusinessType,
    decideSection,
    reviewedText,
    canSave,
    clearSaved,
  } = useWorkspace({
    hasUnsavedDraft,
    screenState,
    onRestore: handleRestore,
    persist: !isExample,
  });

  const handleClearSaved = () => {
    clearSaved();
    setDraftRequest(isExample ? cafeSample.request : "");
    setHasOwnReview(false);
    setSelectedDecisionKey(null);
    setSelectedFlag(null);
    setShowAssumptionTrap(false);
    setStep("message");
  };

  // When the AI fails on the café text, the server answers with the stored review
  // (fromSample). That must still be labelled as stored, not as a live review.
  const liveRun = liveRunFlag && !fromSample;

  const selectedDecision =
    selectedDecisionKey !== null ? ws.decisions.find((d) => d.key === selectedDecisionKey) ?? null : null;
  // In your own workspace only your own review counts (the starting café sample does not).
  const alreadyReviewed = (isExample || hasOwnReview) && draftRequest.trim() === reviewedText.trim();
  // Business type shown on Step 1. Before a review it is guessed from the text being typed
  // (or picked by hand, then applied when Review is pressed); after it, it is the review's own.
  const [pendingType, setPendingType] = useState<BusinessType | null>(null);
  const draftType: BusinessTypeResult = alreadyReviewed
    ? ws.business
    : pendingType
      ? { type: pendingType, source: "user", matchedWords: [] }
      : detectBusinessType(draftRequest);
  const handlePickType = (type: BusinessType | null) => {
    if (alreadyReviewed) setBusinessType(type);
    else setPendingType(type);
  };

  // Core questions, then the extra ones for this business type (Improvement 3).
  const allQuestions = [...ws.questions, ...ws.businessQuestions];
  const gate = kickoffGate(ws);
  const lastRound = ws.changeLog.length > 0 ? ws.changeLog[ws.changeLog.length - 1] : null;
  const stepIndex = STEP_ORDER.indexOf(step);

  function resetSelection() {
    setSelectedDecisionKey(null);
    setSelectedFlag(null);
    setHighlightedQuestionId(null);
    setShowAssumptionTrap(false);
  }

  function goTo(next: Step) {
    setStep(next);
    setSelectedFlag(null);
    window.setTimeout(() => {
      document.getElementById("unvague-app")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (alreadyReviewed) {
      goTo("review");
      return;
    }
    resetSelection();
    const ok = await analyzeRequest(draftRequest, selectedClient);
    if (ok) {
      if (pendingType) setBusinessType(pendingType); // the type picked by hand before Review
      setPendingType(null);
      setLiveRun(true);
      setHasOwnReview(true);
      goTo("review"); // on failure, stay here so the error shows next to the message
    }
  }

  async function handleSelectSample(sampleId: string, sampleText: string) {
    setDraftRequest(sampleText);
    setPendingType(null);
    resetSelection();
    setLiveRun(false);
    await loadSample(sampleId);
  }

  // One-click demo: any link to "#demo" opens the WhatsApp chat sample on the Review step,
  // so a change flag ("Budget is 20k" → "Can we do 15k") is on screen within seconds.
  const openDemo = useEffectEvent(() => {
    const demo = SAMPLES.find((x) => x.id === CHAT_SAMPLE_ID);
    if (!demo) return;
    window.history.replaceState(null, "", "#example");
    void handleSelectSample(demo.id, demo.request).then(() => goTo("review"));
  });
  useEffect(() => {
    if (!isExample) return; // the demo link opens the example, never the user's own workspace
    let timer = 0;
    const check = () => {
      // Runs just after a saved review is restored, so the demo wins when asked for.
      if (window.location.hash === "#demo") timer = window.setTimeout(() => openDemo(), 60);
    };
    check();
    window.addEventListener("hashchange", check);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", check);
    };
  }, [isExample]);

  async function handleRunLive() {
    resetSelection();
    // The text that was reviewed (for a chat, the whole chat, so its messages and dates stay linked).
    const ok = await analyzeRequest(reviewedText);
    if (ok) setLiveRun(true);
  }

  function handlePasteOwn() {
    if (isExample) {
      router.push("/app"); // your own messages go in your own workspace
      return;
    }
    setDraftRequest("");
    goTo("message");
    window.setTimeout(() => document.getElementById("client-request-input")?.focus(), 350);
  }

  async function handleRetry() {
    const ok = await retry();
    if (ok && step === "message") goTo("review");
  }

  function handleSimulateReply() {
    setSelectedFlag(null);
    setHighlightedQuestionId(null);
    simulateReply();
    setStep("reply");
  }

  function handleJumpToMessage(messageId: string) {
    setHighlightedMessageId(messageId);
    window.setTimeout(() => {
      document.getElementById(`chat-msg-${messageId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }

  function handleJumpToQuestion(questionId: string) {
    setStep("questions");
    setHighlightedQuestionId(questionId);
    window.setTimeout(() => {
      document.getElementById(`question-${questionId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }

  const badge: Record<Step, string | null> = {
    message: null,
    review: `${ws.readiness.confirmed}/${ws.readiness.total}`,
    questions: allQuestions.length > 0 ? String(allQuestions.length) : null,
    reply: ws.pendingReply.length > 0 ? `${ws.pendingReply.length} new` : ws.changeLog.length > 0 ? "done" : null,
    brief: null,
  };

  const next = STEP_ORDER[stepIndex + 1] as Step | undefined;
  const prev = STEP_ORDER[stepIndex - 1] as Step | undefined;
  const nextLabel: Record<Step, string> = {
    message: "Review",
    review: "See the questions",
    questions: "I have the client's reply",
    reply: "Brief & export",
    brief: "",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-8">
      <div
        id="unvague-app"
        className="scroll-mt-20 rounded-2xl border border-black/10 bg-white shadow-[0_30px_80px_-40px_rgba(0,0,0,0.35)]"
      >
        {/* Which place this is: the example, or the user's own workspace */}
        {isExample ? (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-t-2xl border-b border-black/10 bg-[#ffe14d] px-4 py-2.5 sm:px-5">
            <p className="text-xs font-semibold text-[#0b0b0c]">
              <span className="mr-2 rounded bg-[#0b0b0c] px-1.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#ffe14d]">EXAMPLE</span>
              Sample client messages with a stored AI review. Nothing here is saved.
            </p>
            <Link href="/app" className="text-xs font-semibold text-[#0b0b0c] underline underline-offset-2">
              Use it on your own client →
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-t-2xl bg-[#0b0b0c] px-4 py-2.5 sm:px-5">
            <p className="text-xs font-semibold text-white">
              <span className="mr-2 rounded bg-white px-1.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#0b0b0c]">YOUR WORKSPACE</span>
              {canSave ? "Saved only in this browser. Nothing is stored on our server." : "Nothing is stored on our server."}
            </p>
            <Link href="/#example" className="text-xs font-medium text-white/80 underline underline-offset-2 hover:text-white">
              See the example
            </Link>
          </div>
        )}
        {/* App bar: steps + score */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-[#fafaf9] px-4 py-3 sm:px-5">
          <nav aria-label="Steps" className="-mx-1">
            <ol className="flex items-center gap-0.5 px-1 sm:gap-1">
              {STEP_ORDER.map((s, i) => {
                const active = s === step;
                const locked = !isExample && !hasOwnReview && s !== "message";
                return (
                  <li key={s} className="flex items-center">
                    <button
                      type="button"
                      onClick={() => goTo(s)}
                      disabled={locked}
                      title={locked ? "Review a message first" : undefined}
                      aria-current={active ? "step" : undefined}
                      aria-label={`Step ${i + 1}: ${STEP_INFO[s].label}${badge[s] && !locked ? ` (${badge[s]})` : ""}`}
                      className={`flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-full px-2.5 sm:px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] ${
                        active ? "bg-[#0b0b0c] text-white" : "text-black/70 hover:bg-black/[0.05] hover:text-black disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full font-mono text-[11px] ${
                          active ? "bg-white text-[#0b0b0c]" : "bg-black/[0.07] text-black/70"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className={active ? "" : "hidden sm:inline"}>{STEP_INFO[s].label}</span>
                      {badge[s] && !locked ? (
                        <span className={`hidden font-mono text-[11px] sm:inline ${active ? "text-white/70" : "text-black/70"}`}>{badge[s]}</span>
                      ) : null}
                    </button>
                    {i < STEP_ORDER.length - 1 ? <span aria-hidden="true" className="mx-0.5 h-px w-1.5 bg-black/15 sm:w-3" /> : null}
                  </li>
                );
              })}
            </ol>
          </nav>
          <div className="flex items-center gap-2">
            {lastRound ? (
              <span key={lastRound.round} title={`After client reply ${lastRound.round}`} className="order-2">
                <DeltaPill delta={scoreDelta(lastRound)} />
              </span>
            ) : null}
            {isExample || hasOwnReview ? <ReadinessBadge readiness={ws.readiness} decisions={ws.decisions} /> : null}
          </div>
        </div>

        {/* Step heading */}
        <div className="border-b border-black/5 px-5 pb-4 pt-6 sm:px-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-black/70">
            Step {stepIndex + 1} of {STEP_ORDER.length}
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0b0b0c] sm:text-3xl">{STEP_INFO[step].title}</h3>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-black/70">{isExample && step === "message"
              ? "Pick a sample client message, then press See the review to walk through all five steps."
              : STEP_INFO[step].help}
          </p>
          {step !== "message" ? (
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-[#fafaf9] px-3.5 py-2.5 ring-1 ring-black/5">
              {liveRun ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" />
                  Live AI review, checked by code
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-black/75">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-slate-400" />
                  {liveRunFlag && fromSample
                    ? "The live AI was busy, so this is the stored example (a saved AI review, checked by the same code)"
                    : "Stored example: a saved AI review, checked by the same code"}
                </span>
              )}
              <span className="flex flex-wrap gap-2 sm:ml-auto">
                {!liveRun && isExample ? (
                  <button
                    type="button"
                    onClick={() => void handleRunLive()}
                    disabled={loading}
                    className="min-h-9 rounded-full px-3.5 text-xs font-semibold text-[#0b0b0c] ring-1 ring-black/20 transition-colors hover:bg-white disabled:opacity-50"
                  >
                    {loadingAction === "request" ? "Running live…" : "Run it live with the AI"}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handlePasteOwn}
                  className="min-h-9 rounded-full bg-[#0b0b0c] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-black/80"
                >
                  {isExample ? "Use your own message →" : "Review a new message"}
                </button>
              </span>
              {canSave ? (
                <span className="w-full text-xs text-black/70">
                  Saved in this browser only, so a refresh keeps your work.{" "}
                  <button type="button" onClick={handleClearSaved} className="font-medium text-[#0b0b0c] underline">
                    Clear saved review
                  </button>
                </span>
              ) : null}
            </div>
          ) : null}
          {step !== "message" && loadingAction === "request" ? <ReviewProgress masked={hideContacts} /> : null}
        </div>

        {error ? (
          <div
            role="alert"
            className="mx-5 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 sm:mx-7"
          >
            <span>{error.message}</span>
            <div className="flex items-center gap-3">
              {error.retryable ? (
                <button type="button" onClick={() => void handleRetry()} className="font-semibold underline">
                  Try again
                </button>
              ) : null}
              <button type="button" onClick={clearError} className="text-red-700 underline">
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        <div className="px-5 py-6 sm:px-7">
          {step === "message" ? (
            <form onSubmit={handleSubmit} aria-busy={loading} className="max-w-3xl">
              {isExample ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-black/70">Pick an example:</span>
                {SAMPLES.map((sample) => {
                  const isActive = activeSampleId === sample.id && draftRequest.trim().length > 0;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      disabled={loading}
                      onClick={() => void handleSelectSample(sample.id, sample.request)}
                      className={`min-h-9 rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0b0c] disabled:opacity-50 ${
                        isActive ? "bg-[#0b0b0c] text-white" : "bg-black/[0.05] text-black/70 hover:bg-black/[0.09]"
                      }`}
                    >
                      {sample.title}
                    </button>
                  );
                })}
              </div>
              ) : (
                <p className="text-xs text-black/70">
                  First time here?{" "}
                  <Link href="/#example" className="font-medium text-[#0b0b0c] underline underline-offset-2">
                    See a worked example
                  </Link>{" "}
                  before pasting your own.
                </p>
              )}

              <label htmlFor="client-request-input" className="mt-5 block text-sm font-semibold text-[#0b0b0c]">
                {isExample ? "Example client message" : "Your client's message or chat"}
              </label>
              <textarea
                id="client-request-input"
                rows={6}
                value={draftRequest}
                onChange={(event) => setDraftRequest(event.target.value)}
                readOnly={isExample}
                placeholder="Paste an email or WhatsApp message from your client…"
                aria-describedby="client-request-help"
                className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[15px] leading-relaxed text-[#0b0b0c] placeholder:text-black/50 focus:border-[#0b0b0c] focus:outline-none focus:ring-2 focus:ring-black/15 read-only:bg-[#fafaf9] read-only:text-black/80"
              />
              {isExample ? (
                <p className="mt-2 text-xs text-black/70">
                  Example text can&apos;t be edited here. To review your own client&apos;s message,{" "}
                  <Link href="/app" className="font-medium text-[#0b0b0c] underline underline-offset-2">
                    open your workspace
                  </Link>
                  .
                </p>
              ) : null}
              {isExample ? null : (
              <ChatImport
                rawText={draftRequest}
                selectedClient={selectedClient}
                onLoadText={(text) => {
                  setDraftRequest(text);
                  setSelectedClient(null);
                }}
                onSelectClient={setSelectedClient}
                disabled={loading}
              />
              )}
              <BusinessTypePicker value={draftType} onChange={handlePickType} />
              <div id="client-request-help" className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-black/70">
                <span>
                  Nothing is stored on our server. The text is sent to Google Gemini (free tier) for the review, so
                  don&apos;t paste anything confidential.{" "}
                  <a href="/privacy" className="font-medium text-[#0b0b0c] underline">
                    Privacy
                  </a>
                </span>
                <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-black/70">
                  <input
                    type="checkbox"
                    checked={hideContacts}
                    onChange={(event) => setHideContacts(event.target.checked)}
                    className="h-4 w-4 rounded border-black/30 accent-[#0b0b0c]"
                  />
                  Hide emails and phone numbers
                </label>
              </div>

              {maskedCounts ? (
                <p className="mt-3 text-xs text-emerald-700" role="status">
                  Hid {maskedCounts.emails} email{maskedCounts.emails === 1 ? "" : "s"} and {maskedCounts.phones} phone number
                  {maskedCounts.phones === 1 ? "" : "s"} before sending.
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button type="submit" disabled={loading || draftRequest.trim().length === 0} className={PRIMARY}>
                  {loadingAction === "request" ? "Reading the message…" : alreadyReviewed ? "See the review →" : "Review this message →"}
                </button>
                {loadingAction === "request" ? (
                  <span className="text-xs text-black/70">Usually 5 to 15 seconds.</span>
                ) : alreadyReviewed ? (
                  <span className="text-xs text-black/70">This message is already reviewed.</span>
                ) : null}
              </div>
              {loadingAction === "request" ? <ReviewProgress masked={hideContacts} /> : null}
            </form>
          ) : null}

          {step === "review" ? (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-20 lg:self-start">
                <RequestPanel
                  request={ws.analysis.request}
                  reply={ws.analysis.reply}
                  vagueFlags={ws.analysis.vagueFlags}
                  selectedDecision={selectedDecision}
                  selectedFlag={selectedFlag}
                  onSelectFlag={setSelectedFlag}
                  onJumpToQuestion={handleJumpToQuestion}
                  decisions={ws.decisions}
                  onSelectDecision={(key) => setSelectedDecisionKey(key)}
                  chat={ws.chat}
                  onJumpToMessage={handleJumpToMessage}
                />
                {ws.chat ? (
                  <MessageList
                    chat={ws.chat}
                    highlightedMessageId={highlightedMessageId}
                  />
                ) : null}
                <KickoffGateCard gate={gate} onJumpToQuestion={handleJumpToQuestion} />
                <CheckedByCodePanel decisions={ws.decisions} guardrailLog={ws.analysis.guardrailLog} />
              </div>
              <div className="space-y-4 lg:col-span-7">
                <ChangeFlagCard
                  flags={ws.changeFlags}
                  decisions={ws.decisions}
                  onJumpToMessage={handleJumpToMessage}
                  onResolve={answer}
                />
                <FirstUseTip />
                <TopQuestionsCard questions={ws.questions} onSeeAll={() => goTo("questions")} />
                <SectionsCard
                  sections={ws.sections}
                  businessLabel={TEMPLATES[ws.business.type].label}
                  onDecide={decideSection}
                />
                <ReviewPanel
                  decisions={ws.decisions}
                  readiness={ws.readiness}
                  selectedDecisionKey={selectedDecisionKey}
                  onSelectDecision={(key) => setSelectedDecisionKey((p) => (p === key ? null : key))}
                  onAnswer={answer}
                  onInclude={include}
                  messages={ws.chat?.messages ?? null}
                  onJumpToMessage={handleJumpToMessage}
                />
              </div>
            </div>
          ) : null}

          {step === "questions" ? (
            <div className="max-w-3xl">
              <QuestionsPanel
                questions={allQuestions}
                highlightedQuestionId={highlightedQuestionId}
                onEditQuestion={editQuestion}
                whatsappText={clientMessage(ws, "chat")}
                emailText={clientMessage(ws, "email")}
                ws={ws}
              />
              <div className="mt-5">
                <ClientLinkButton ws={ws} />
              </div>
            </div>
          ) : null}

          {step === "reply" ? (
            <div className="max-w-3xl space-y-5">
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
              <ReplyChangeLog changeLog={ws.changeLog} />
            </div>
          ) : null}

          {step === "brief" ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fafaf9] px-4 py-3 ring-1 ring-black/5">
                <p className="text-sm text-black/70">
                  <span className="font-semibold text-[#0b0b0c]">Kickoff gate:</span> {gate.headline}
                </p>
                <ExportButtons ws={ws} />
              </div>
              {isCafeSample ? <AssumptionTrapToggle showTrap={showAssumptionTrap} onToggle={setShowAssumptionTrap} /> : null}
              {!(isCafeSample && showAssumptionTrap) ? (
                <div className="grid gap-6 lg:grid-cols-2">
                  <BriefEditor brief={ws.brief} scopeChanges={ws.analysis.scopeChanges} onAnswer={answer} onInclude={include} />
                  <ChecklistEditor checklist={ws.checklist} onTick={tick} />
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Step footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-black/10 bg-[#fafaf9] px-5 py-4 sm:px-7">
          <div>
            {prev ? (
              <button type="button" onClick={() => goTo(prev)} className={SECONDARY}>
                ← {STEP_INFO[prev].label}
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {step === "questions" && isCafeSample && ws.analysis.reply === null ? (
              <button type="button" onClick={handleSimulateReply} className={SECONDARY}>
                Simulate the client&apos;s reply
              </button>
            ) : null}
            {next && step !== "message" ? (
              <button type="button" onClick={() => goTo(next)} className={PRIMARY}>
                {nextLabel[step]} →
              </button>
            ) : null}
            {step === "brief" ? (
              <button type="button" onClick={() => goTo("message")} className={SECONDARY}>
                Review another message
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
