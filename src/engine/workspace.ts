// Workspace functions — the ONLY way the screen should change review state.
// Every function returns a NEW Workspace (nothing is changed in place), and
// rebuilds the brief, checklist, questions and score so they always match.
// All of this runs in the browser; nothing is sent to a server.

import type {
  Analysis,
  DecisionItem,
  DecisionKey,
  ReplyChange,
  ReplyUpdate,
  Workspace,
} from "@/lib/types";
import { computeReadiness } from "@/lib/score";
import { DECISION_BY_KEY } from "@/lib/decisions";
import { buildBrief, buildChecklist } from "./buildBrief";
import { buildQuestions } from "./questions";
import { linkFlagsToQuestions } from "./analysis";
import { findVagueTerms } from "./vagueTerms";
import { businessQuestions, checkSections, detectBusinessType, templatesApply } from "./businessType";
import type { BusinessType, ClientChatText } from "@/types/briefready";
import { changeFlags } from "./chat";

/** Decisions as shown on screen: client's words + "applies" choices + pending conflicts + user answers. */
function effectiveDecisions(
  analysis: Analysis,
  userAnswers: Workspace["userAnswers"],
  appliesOverrides: Workspace["appliesOverrides"],
  pendingReply: ReplyUpdate[],
): DecisionItem[] {
  return analysis.decisions.map((original) => {
    const answer = userAnswers[original.key];
    // Answering something always means it applies.
    const applies = answer !== undefined ? true : (appliesOverrides[original.key] ?? original.applies);
    const d = { ...original, applies };
    const conflict = pendingReply.find((u) => u.kind === "conflict" && u.key === d.key && u.accepted === null);
    if (conflict) {
      return {
        ...d,
        status: "conflict",
        confirmedBy: null,
        quote: conflict.quote,
        conflictQuote: d.quote,
        note: conflict.note,
        userValue: answer ?? d.userValue,
      };
    }
    if (answer !== undefined) {
      const note = d.quote
        ? `Your answer. The client wrote "${d.quote.text}".`
        : "Your answer. The client did not mention this.";
      return { ...d, status: "confirmed", confirmedBy: "user", userValue: answer, note };
    }
    return d;
  });
}

type WorkspaceInput = Omit<
  Workspace,
  "decisions" | "brief" | "questions" | "readiness" | "business" | "sections" | "businessQuestions" | "businessOverride" | "sectionDecisions" | "chat" | "changeFlags"
> &
  Partial<Workspace>;

function rebuild(ws: WorkspaceInput): Workspace {
  const decisions = effectiveDecisions(ws.analysis, ws.userAnswers, ws.appliesOverrides, ws.pendingReply);
  // Business type: the user's choice, else detected from the client's request.
  const businessOverride = ws.businessOverride ?? null;
  const sectionDecisions = ws.sectionDecisions ?? {};
  const business = businessOverride
    ? { type: businessOverride, source: "user" as const, matchedWords: [] }
    : detectBusinessType(ws.analysis.request);
  const texts = { request: ws.analysis.request, reply: ws.analysis.reply };
  const sections = templatesApply(decisions) ? checkSections(business.type, texts, sectionDecisions) : [];
  const extraQuestions = templatesApply(decisions)
    ? businessQuestions(business.type, texts, sections).map((q) => ({ ...q, text: ws.questionEdits[q.id] ?? q.text }))
    : [];
  const questions = buildQuestions(decisions).map((q) => ({
    ...q,
    text: ws.questionEdits[q.id] ?? q.text,
  }));
  const analysis: Analysis = {
    ...ws.analysis,
    questions,
    vagueFlags: linkFlagsToQuestions(ws.analysis.vagueFlags, decisions),
  };
  return {
    analysis,
    userAnswers: ws.userAnswers,
    appliesOverrides: ws.appliesOverrides,
    questionEdits: ws.questionEdits,
    decisions,
    brief: buildBrief(decisions),
    checklist: buildChecklist(decisions, ws.checklist ?? []),
    questions,
    readiness: computeReadiness(decisions),
    pendingReply: ws.pendingReply,
    changeLog: ws.changeLog ?? [],
    businessOverride,
    sectionDecisions,
    business,
    sections,
    businessQuestions: extraQuestions,
    chat: ws.chat ?? null,
    // Flags come from the client's own words; one is resolved once the user (or a reply) settles it.
    changeFlags: changeFlags(ws.analysis.decisions, ws.chat?.messages ?? null).map((f) => ({
      ...f,
      resolved: decisions.find((d) => d.key === f.decisionKey)?.status === "confirmed",
    })),
  };
}

/** The user picks the business type (null = go back to the detected one). */
export function setBusinessType(ws: Workspace, type: BusinessType | null): Workspace {
  return rebuild({ ...ws, businessOverride: type, sectionDecisions: {} });
}

/** The user says a must-have section is included or not needed (null = undo). */
export function setSectionDecision(ws: Workspace, sectionId: string, decision: "included" | "skipped" | null): Workspace {
  const sectionDecisions = { ...ws.sectionDecisions };
  if (decision) sectionDecisions[sectionId] = decision;
  else delete sectionDecisions[sectionId];
  return rebuild({ ...ws, sectionDecisions });
}

/** Plain-English status, used in the reply change log. */
export function describeStatus(d: DecisionItem): string {
  if (!d.applies) return "Not applicable";
  if (d.status === "confirmed") {
    return d.confirmedBy === "user" ? "Confirmed by you" : d.confirmedBy === "reply" ? "Confirmed from client reply" : "Confirmed from request";
  }
  if (d.status === "conflict") return "Conflict";
  return `To be confirmed (${d.status === "unclear" ? "Unclear" : "Missing"})`;
}

