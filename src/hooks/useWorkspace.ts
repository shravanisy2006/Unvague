"use client";

// Client-only workspace state hook (B1). Holds the Workspace in memory only
// and routes every state change through the pure functions in "@/engine".

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import {
  applyDecidedReplyUpdates,
  applyUserAnswer,
  createWorkspace,
  decideReplyUpdate,
  editQuestion as engineEditQuestion,
  maskContactDetails,
  type MaskResult,
  setApplies,
  setChecklistDone,
  setPendingReply,
  setBusinessType as engineSetBusinessType,
  setSectionDecision as engineSetSectionDecision,
  looksLikeChat,
  parseChat,
  guessClient,
  clientText,
} from "@/engine";
import { CHAT_SAMPLE_ID, sampleChatClient, sampleChatRaw, sampleChatReview } from "@/data/sampleChat";
import type { BusinessType, ClientChatText } from "@/types/briefready";
import { STORED_SAMPLE_REVIEWS, cafeSample, sampleReplyUpdates, sampleReview } from "@/data/sampleReview";
import { SAMPLES } from "@/data/samples";
import type { AnalyzeResponse, DecisionKey, Workspace } from "@/lib/types";

export interface WorkspaceError {
  message: string;
  retryable: boolean;
}

export type LoadingAction = "request" | "reply" | null;

export interface MaskedCounts {
  emails: number;
  phones: number;
}

export interface UseWorkspaceOptions {
  hasUnsavedDraft?: boolean;
  /** Screen state saved with the review (the message box text, whether the last review was live). */
  screenState?: SavedScreenState;
  /** Called once if a saved review was restored from this browser. */
  onRestore?: (screen: SavedScreenState) => void;
  /** false for the front-page example: never read, write or warn about saved work. Default true. */
  persist?: boolean;
}

