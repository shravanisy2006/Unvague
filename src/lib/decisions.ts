// The 9 decisions: labels, score weights, question order, lifecycle phase,
// and the fixed text used for checklist items and client questions.
// Weights are published in our plan and shown on screen next to the score.

import type { DecisionKey, Phase } from "./types";

export interface DecisionInfo {
  key: DecisionKey;
  label: string;
  weight: number; // out of 100 in total
  questionOrder: number; // 1 = ask first (blocks work most)
  phase: Phase; // where it shows in the checklist
  canBeNotApplicable: boolean; // only Pages and Features can be "Not applicable"
  checklist: string; // checklist item text
  askMissing: string; // question when the request says nothing about it
  askUnclear: string; // question when it is vague; {quote} is replaced with the client's words
}

export const DECISIONS: DecisionInfo[] = [
  {
    key: "deadline",
    label: "Deadline and dates",
    weight: 15,
    questionOrder: 1,
    phase: "before",
    canBeNotApplicable: false,
    checklist: "Agree the deadline and any key dates",
    askMissing: "Do you have a date in mind for this to be finished?",
    askUnclear: "You mentioned \"{quote}\". Could you share a specific date you'd like this finished by?",
  },
  {
    key: "deliverables",
    label: "Deliverables",
    weight: 15,
    questionOrder: 2,
    phase: "before",
    canBeNotApplicable: false,
    checklist: "Confirm exactly what will be delivered",
    askMissing: "Could you confirm exactly what you'd like us to deliver?",
    askUnclear: "When you say \"{quote}\", what exactly should the final deliverable include?",
  },
  {
    key: "pages",
    label: "Pages / screens",
    weight: 12,
    questionOrder: 3,
    phase: "before",
    canBeNotApplicable: true,
    checklist: "Confirm the list of pages or screens",
    askMissing: "Which pages or screens would you like included?",
    askUnclear: "You mentioned \"{quote}\". Which pages or screens should be included?",
  },
  {
    key: "features",
    label: "Features",
    weight: 12,
    questionOrder: 4,
    phase: "before",
    canBeNotApplicable: true,
    checklist: "Confirm the features to build",
    askMissing: "Are there any features you need, such as booking, ordering, forms or log-in?",
    askUnclear: "You mentioned \"{quote}\". Could you list the specific features you need?",
  },
  {
    key: "contentNeeded",
    label: "Content needed",
    weight: 10,
    questionOrder: 5,
    phase: "during",
    canBeNotApplicable: false,
    checklist: "Collect all content (text, images, logos)",
    askMissing: "What content will be needed from your side, for example text, photos or brand details?",
    askUnclear: "You mentioned \"{quote}\". What content exactly will be needed?",
  },
  {
    key: "contentOwner",
    label: "Who provides content",
    weight: 8,
    questionOrder: 6,
    phase: "during",
    canBeNotApplicable: false,
    checklist: "Agree who provides each piece of content",
    askMissing: "Will you provide the content, or would you like us to create it?",
    askUnclear: "You mentioned \"{quote}\". Who will provide each part of the content?",
  },
  {
    key: "definitionOfDone",
    label: "Definition of done",
    weight: 12,
    questionOrder: 7,
    phase: "handoff",
    canBeNotApplicable: false,
    checklist: "Agree what \"done\" means (handover, hosting, number of revisions)",
    askMissing: "What would \"done\" look like for you, including handover and how many rounds of changes?",
    askUnclear: "You mentioned \"{quote}\". What would \"done\" look like for you?",
  },
  {
    key: "constraints",
    label: "Constraints",
    weight: 8,
    questionOrder: 8,
    phase: "before",
    canBeNotApplicable: false,
    checklist: "Confirm budget, style and technical constraints",
    askMissing: "Are there any constraints we should know about, such as budget, style or technology?",
    askUnclear: "When you say \"{quote}\", is there an example you like that we could use as a reference?",
  },
  {
    key: "responsibilities",
    label: "Responsibilities",
    weight: 8,
    questionOrder: 9,
    phase: "handoff",
    canBeNotApplicable: false,
    checklist: "Confirm who reviews and approves the work",
    askMissing: "Who on your side will review and approve the work?",
    askUnclear: "You mentioned \"{quote}\". Who will review and approve the work?",
  },
];

export const DECISION_BY_KEY: Record<DecisionKey, DecisionInfo> = Object.fromEntries(
  DECISIONS.map((d) => [d.key, d]),
) as Record<DecisionKey, DecisionInfo>;

export const PHASE_LABEL: Record<Phase, string> = {
  before: "Before work begins",
  during: "During work",
  handoff: "Handoff",
};