/** Start a workspace from a fresh analysis (step 1). */
export function createWorkspace(analysis: Analysis, chat: ClientChatText | null = null): Workspace {
  return rebuild({
    analysis,
    chat,
    userAnswers: {},
    appliesOverrides: {},
    questionEdits: {},
    checklist: [],
    pendingReply: [],
    changeLog: [],
  });
}

/**
 * "Not applicable" / "Actually, include it" for Pages and Features.
 * Other decisions always apply, so this does nothing for them.
 */
export function setApplies(ws: Workspace, key: DecisionKey, applies: boolean): Workspace {
  if (!DECISION_BY_KEY[key].canBeNotApplicable) return ws;
  return rebuild({ ...ws, appliesOverrides: { ...ws.appliesOverrides, [key]: applies } });
}

/**
 * The user types an answer they already know, or edits a brief field.
 * It becomes "Confirmed by you". An empty answer removes it again.
 */
export function applyUserAnswer(ws: Workspace, key: DecisionKey, text: string): Workspace {
  const userAnswers = { ...ws.userAnswers };
  const clean = text.trim();
  if (clean) userAnswers[key] = clean;
  else delete userAnswers[key];
  return rebuild({ ...ws, userAnswers });
}

/** Tick or untick a checklist item. */
export function setChecklistDone(ws: Workspace, id: string, done: boolean): Workspace {
  return { ...ws, checklist: ws.checklist.map((c) => (c.id === id ? { ...c, done } : c)) };
}

/** The user rewords a question. An empty text restores the original wording. */
export function editQuestion(ws: Workspace, id: string, text: string): Workspace {
  const questionEdits = { ...ws.questionEdits };
  if (text.trim()) questionEdits[id] = text;
  else delete questionEdits[id];
  return rebuild({ ...ws, questionEdits });
}

/** Step 3: store the client's reply and the proposed updates (all waiting for a decision). */
export function setPendingReply(ws: Workspace, reply: string, updates: ReplyUpdate[]): Workspace {
  const requestFlags = ws.analysis.vagueFlags.filter((f) => f.source === "request");
  const analysis: Analysis = {
    ...ws.analysis,
    reply,
    vagueFlags: [...requestFlags, ...findVagueTerms(reply, "reply")],
  };
  return rebuild({ ...ws, analysis, pendingReply: updates.map((u) => ({ ...u, accepted: null })) });
}

/** Accept (true) or reject (false) one proposed update. Nothing is applied yet. */
export function decideReplyUpdate(ws: Workspace, id: string, accepted: boolean): Workspace {
  return rebuild({
    ...ws,
    pendingReply: ws.pendingReply.map((u) => (u.id === id ? { ...u, accepted } : u)),
  });
}

/** Apply every accepted update, drop rejected ones, keep undecided ones pending. */
export function applyDecidedReplyUpdates(ws: Workspace): Workspace {
  const userAnswers = { ...ws.userAnswers };
  const appliesOverrides = { ...ws.appliesOverrides };
  const scopeChanges = [...ws.analysis.scopeChanges];
  const decisions = ws.analysis.decisions.map((d) => {
    const u = ws.pendingReply.find((x) => x.key === d.key && x.accepted === true);
    if (!u) return d;
    delete appliesOverrides[d.key]; // the client talked about it, so it applies
    if (u.kind === "answered" || u.kind === "conflict") {
      delete userAnswers[d.key]; // the client's own words now settle it
      return {
        ...d,
        status: "confirmed" as const,
        confirmedBy: "reply" as const,
        quote: u.quote,
        conflictQuote: null,
        note: u.note,
        userValue: null,
        vagueTerms: [],
        applies: true, // the client answered it, so it applies
      };
    }
    if (u.kind === "stillVague" && d.status !== "confirmed") {
      return { ...d, status: "unclear" as const, confirmedBy: null, quote: u.quote, note: u.note, applies: true };
    }
    return d;
  });
  for (const u of ws.pendingReply) {
    if (u.kind === "newScope" && u.accepted === true) scopeChanges.push({ quote: u.quote, note: u.note });
  }
  const next = rebuild({
    ...ws,
    userAnswers,
    appliesOverrides,
    analysis: { ...ws.analysis, decisions, scopeChanges },
    pendingReply: ws.pendingReply.filter((u) => u.accepted === null),
  });

  // Change log for this reply: what changed, what is still open, how the score moved.
  const accepted = ws.pendingReply.filter((u) => u.accepted === true);
  if (accepted.length === 0) return next;
  const before = new Map(ws.decisions.map((d) => [d.key, d]));
  const after = new Map(next.decisions.map((d) => [d.key, d]));
  const changes: ReplyChange[] = accepted.map((u) => {
    if (u.key === null) {
      return { key: null, label: "New scope", kind: u.kind, from: "Not in the request", to: "Added in reply — scope change", quote: u.quote };
    }
    return {
      key: u.key,
      label: DECISION_BY_KEY[u.key].label,
      kind: u.kind,
      from: describeStatus(before.get(u.key)!),
      to: describeStatus(after.get(u.key)!),
      quote: u.quote,
    };
  });
  return {
    ...next,
    changeLog: [
      ...ws.changeLog,
      {
        round: ws.changeLog.length + 1,
        changes,
        stillOpen: next.decisions.filter((d) => d.applies && d.status !== "confirmed").map((d) => d.key),
        scoreBefore: ws.readiness,
        scoreAfter: next.readiness,
      },
    ],
  };
}

/** Demo shortcut ("Simulate client reply"): accept everything except conflicts, then apply. */
export function acceptAllReplyUpdates(ws: Workspace): Workspace {
  let next = ws;
  for (const u of ws.pendingReply) {
    if (u.kind !== "conflict") next = decideReplyUpdate(next, u.id, true);
  }
  return applyDecidedReplyUpdates(next);
}