export function useWorkspace(options: UseWorkspaceOptions = {}) {
  const { hasUnsavedDraft = false, screenState, onRestore, persist = true } = options;

  const [ws, setWs] = useState<Workspace>(() => createWorkspace(sampleReview));
  const [loadingAction, setLoadingAction] = useState<LoadingAction>(null);
  const [error, setError] = useState<WorkspaceError | null>(null);
  const [fromSample, setFromSample] = useState<boolean>(false);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(cafeSample.id);
  const [hideContacts, setHideContacts] = useState<boolean>(true);
  const [maskedCounts, setMaskedCounts] = useState<MaskedCounts | null>(null);
  // The exact text that produced the current review (a single message, or the raw chat).
  const [reviewedText, setReviewedText] = useState<string>(cafeSample.request);

  const lastFailedActionRef = useRef<(() => Promise<boolean>) | null>(null);

  /** Deletes the saved review from this browser and goes back to the café sample. */
  const clearSaved = useCallback(() => {
    removeSaved();
    setWs(createWorkspace(sampleReview));
    setReviewedText(cafeSample.request);
    setFromSample(false);
    setActiveSampleId(cafeSample.id);
    setError(null);
    setMaskedCounts(null);
    onRestore?.({ draft: cafeSample.request, liveRun: false });
  }, [onRestore]);

  const hasUnsavedWork =
    hasUnsavedDraft ||
    Object.keys(ws.userAnswers).length > 0 ||
    Object.keys(ws.appliesOverrides).length > 0 ||
    Object.keys(ws.questionEdits).length > 0 ||
    ws.checklist.some((item) => item.done) ||
    ws.pendingReply.length > 0 ||
    ws.analysis.reply !== null ||
    ws.analysis.request !== cafeSample.request;

  // Save in this browser (local storage only, never a server). Restore once on load.
  const [restoreChecked, setRestoreChecked] = useState(false);
  const [canSave, setCanSave] = useState(false);
  const notifyRestore = useEffectEvent((screen: SavedScreenState) => onRestore?.(screen));

  useEffect(() => {
    // Read after the first paint, so the server-rendered page and the browser agree.
    const id = window.setTimeout(() => {
      if (!persist) {
        setRestoreChecked(true); // the example never touches the saved review
        return;
      }
      const saved = loadSaved();
      if (saved) {
        setWs(saved.ws);
        setReviewedText(saved.reviewedText);
        setFromSample(saved.fromSample);
        setActiveSampleId(saved.activeSampleId);
        setHideContacts(saved.hideContacts);
        notifyRestore(saved.screen);
      }
      setCanSave(storageWorks());
      setRestoreChecked(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, [persist]);

  useEffect(() => {
    if (!restoreChecked || !canSave) return; // never overwrite a saved review before it was read
    if (!hasUnsavedWork) {
      removeSaved(); // nothing of the user's yet (the untouched café sample): nothing to keep
      return;
    }
    writeSaved({
      v: SAVE_VERSION,
      savedAt: new Date().toISOString(),
      ws,
      reviewedText,
      fromSample,
      activeSampleId,
      hideContacts,
      screen: screenState ?? { draft: reviewedText, liveRun: false },
    });
  }, [restoreChecked, canSave, hasUnsavedWork, ws, reviewedText, fromSample, activeSampleId, hideContacts, screenState]);

  useEffect(() => {
    if (!persist || !hasUnsavedWork || canSave) return; // saved in this browser (or just the example), so leaving loses nothing

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [persist, hasUnsavedWork, canSave]);

  const answer = useCallback((key: DecisionKey, text: string) => {
    setWs((prev) => applyUserAnswer(prev, key, text));
  }, []);

  const include = useCallback((key: DecisionKey, applies: boolean) => {
    setWs((prev) => setApplies(prev, key, applies));
  }, []);

  const tick = useCallback((id: string, done: boolean) => {
    setWs((prev) => setChecklistDone(prev, id, done));
  }, []);

  const editQuestion = useCallback((id: string, text: string) => {
    setWs((prev) => engineEditQuestion(prev, id, text));
  }, []);

  const decide = useCallback((id: string, accepted: boolean) => {
    setWs((prev) => decideReplyUpdate(prev, id, accepted));
  }, []);

  const applyReply = useCallback(() => {
    setWs((prev) => applyDecidedReplyUpdates(prev));
  }, []);

  const setBusinessType = useCallback((type: BusinessType | null) => {
    setWs((prev) => engineSetBusinessType(prev, type));
  }, []);

  const decideSection = useCallback((sectionId: string, decision: "included" | "skipped" | null) => {
    setWs((prev) => engineSetSectionDecision(prev, sectionId, decision));
  }, []);

  const simulateReply = useCallback(() => {
    if (!cafeSample.reply) return;
    setError(null);
    lastFailedActionRef.current = null;
    setWs((prev) => setPendingReply(prev, cafeSample.reply!, sampleReplyUpdates));
  }, []);

  const prepareText = useCallback(
    (rawText: string): MaskResult => {
      if (!hideContacts) {
        setMaskedCounts(null);
        return { text: rawText, emails: 0, phones: 0 };
      }
      const result = maskContactDetails(rawText);
      if (result.emails > 0 || result.phones > 0) {
        setMaskedCounts({ emails: result.emails, phones: result.phones });
      } else {
        setMaskedCounts(null);
      }
      return result;
    },
    [hideContacts],
  );

  /** A pasted chat → the chosen client's messages (contacts hidden per message, so positions stay right). */
  const prepareChat = useCallback(
    (rawText: string, clientName?: string | null): ClientChatText | null => {
      const transcript = parseChat(rawText);
      const name = clientName ?? guessClient(transcript);
      if (!name) return null;
      let emails = 0;
      let phones = 0;
      const masked = hideContacts
        ? {
            ...transcript,
            messages: transcript.messages.map((m) => {
              const r = maskContactDetails(m.text);
              emails += r.emails;
              phones += r.phones;
              return { ...m, text: r.text };
            }),
          }
        : transcript;
      setMaskedCounts(emails > 0 || phones > 0 ? { emails, phones } : null);
      return clientText(masked, name);
    },
    [hideContacts],
  );

  const analyzeRequest = useCallback(
    async (rawText: string, clientName?: string | null): Promise<boolean> => {
      const chat = looksLikeChat(rawText) ? prepareChat(rawText, clientName) : null;
      const prepared = chat ? { text: chat.text, emails: 0, phones: 0 } : prepareText(rawText);
      if (chat && !chat.text.trim()) {
        setError({ message: "No messages from the client were found in this chat. Check who the client is.", retryable: false });
        lastFailedActionRef.current = null;
        return false;
      }
      if (!prepared.text.trim()) {
        setError({ message: "Paste a request first.", retryable: false });
        lastFailedActionRef.current = null;
        return false;
      }

      const run = async (): Promise<boolean> => {
        setLoadingAction("request");
        setError(null);
        setFromSample(false);

        try {
          const res = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode: "request", request: prepared.text, ...(chat ? { chat: true } : {}) }),
          });
          let data: AnalyzeResponse;
          try {
            data = (await res.json()) as AnalyzeResponse;
          } catch {
            // The server was cut off before it could answer (usually the AI took too long).
            setError({ message: "The AI took too long to answer. Please try again in a moment.", retryable: true });
            lastFailedActionRef.current = run;
            return false;
          }

          if (data.ok && data.mode === "request") {
            setWs(createWorkspace(data.analysis, chat));
            setReviewedText(rawText);
            setFromSample(data.fromSample);
            setActiveSampleId(data.analysis.request === cafeSample.request ? cafeSample.id : null);
            lastFailedActionRef.current = null;
            return true;
          }

          if (!data.ok) {
            setError({ message: data.error, retryable: data.retryable });
            lastFailedActionRef.current = data.retryable ? run : null;
            return false;
          }

          setError({ message: "Unexpected response from the server.", retryable: true });
          lastFailedActionRef.current = run;
          return false;
        } catch {
          setError({
            message: "Could not reach the server. Please check your connection and try again.",
            retryable: true,
          });
          lastFailedActionRef.current = run;
          return false;
        } finally {
          setLoadingAction(null);
        }
      };

      return run();
    },
    [prepareText, prepareChat],
  );

  const analyzeReply = useCallback(
    async (rawReply: string): Promise<boolean> => {
      const prepared = prepareText(rawReply);
      if (!prepared.text.trim()) {
        setError({ message: "Paste the client's reply first.", retryable: false });
        lastFailedActionRef.current = null;
        return false;
      }

      const currentAnalysis = ws.analysis;

      const run = async (): Promise<boolean> => {
        setLoadingAction("reply");
        setError(null);
        setFromSample(false);

        try {
          const res = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: "reply",
              request: currentAnalysis.request,
              reply: prepared.text,
              analysis: currentAnalysis,
            }),
          });
          let data: AnalyzeResponse;
          try {
            data = (await res.json()) as AnalyzeResponse;
          } catch {
            // The server was cut off before it could answer (usually the AI took too long).
            setError({ message: "The AI took too long to answer. Please try again in a moment.", retryable: true });
            lastFailedActionRef.current = run;
            return false;
          }

          if (data.ok && data.mode === "reply") {
            setWs((prev) => setPendingReply(prev, prepared.text, data.updates));
            setFromSample(data.fromSample);
            lastFailedActionRef.current = null;
            return true;
          }

          if (!data.ok) {
            setError({ message: data.error, retryable: data.retryable });
            lastFailedActionRef.current = data.retryable ? run : null;
            return false;
          }

          setError({ message: "Unexpected response from the server.", retryable: true });
          lastFailedActionRef.current = run;
          return false;
        } catch {
          setError({
            message: "Could not reach the server. Please check your connection and try again.",
            retryable: true,
          });
          lastFailedActionRef.current = run;
          return false;
        } finally {
          setLoadingAction(null);
        }
      };

      return run();
    },
    [prepareText, ws.analysis],
  );

  const loadSample = useCallback(
    async (sampleId: string): Promise<string | null> => {
      const sample = SAMPLES.find((item) => item.id === sampleId);
      if (!sample) return null;

      setError(null);
      setMaskedCounts(null);
      lastFailedActionRef.current = null;

      // Every sample has a stored, code-checked review, so it opens instantly.
      if (sample.id === CHAT_SAMPLE_ID) {
        setWs(createWorkspace(sampleChatReview, sampleChatClient));
        setReviewedText(sampleChatRaw);
        setFromSample(false);
        setActiveSampleId(sample.id);
        return sample.request;
      }
      const stored = STORED_SAMPLE_REVIEWS[sample.id];
      if (stored) {
        setWs(createWorkspace(stored));
        setReviewedText(sample.request);
        setFromSample(false);
        setActiveSampleId(sample.id);
        return sample.request;
      }

      setActiveSampleId(sample.id);
      await analyzeRequest(sample.request);
      return sample.request;
    },
    [analyzeRequest],
  );

  const retry = useCallback(async (): Promise<boolean> => {
    if (!lastFailedActionRef.current) return false;
    return lastFailedActionRef.current();
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    lastFailedActionRef.current = null;
  }, []);

  return {
    ws,
    loading: loadingAction !== null,
    loadingAction,
    error,
    fromSample,
    activeSampleId,
    isCafeSample: ws.analysis.request === cafeSample.request,
    hideContacts,
    setHideContacts,
    maskedCounts,
    hasUnsavedWork,
    answer,
    include,
    tick,
    editQuestion,
    analyzeRequest,
    analyzeReply,
    simulateReply,
    decide,
    applyReply,
    loadSample,
    retry,
    clearError,
    reviewedText,
    setBusinessType,
    decideSection,
    canSave,
    clearSaved,
  };
}

