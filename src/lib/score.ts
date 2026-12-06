// Brief Readiness score (module 8).
// Only decisions that apply to this job are counted (Pages/Features can be
// "Not applicable", e.g. for a logo).
// Count:    confirmed decisions / decisions that apply
// Weighted: weights of confirmed decisions / weights of decisions that apply, × 100

import { DECISION_BY_KEY } from "./decisions";
import type { DecisionItem, Readiness } from "./types";

export type { Readiness };

export function computeReadiness(decisions: DecisionItem[]): Readiness {
  const applicable = decisions.filter((d) => d.applies);
  const confirmed = applicable.filter((d) => d.status === "confirmed");
  const weightOf = (list: DecisionItem[]) => list.reduce((sum, d) => sum + DECISION_BY_KEY[d.key].weight, 0);
  const possible = weightOf(applicable);
  return {
    confirmed: confirmed.length,
    total: applicable.length,
    weighted: possible === 0 ? 0 : Math.round((weightOf(confirmed) / possible) * 100),
  };
}
