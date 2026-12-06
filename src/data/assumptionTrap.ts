// Assumption Trap (task 5): what a typical "guessing" AI might write for the
// café request, shown ONLY as a labelled example of what NOT to trust, beside
// Unvague's safe brief. Hand-written for the demo. Never export it as a brief.

import type { DecisionKey } from "@/lib/types";

export interface TrapField {
  key: DecisionKey;
  label: string;
  value: string; // what the guessing AI wrote
  guessed: boolean; // true = not said by the client
  why: string; // why this is (or isn't) a guess
}

export const ASSUMPTION_TRAP_TITLE = "What a guessing AI might write";
export const ASSUMPTION_TRAP_WARNING =
  "Example only. This brief sounds complete, but most of it was never said by the client. Do not send or export it.";

export const assumptionTrapCafe: TrapField[] = [
  { key: "deadline", label: "Deadline and dates", value: "2 weeks", guessed: true, why: "The client wrote \"ASAP\". Two weeks is an invented number." },
  { key: "deliverables", label: "Deliverables", value: "Responsive 5-page café website", guessed: true, why: "The client said \"a few pages\", not 5, and never mentioned responsive design." },
  { key: "pages", label: "Pages / screens", value: "Home, Menu, About, Gallery, Contact", guessed: true, why: "No pages were named. These are typical café pages, not the client's choice." },
  { key: "features", label: "Features", value: "Online menu, table booking, Google Maps, Instagram feed", guessed: true, why: "No features were mentioned. Booking alone could double the work." },
  { key: "contentNeeded", label: "Content needed", value: "Menu text, About copy, 15–20 photos", guessed: true, why: "The client only mentioned photos, with no number." },
  { key: "contentOwner", label: "Who provides content", value: "Client provides photos", guessed: false, why: "Stated by the client: \"Will send photos later\"." },
  { key: "definitionOfDone", label: "Definition of done", value: "Live on the client's domain, 2 revision rounds", guessed: true, why: "Hosting, domain and revisions were never discussed." },
  { key: "constraints", label: "Constraints", value: "Modern minimalist design in warm earthy colours", guessed: true, why: "\"Modern\" and \"simple\" were turned into a specific style the client never asked for." },
  { key: "responsibilities", label: "Responsibilities", value: "Café owner approves the final design", guessed: true, why: "Who approves was never mentioned." },
];
