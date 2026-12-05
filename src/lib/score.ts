// Brief Readiness score (module 8).
// Count: how many of the 9 decisions are confirmed (by request, reply or user).
// Weighted: the sum of the weights of confirmed decisions, out of 100.

import { DECISION_BY_KEY } from "./decisions";
import type { DecisionItem } from "./types";

export interface Readiness {
  confirmed: number;
  total: number;
  weighted: number;
}

export function computeReadiness(decisions: DecisionItem[]): Readiness {
  const confirmed = decisions.filter((d) => d.status === "confirmed");
  return {
    confirmed: confirmed.length,
    total: decisions.length,
    weighted: confirmed.reduce((sum, d) => sum + DECISION_BY_KEY[d.key].weight, 0),
  };
}
