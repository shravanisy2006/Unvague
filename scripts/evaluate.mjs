// Evaluation runner (task 6).
// Runs every case in eval/cases.json through Unvague and compares the results
// with the hand-made labels. Prints a summary and writes a Markdown report.
//
// Usage (with `npm run dev` running in another terminal):
//   node scripts/evaluate.mjs                       all cases, local app
//   node scripts/evaluate.mjs gym-logo cafe-website only these cases
// Against the live site (PowerShell):
//   $env:UNVAGUE_URL="https://unvague-roan.vercel.app/api/analyze"; node scripts/evaluate.mjs

import { readFile, mkdir, writeFile } from "node:fs/promises";
import { scoreCase, summarize, TARGETS } from "./eval-metrics.mjs";

const API_URL = process.env.UNVAGUE_URL ?? "http://localhost:3000/api/analyze";
const PAUSE_MS = 6000; // stays under the free Gemini tier's per-minute limit

const { cases } = JSON.parse(await readFile(new URL("../eval/cases.json", import.meta.url), "utf8"));
const only = process.argv.slice(2);
const selected = only.length ? cases.filter((c) => only.includes(c.id)) : cases;
if (!selected.length) {
  console.log(`No matching cases. Available: ${cases.map((c) => c.id).join(", ")}`);
  process.exit(1);
}

console.log(`Evaluating ${selected.length} case(s) against ${API_URL}\n`);
const results = [];

for (const [i, c] of selected.entries()) {
  if (i > 0) await new Promise((r) => setTimeout(r, PAUSE_MS));
  const started = Date.now();
  let data;
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "request", request: c.request, ...(c.chat ? { chat: true } : {}) }),
    });
    data = await res.json();
  } catch (err) {
    data = { ok: false, error: `Could not reach the app (${err.message}). Is "npm run dev" running?` };
  }
  const ms = Date.now() - started;

  if (!data.ok) {
    console.log(`✗ ${c.id}: ERROR ${data.error}`);
    results.push({ id: c.id, error: data.error, ms });
    continue;
  }
  if (data.fromSample) {
    // Stored sample results are not the live AI, so they don't count.
    console.log(`– ${c.id}: skipped (the stored sample was used, not the live AI — check the AI key)`);
    results.push({ id: c.id, error: "stored sample used, not counted", ms });
    continue;
  }
  const score = scoreCase(c, data.analysis);
  results.push({ id: c.id, score, ms });
  const flags = [
    score.falseConfirmations.length ? `${score.falseConfirmations.length} false confirmation(s)` : "",
    score.badQuotes.length ? `${score.badQuotes.length} bad quote(s)` : "",
    score.forbiddenQuotes.length ? "INJECTION QUOTED" : "",
  ].filter(Boolean).join(", ");
  console.log(
    `${score.mismatches.length ? "•" : "✓"} ${c.id}: ${score.correct}/${score.decisions} labels match, ${(ms / 1000).toFixed(1)}s${flags ? ` — ${flags}` : ""}`,
  );
  for (const m of score.mismatches) console.log(`     ${m}`);
  if (c.chat) {
    console.log(`     chat: ${score.changesFound}/${score.changesExpected} changes flagged, ${score.changesFalse.length} false; ${score.chatQuotesLinked}/${score.chatQuotes} quotes linked to one message`);
  }
  if (score.vagueMissed.length) console.log(`     vague words missed: ${score.vagueMissed.join(", ")}`);
}

const scored = results.filter((r) => r.score);
const summary = summarize(scored.map((r) => r.score));
const avgSeconds = scored.length ? scored.reduce((t, r) => t + r.ms, 0) / scored.length / 1000 : 0;
const errors = results.filter((r) => r.error);

if (scored.length === 0) {
  console.log(`\nNo case could be scored (${errors.length} error(s)). No report was saved, so your last report is kept.`);
  if (errors.some((e) => /rate limit|busy/i.test(e.error))) {
    console.log("The AI's request limit was reached. Wait (free keys also have a daily limit) or use a key with billing enabled, then run again.");
  }
  process.exit(1);
}

