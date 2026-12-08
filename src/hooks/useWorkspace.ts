"use client";

// Client-only workspace state hook (B1). Holds the Workspace in memory only
// and routes every state change through the pure functions in "@/engine".

import { useCallback, useEffect, useRef, useState } from "react";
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
} from "@/engine";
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
}

export function useWorkspace(options: UseWorkspaceOptions = {}) {
  const { hasUnsavedDraft = false } = options;

  const [ws, setWs] = useState<Workspace>(() => createWorkspace(sampleReview));
  const [loadingAction, setLoadingAction] = useState<LoadingAction>(null);
  const [error, setError] = useState<WorkspaceError | null>(null);
  const [fromSample, setFromSample] = useState<boolean>(false);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(cafeSample.id);
  const [hideContacts, setHideContacts] = useState<boolean>(true);
  const [maskedCounts, setMaskedCounts] = useState<MaskedCounts | null>(null);

  const lastFailedActionRef = useRef<(() => Promise<boolean>) | null>(null);

  const hasUnsavedWork =
    hasUnsavedDraft ||
    Object.keys(ws.userAnswers).length > 0 ||
    Object.keys(ws.appliesOverrides).length > 0 ||
    Object.keys(ws.questionEdits).length > 0 ||
    ws.checklist.some((item) => item.done) ||
    ws.pendingReply.length > 0 ||
    ws.analysis.reply !== null ||
    ws.analysis.request !== cafeSample.request;

  useEffect(() => {
    if (!hasUnsavedWork) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedWork]);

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

  const simulateReply = useCallback(() => {
    if (!cafeSample.reply) return;
    setError(null);
    setFromSample(true);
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

  const analyzeRequest = useCallback(
    async (rawText: string): Promise<boolean> => {
      const prepared = prepareText(rawText);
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
            body: JSON.stringify({ mode: "request", request: prepared.text }),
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
            setWs(createWorkspace(data.analysis));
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
    [prepareText],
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
      const stored = STORED_SAMPLE_REVIEWS[sample.id];
      if (stored) {
        setWs(createWorkspace(stored));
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
  };
}
