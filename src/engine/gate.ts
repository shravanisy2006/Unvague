// Kickoff Gate — "can I start work now, or send the questions first?"
// Pure code, no AI. Looks only at the four things that must be settled before
// any work begins. Anything not confirmed (unclear, missing, or a conflict
// waiting for a decision) is a blocker.

import type { DecisionKey, Status, Workspace } from "@/lib/types";
import { DECISION_BY_KEY } from "@/lib/decisions";

/** The must-haves before work begins, in the order they are shown. */
export const GATE_KEYS: DecisionKey[] = ["deliverables", "deadline", "contentOwner", "definitionOfDone"];

export interface GateItem {
  key: DecisionKey;
  label: string;
  status: Status;
  settled: boolean;
  /** The question that would settle it, if one is in the list. */
  questionId: string | null;
}

export interface KickoffGate {
  ready: boolean;
  settled: number;
  total: number;
  items: GateItem[];
  blockers: GateItem[];
  headline: string;
  advice: string;
}

/** How each must-have reads inside a sentence ("Starting now means guessing …"). */
const IN_SENTENCE: Record<string, string> = {
  deliverables: "the deliverables",
  deadline: "the deadline",
  contentOwner: "who provides content",
  definitionOfDone: "the definition of done",
};

function listLabels(labels: string[]): string {
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

export function kickoffGate(ws: Workspace): KickoffGate {
  const items: GateItem[] = GATE_KEYS.map((key) => {
    const d = ws.decisions.find((x) => x.key === key)!;
    const q = ws.questions.find((x) => x.decision === key);
    return {
      key,
      label: DECISION_BY_KEY[key].label,
      status: d.status,
      settled: d.status === "confirmed",
      questionId: q ? q.id : null,
    };
  });

  const blockers = items.filter((i) => !i.settled);
  const settled = items.length - blockers.length;
  const ready = blockers.length === 0;
  const phrases = blockers.map((b) => IN_SENTENCE[b.key]);

  return {
    ready,
    settled,
    total: items.length,
    items,
    blockers,
    headline: ready
      ? "Ready to start"
      : `Not ready to start: ${blockers.length} open ${blockers.length === 1 ? "blocker" : "blockers"}`,
    advice: ready
      ? "The must-haves are settled. Send the brief for sign-off and begin."
      : `Send the questions first. Starting now means guessing ${listLabels(phrases)}.`,
  };
}