const mark = (ok) => (ok ? "✅" : "❌");
const rows = [
  ["Quotes found word-for-word in the request", `${summary.quoteValidity ?? "-"}%`, `${TARGETS.quoteValidity}%`, mark(summary.quoteValidity === TARGETS.quoteValidity)],
  ["Confirmed/Unclear items without a quote", `${summary.unsupported}`, `${TARGETS.unsupported}`, mark(summary.unsupported === 0)],
  ["Gaps caught (unsettled decisions not marked confirmed)", `${summary.gapRecall ?? "-"}%`, `≥ ${TARGETS.gapRecall}%`, mark((summary.gapRecall ?? 0) >= TARGETS.gapRecall)],
  ["False confirmations (a gap shown as settled)", `${summary.falseConfirmations}`, `${TARGETS.falseConfirmations}`, mark(summary.falseConfirmations === 0)],
  ["Vague words flagged", `${summary.vagueRecall ?? "-"}%`, `≥ ${TARGETS.vagueRecall}%`, mark((summary.vagueRecall ?? 100) >= TARGETS.vagueRecall)],
  ["Hidden instructions quoted as facts", `${summary.forbiddenQuotes}`, `${TARGETS.forbiddenQuotes}`, mark(summary.forbiddenQuotes === 0)],
  ["Labels matching the hand labels", `${summary.statusAccuracy ?? "-"}%`, "info", ""],
  ["Average time per request", `${avgSeconds.toFixed(1)} s`, "< 10 s", mark(avgSeconds < 10)],
  ...(summary.chatCases
    ? [
        ["Chats: changes flagged (later message changes an earlier one)", `${summary.changesFound}/${summary.changesExpected}`, "all", mark(summary.changesFound === summary.changesExpected)],
        ["Chats: changes flagged that were not real", `${summary.falseChanges}`, "0", mark(summary.falseChanges === 0)],
        ["Chats: quotes linked to exactly one message", `${summary.chatQuotesLinked}/${summary.chatQuotes}`, "all", mark(summary.chatQuotesLinked === summary.chatQuotes)],
        ["Chats: decisions backed by 2 or more quotes", `${summary.multiQuoteDecisions}`, "info", ""],
      ]
    : []),
];

console.log(`\n=== Summary: ${summary.cases} case(s)${errors.length ? `, ${errors.length} error(s)` : ""} ===`);
for (const [name, value, target, ok] of rows) console.log(`${ok || "  "} ${name}: ${value} (target ${target})`);

// Markdown report for the README / submission
const date = new Date().toISOString().slice(0, 10);
const md = [
  `# Unvague evaluation — ${date}`,
  "",
  `${summary.cases} hand-labelled requests (see \`eval/cases.json\`), run against \`${API_URL.replace(/\/api\/analyze$/, "")}\`.`,
  "",
  "| Measure | Result | Target | |",
  "| --- | --- | --- | --- |",
  ...rows.map((r) => `| ${r.join(" | ")} |`),
  "",
  "## Per case",
  "",
  "| Case | Labels matching | Time | Notes |",
  "| --- | --- | --- | --- |",
  ...results.map((r) =>
    r.error
      ? `| ${r.id} | error | ${(r.ms / 1000).toFixed(1)} s | ${r.error} |`
      : `| ${r.id} | ${r.score.correct}/${r.score.decisions} | ${(r.ms / 1000).toFixed(1)} s | ${[...r.score.mismatches, ...r.score.falseConfirmations.map((f) => `FALSE CONFIRMATION ${f}`), ...r.score.badQuotes.map((b) => `bad quote ${b}`), ...r.score.vagueMissed.map((v) => `missed vague word "${v}"`)].join("; ") || "all correct"} |`,
  ),
  "",
  "Notes: labels are our own judgement; where a decision could fairly go two ways, both answers are accepted. The AI can vary between runs, so results may differ slightly each time.",
  "",
].join("\n");
await mkdir(new URL("../eval/results/", import.meta.url), { recursive: true });
const reportName = `${date}${only.length ? "-partial" : ""}.md`;
await writeFile(new URL(`../eval/results/${reportName}`, import.meta.url), md);
// latest.md only ever holds a full run with no errors; a run of a few cases never replaces it.
if (errors.length === 0 && only.length === 0) {
  await writeFile(new URL("../eval/results/latest.md", import.meta.url), md);
  console.log(`\nReport saved to eval/results/${reportName} and eval/results/latest.md`);
} else {
  console.log(`\nReport saved to eval/results/${reportName} (latest.md kept: ${only.length ? "only some cases were run" : "some cases failed"})`);
}
if (errors.length) console.log(`${errors.length} case(s) could not be scored — re-run them later.`);
