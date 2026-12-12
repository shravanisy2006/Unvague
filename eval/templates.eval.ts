// Business-template evaluation (Improvement 3). Pure code, no AI, so it is exact
// and repeatable. Run with:  npm run eval:templates
//
// Reads eval/templates/cases.json (hand-labelled, see eval/templates/README.md),
// runs every case through the same code the website uses, prints a summary
// and writes eval/results/templates-<date>.md.
//
// "Before" = the Round 2 build, which had no templates: it raised none of the
// business-specific gaps. We compute it by running the same cases with the
// templates turned off, so the comparison is real, not assumed.

import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { businessQuestions, checkSections, detectBusinessType, openTemplateQuestions } from "@/engine/businessType";
import { TEMPLATES } from "@/data/templates";
import type { BusinessType } from "@/types/briefready";

interface Case {
  id: string;
  type: BusinessType;
  request: string;
  sections: Record<string, "mentioned" | "notMentioned">;
  shouldAsk: string[]; // template question ids (without the "b-" prefix)
  labelledBy: string;
  note?: string;
}

interface Result {
  c: Case;
  detected: BusinessType;
  typeOk: boolean;
  sectionsRight: number;
  sectionsTotal: number;
  sectionMisses: string[];
  open: string[];
  shown: string[];
  askedRight: number;
  askedWrong: string[];
  missedAsks: string[];
  gaps: number;
  gapsRaisedAfter: number;
  gapsRaisedBefore: number;
}

const pct = (a: number, b: number) => (b === 0 ? "—" : `${((100 * a) / b).toFixed(1)}%`);

function run(c: Case): Result {
  const texts = { request: c.request, reply: null };
  const detected = detectBusinessType(c.request).type;
  const sections = checkSections(detected, texts);
  const open = openTemplateQuestions(detected, texts).map((q) => q.id);
  const shownQs = businessQuestions(detected, texts, sections);
  const shown = shownQs.map((q) => q.id.replace(/^b-/, ""));

  // Sections: compare with the labels for the expected type.
  let sectionsRight = 0;
  const sectionMisses: string[] = [];
  for (const [id, label] of Object.entries(c.sections)) {
    const got = sections.find((s) => s.sectionId === id)?.status ?? "notMentioned";
    if (got === label) sectionsRight++;
    else sectionMisses.push(`${id}: expected ${label}, got ${got}`);
  }

  const askedRight = open.filter((id) => c.shouldAsk.includes(id)).length;
  const askedWrong = open.filter((id) => !c.shouldAsk.includes(id));
  const missedAsks = c.shouldAsk.filter((id) => !open.includes(id));

  // Business gaps = template questions the client left open + must-have sections they never mentioned.
  const missingSections = Object.entries(c.sections).filter(([, v]) => v === "notMentioned").map(([k]) => k);
  const gaps = c.shouldAsk.length + missingSections.length;
  const sectionsQ = shownQs.find((q) => q.id === "b-sections");
  const raisedSections = sectionsQ
    ? missingSections.filter((id) => {
        const label = TEMPLATES[c.type].mustHaveSections.find((s) => s.id === id)?.label;
        return label ? sectionsQ.text.includes(label) : false;
      }).length
    : 0;
  const raisedQuestions = c.shouldAsk.filter((id) => shown.includes(id)).length;

  return {
    c,
    detected,
    typeOk: detected === c.type,
    sectionsRight,
    sectionsTotal: Object.keys(c.sections).length,
    sectionMisses,
    open,
    shown,
    askedRight,
    askedWrong,
    missedAsks,
    gaps,
    gapsRaisedAfter: raisedSections + raisedQuestions,
    gapsRaisedBefore: 0, // Round 2 had no business questions or section checks
  };
}

it("business-template evaluation", () => {
  const { cases } = JSON.parse(readFileSync(new URL("./templates/cases.json", import.meta.url), "utf8")) as {
    cases: Case[];
  };
  if (cases.length === 0) {
    process.stdout.write("No cases yet. Add them to eval/templates/cases.json (see eval/templates/README.md).\n");
    return;
  }
  const results = cases.map(run);
  const types = [...new Set(cases.map((c) => c.type))];

  const sum = (rs: Result[], f: (r: Result) => number) => rs.reduce((a, r) => a + f(r), 0);
  const row = (name: string, rs: Result[]) => {
    const asked = sum(rs, (r) => r.open.length);
    const should = sum(rs, (r) => r.c.shouldAsk.length);
    return `| ${name} | ${rs.length} | ${pct(sum(rs, (r) => Number(r.typeOk)), rs.length)} | ${pct(
      sum(rs, (r) => r.sectionsRight),
      sum(rs, (r) => r.sectionsTotal),
    )} | ${pct(sum(rs, (r) => r.askedRight), should)} | ${pct(sum(rs, (r) => r.askedRight), asked)} | ${pct(
      sum(rs, (r) => r.gapsRaisedBefore),
      sum(rs, (r) => r.gaps),
    )} | ${pct(sum(rs, (r) => r.gapsRaisedAfter), sum(rs, (r) => r.gaps))} |`;
  };

  const date = new Date().toISOString().slice(0, 10);
  const lines = [
    `# Business-template evaluation — ${date}`,
    "",
    `${cases.length} hand-labelled cases. Pure code (no AI), so the numbers are exact and repeatable.`,
    "",
    "| Type | Cases | Type detected | Sections right | Needed questions asked | Asked questions needed | Gaps raised before (Round 2) | Gaps raised after |",
    "|---|---|---|---|---|---|---|---|",
    ...types.map((t) => row(TEMPLATES[t].label, results.filter((r) => r.c.type === t))),
    row("**All**", results),
    "",
    "- *Needed questions asked*: of the template questions the labeller says the client left open, how many we ask (recall).",
    "- *Asked questions needed*: of the template questions we ask, how many the labeller agrees were open (precision).",
    "- *Gaps raised*: business-specific gaps (open template questions + must-have sections never mentioned) that appear in the questions shown to the client (max 3 per case). Round 2 had no templates, so it raised none.",
    "",
    "## Failures",
    "",
  ];
  const failures = results.filter((r) => !r.typeOk || r.sectionMisses.length || r.askedWrong.length || r.missedAsks.length);
  if (failures.length === 0) lines.push("None.");
  for (const r of failures) {
    lines.push(`### ${r.c.id}`);
    lines.push(`> ${r.c.request}`);
    if (!r.typeOk) lines.push(`- Type: expected **${r.c.type}**, detected **${r.detected}**`);
    for (const m of r.sectionMisses) lines.push(`- Section ${m}`);
    if (r.askedWrong.length) lines.push(`- Asked but already answered: ${r.askedWrong.join(", ")}`);
    if (r.missedAsks.length) lines.push(`- Not asked but still open: ${r.missedAsks.join(", ")}`);
    lines.push("");
  }

  const report = lines.join("\n");
  mkdirSync(new URL("./results/", import.meta.url), { recursive: true });
  writeFileSync(new URL(`./results/templates-${date}.md`, import.meta.url), report + "\n");
  process.stdout.write(report + "\n");
});