// ---------------------------------------------------------------------------
// Saving in this browser (local storage). Never sent anywhere.
// ---------------------------------------------------------------------------

export interface SavedScreenState {
  draft: string;
  liveRun: boolean;
  /** Own workspace: true once the user's own message was reviewed (older saves: treated as true). */
  reviewed?: boolean;
}

const SAVE_KEY = "unvague-saved-review";
const SAVE_VERSION = 1;
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // forget after 30 days

interface Saved {
  v: number;
  savedAt: string;
  ws: Workspace;
  reviewedText: string;
  fromSample: boolean;
  activeSampleId: string | null;
  hideContacts: boolean;
  screen: SavedScreenState;
}

const REQUIRED_WS_KEYS: (keyof Workspace)[] = [
  "analysis", "decisions", "brief", "questions", "readiness", "checklist",
  "userAnswers", "pendingReply", "changeLog", "business", "sections", "businessQuestions", "changeFlags",
];

function loadSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Saved;
    const fresh = Date.now() - Date.parse(saved.savedAt) < MAX_AGE_MS;
    const shapeOk =
      saved.v === SAVE_VERSION &&
      typeof saved.reviewedText === "string" &&
      typeof saved.ws?.analysis?.request === "string" &&
      Array.isArray(saved.ws.decisions) &&
      saved.ws.decisions.length === 9 &&
      REQUIRED_WS_KEYS.every((k) => saved.ws[k] !== undefined) &&
      typeof saved.screen?.draft === "string";
    if (!fresh || !shapeOk) {
      window.localStorage.removeItem(SAVE_KEY); // old or broken: start clean
      return null;
    }
    return saved;
  } catch {
    return null; // storage blocked or unreadable: just don't restore
  }
}

function writeSaved(saved: Saved) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
  } catch {
    /* storage full or blocked (private mode): keep working without saving */
  }
}

function storageWorks(): boolean {
  try {
    const k = "unvague-test";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

function removeSaved() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    /* nothing to do */
  }
}
