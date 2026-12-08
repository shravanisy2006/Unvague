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
    askMissing: "By which date do you need this finished (for example 15 January)? Is that date fixed, for example because of an event or launch, or can it move by a week?",
    askUnclear: "You wrote \"{quote}\". Which specific date should it be finished by (for example 15 January), and is that date fixed or flexible?",
  },
  {
    key: "deliverables",
    label: "Deliverables",
    weight: 15,
    questionOrder: 2,
    phase: "before",
    canBeNotApplicable: false,
    checklist: "Confirm exactly what will be delivered",
    askMissing: "What exactly should we hand over: a live website, a mobile app, design files only (for example Figma), a logo with brand colours, or something else?",
    askUnclear: "You wrote \"{quote}\". What exactly should we hand over: the finished, live product, the design files only, or both?",
  },
  {
    key: "pages",
    label: "Pages / screens",
    weight: 12,
    questionOrder: 3,
    phase: "before",
    canBeNotApplicable: true,
    checklist: "Confirm the list of pages or screens",
    askMissing: "Which pages or screens do you need? For example: Home, About, Services or Menu, Gallery, Contact, Booking. List them, or tell us how many.",
    askUnclear: "You wrote \"{quote}\". Which pages exactly? For example: Home, About, Services or Menu, Gallery, Contact. List them, or give a number.",
  },
  {
    key: "features",
    label: "Features",
    weight: 12,
    questionOrder: 4,
    phase: "before",
    canBeNotApplicable: true,
    checklist: "Confirm the features to build",
    askMissing: "Which of these do you need: contact form, online booking, online payment, ordering, log-in, map, WhatsApp button, blog? Anything else?",
    askUnclear: "You wrote \"{quote}\". Which features exactly? For example: booking, payment, log-in, contact form. List the ones you need.",
  },
  {
    key: "contentNeeded",
    label: "Content needed",
    weight: 10,
    questionOrder: 5,
    phase: "during",
    canBeNotApplicable: false,
    checklist: "Collect all content (text, images, logos)",
    askMissing: "What will go in it: text for each page, photos, logo, a price list or menu, videos? Which of these do you already have ready?",
    askUnclear: "You wrote \"{quote}\". Which content exactly (text, photos, logo, prices), and is it ready now?",
  },
  {
    key: "contentOwner",
    label: "Who provides content",
    weight: 8,
    questionOrder: 6,
    phase: "during",
    canBeNotApplicable: false,
    checklist: "Agree who provides each piece of content",
    askMissing: "Who will provide the text and photos: you, or should we write and source them (this can add to the cost)?",
    askUnclear: "You wrote \"{quote}\". Who provides each part (text, photos, logo), and by which date can we have them?",
  },
  {
    key: "definitionOfDone",
    label: "Definition of done",
    weight: 12,
    questionOrder: 7,
    phase: "handoff",
    canBeNotApplicable: false,
    checklist: "Agree what \"done\" means (handover, hosting, number of revisions)",
    askMissing: "What counts as finished for you: live on your own domain, how many rounds of changes (for example 2), and do you need hosting, training or the source files?",
    askUnclear: "You wrote \"{quote}\". What counts as finished: live on your domain, how many rounds of changes, and which files we hand over?",
  },
  {
    key: "constraints",
    label: "Constraints",
    weight: 8,
    questionOrder: 8,
    phase: "before",
    canBeNotApplicable: false,
    checklist: "Confirm budget, style and technical constraints",
    askMissing: "Is there anything we must work within: a budget range, a platform (for example WordPress, Shopify, Android and iPhone), brand colours, or a site you like as a reference?",
    askUnclear: "You wrote \"{quote}\". Could you share 1 or 2 websites or designs you like (links are fine), and any colours or fonts we must use?",
  },
  {
    key: "responsibilities",
    label: "Responsibilities",
    weight: 8,
    questionOrder: 9,
    phase: "handoff",
    canBeNotApplicable: false,
    checklist: "Confirm who reviews and approves the work",
    askMissing: "Who on your side gives the final approval, and how should we reach them (WhatsApp or email)?",
    askUnclear: "You wrote \"{quote}\". Who gives the final approval (name and role), and how quickly can they usually reply?",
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
