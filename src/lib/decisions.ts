// The 9 decisions: their labels, score weights and question order.
// Weights are published in our plan and shown on screen next to the score.

import type { DecisionKey } from "./types";

export interface DecisionInfo {
  key: DecisionKey;
  label: string;
  weight: number; // out of 100 in total
  questionOrder: number; // 1 = ask first (blocks work most)
}

export const DECISIONS: DecisionInfo[] = [
  { key: "deadline", label: "Deadline and dates", weight: 15, questionOrder: 1 },
  { key: "deliverables", label: "Deliverables", weight: 15, questionOrder: 2 },
  { key: "pages", label: "Pages / screens", weight: 12, questionOrder: 3 },
  { key: "features", label: "Features", weight: 12, questionOrder: 4 },
  { key: "contentNeeded", label: "Content needed", weight: 10, questionOrder: 5 },
  { key: "contentOwner", label: "Who provides content", weight: 8, questionOrder: 6 },
  { key: "definitionOfDone", label: "Definition of done", weight: 12, questionOrder: 7 },
  { key: "constraints", label: "Constraints", weight: 8, questionOrder: 8 },
  { key: "responsibilities", label: "Responsibilities", weight: 8, questionOrder: 9 },
];

export const DECISION_BY_KEY: Record<DecisionKey, DecisionInfo> = Object.fromEntries(
  DECISIONS.map((d) => [d.key, d]),
) as Record<DecisionKey, DecisionInfo>;
