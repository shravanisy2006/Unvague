// The Kickoff & Handoff Summary PDF layout (module 19).
// Built with @react-pdf/renderer, entirely in the browser.
// Open decisions are listed FIRST so nobody mistakes a draft for an agreed brief.

import { Document, Font, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { DECISION_BY_KEY, PHASE_LABEL } from "@/lib/decisions";
import type { ConfirmedBy, Phase, Quote, Workspace } from "@/lib/types";
import { formatSentAt, isChangedLater, provenanceLabel } from "@/engine/chat";
import { TEMPLATES } from "@/data/templates";

let fontsRegisteredFor: string | null = null;

/** Registers Noto Sans (supports ₹, accents and curly quotes). fontBase is a URL or folder path. */
export function registerFonts(fontBase: string) {
  if (fontsRegisteredFor === fontBase) return;
  Font.register({
    family: "NotoSans",
    fonts: [
      { src: `${fontBase}/NotoSans-Regular.ttf` },
      { src: `${fontBase}/NotoSans-Bold.ttf`, fontWeight: "bold" },
      { src: `${fontBase}/NotoSans-Italic.ttf`, fontStyle: "italic" },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]); // don't split words
  fontsRegisteredFor = fontBase;
}

const NAVY = "#0b0b0c";
const ORANGE = "#ffe14d"; // brand marker, used for heading rules only
const GREY = "#5b6476";

const s = StyleSheet.create({
  page: { fontFamily: "NotoSans", fontSize: 10, color: "#1c2230", padding: 40, paddingBottom: 56 },
  title: { fontSize: 18, fontWeight: "bold", color: NAVY },
  subtitle: { fontSize: 10, color: GREY, marginTop: 2 },
  banner: { marginTop: 12, padding: 8, borderRadius: 4 },
  bannerText: { fontSize: 11, fontWeight: "bold" },
  meta: { fontSize: 8.5, color: GREY, marginTop: 4 },
  h2: { fontSize: 12.5, fontWeight: "bold", color: NAVY, marginTop: 16, marginBottom: 6, paddingBottom: 3, borderBottomWidth: 2.5, borderBottomColor: ORANGE },
  prov: { fontFamily: "NotoSans", fontSize: 7.5, color: GREY, letterSpacing: 0.3 },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#dde1e8", paddingVertical: 4 },
  cellLabel: { width: "28%", fontWeight: "bold", paddingRight: 6 },
  cellValue: { width: "50%", paddingRight: 6 },
  cellBasis: { width: "22%", color: GREY, fontSize: 8.5 },
  tbc: { color: "#b23a12", fontWeight: "bold" },
  quote: { fontStyle: "italic", color: GREY, fontSize: 8.5 },
  item: { flexDirection: "row", marginBottom: 3 },
  box: { width: 9, height: 9, borderWidth: 1, borderColor: NAVY, borderRadius: 1.5, marginTop: 2.5, marginRight: 7 },
  phase: { fontWeight: "bold", marginTop: 6, marginBottom: 3, color: NAVY },
  audit: { padding: 8, backgroundColor: "#f2f4f8", borderRadius: 3, fontStyle: "italic", marginBottom: 6 },
  footer: { position: "absolute", bottom: 24, left: 40, right: 40, fontSize: 8, color: GREY, flexDirection: "row", justifyContent: "space-between" },
});

const BASIS_LABEL: Record<ConfirmedBy, string> = {
  request: "From the request",
  reply: "From the client's reply",
  user: "Confirmed by you",
};

export interface KickoffProps {
  ws: Workspace;
  generatedAt: Date;
}

export function KickoffDocument({ ws, generatedAt }: KickoffProps) {
  const messages = ws.chat?.messages ?? null;
  const prov = (q: Quote) => provenanceLabel(q, messages);
  const typeLabel = TEMPLATES[ws.business.type].label;
  const open = ws.decisions.filter((d) => d.status !== "confirmed" && d.applies);
  const notApplicable = ws.decisions.filter((d) => !d.applies).map((d) => DECISION_BY_KEY[d.key].label);
  const confirmed = ws.brief.filter((f) => f.value !== null);
  const isDraft = open.length > 0;
  const date = generatedAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const phases: Phase[] = ["before", "during", "handoff"];

  return (
    <Document title="Kickoff and Handoff Summary" author="Unvague" creator="Unvague">
      <Page size="A4" style={s.page} wrap>
        <Text style={s.title}>Kickoff &amp; Handoff Summary</Text>
        <Text style={s.subtitle}>Prepared with Unvague from the client&apos;s own words</Text>

        <View style={[s.banner, { backgroundColor: isDraft ? "#fde1dc" : "#dff3e6" }]}>
          <Text style={[s.bannerText, { color: isDraft ? "#a3261a" : "#176b36" }]}>
            {isDraft
              ? `DRAFT — ${open.length} open decision${open.length === 1 ? "" : "s"}`
              : `Ready for kickoff — all ${ws.readiness.total} decisions confirmed`}
          </Text>
          <Text style={{ marginTop: 2 }}>
            Brief Readiness: {ws.readiness.confirmed} / {ws.readiness.total} decisions confirmed ·{" "}
            {ws.readiness.weighted} / 100
          </Text>
        </View>
        <Text style={s.meta}>
          Generated on {date}. Not a contract. Items marked &quot;To be confirmed&quot; have not been agreed.
        </Text>
        <Text style={s.meta}>
          Business type: {typeLabel}
          {ws.business.source === "user" ? " (chosen by you)" : ws.business.matchedWords.length ? ` (from "${ws.business.matchedWords.slice(0, 3).join('", "')}")` : ""}
          {ws.chat ? ` · From a WhatsApp chat: ${ws.chat.messages.length} message(s) from ${ws.chat.clientName}` : ""}
        </Text>

        {isDraft && (
          <View>
            <Text style={s.h2}>Open decisions (To be confirmed)</Text>
            {open.map((d) => {
              const q = ws.questions.find((x) => x.decision === d.key);
              return (
                <View key={d.key} style={s.row} wrap={false}>
                  <Text style={s.cellLabel}>{DECISION_BY_KEY[d.key].label}</Text>
                  <View style={{ width: "72%" }}>
                    <Text style={s.tbc}>
                      {isChangedLater(d)
                        ? "Changed — the client said two different things"
                        : d.status === "conflict"
                          ? "Conflict — needs a decision"
                          : d.status === "unclear"
                            ? "Unclear"
                            : "Missing"}
                    </Text>
                    {d.conflictQuote ? (
                      <Text style={s.quote}>
                        Earlier: &quot;{d.conflictQuote.text}&quot; <Text style={s.prov}>[{prov(d.conflictQuote)}]</Text>
                      </Text>
                    ) : null}
                    {d.quote ? (
                      <Text style={s.quote}>
                        {d.conflictQuote ? "Later" : "Client wrote"}: &quot;{d.quote.text}&quot; <Text style={s.prov}>[{prov(d.quote)}]</Text>
                      </Text>
                    ) : null}
                    {q ? <Text>Question: {q.text}</Text> : null}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {ws.businessQuestions.length > 0 && (
          <View>
            <Text style={s.h2}>Questions for a {typeLabel.toLowerCase()} website</Text>
            {ws.businessQuestions.map((q, i) => (
              <Text key={q.id} style={{ marginBottom: 3 }}>
                {i + 1}. {q.text}
              </Text>
            ))}
          </View>
        )}

        {ws.sections.length > 0 && (
          <View>
            <Text style={s.h2}>Must-have sections ({typeLabel})</Text>
            {ws.sections.map((sec) => (
              <View key={sec.sectionId} style={s.row} wrap={false}>
                <Text style={s.cellLabel}>{sec.label}</Text>
                <View style={{ width: "72%" }}>
                  {sec.status === "mentioned" ? (
                    <Text>
                      Mentioned: <Text style={s.quote}>&quot;{sec.quote?.text}&quot;</Text>{" "}
                      {sec.quote ? <Text style={s.prov}>[{prov(sec.quote)}]</Text> : null}
                    </Text>
                  ) : sec.status === "included" ? (
                    <Text>Included (decided by you)</Text>
                  ) : sec.status === "skipped" ? (
                    <Text style={{ color: GREY }}>Not needed (decided by you)</Text>
                  ) : (
                    <Text style={s.tbc}>Not mentioned — To be confirmed</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        <Text style={s.h2}>Confirmed scope</Text>
        {confirmed.length === 0 ? (
          <Text style={s.tbc}>Nothing is confirmed yet.</Text>
        ) : (
          confirmed.map((f) => (
            <View key={f.key} style={s.row} wrap={false}>
              <Text style={s.cellLabel}>{f.label}</Text>
              <Text style={s.cellValue}>{f.value}</Text>
              <View style={{ width: "22%" }}>
                <Text style={{ color: GREY, fontSize: 8.5 }}>{f.basis ? BASIS_LABEL[f.basis] : ""}</Text>
                {(() => {
                  const q = ws.decisions.find((d) => d.key === f.key)?.quote;
                  return q && f.basis !== "user" ? <Text style={s.prov}>{prov(q)}</Text> : null;
                })()}
              </View>
            </View>
          ))
        )}

        {notApplicable.length > 0 && (
          <Text style={[s.meta, { marginTop: 6 }]}>Not applicable to this job: {notApplicable.join(", ")}</Text>
        )}

        {ws.analysis.scopeChanges.length > 0 && (
          <View>
            <Text style={s.h2}>Added in the client&apos;s reply (scope changes)</Text>
            {ws.analysis.scopeChanges.map((c, i) => (
              <View key={i} style={s.row} wrap={false}>
                <Text style={{ width: "50%" }}>&quot;{c.quote.text}&quot;</Text>
                <Text style={[s.quote, { width: "50%" }]}>{c.note}</Text>
              </View>
            ))}
          </View>
        )}

        {ws.changeLog.length > 0 && (
          <View>
            <Text style={s.h2}>Client replies</Text>
            {ws.changeLog.map((r) => (
              <View key={r.round} wrap={false} style={{ marginBottom: 6 }}>
                <Text style={{ fontWeight: "bold" }}>
                  Reply {r.round}: {r.scoreBefore.confirmed} / {r.scoreBefore.total} » {r.scoreAfter.confirmed} / {r.scoreAfter.total} decisions confirmed
                </Text>
                {r.changes.map((c, i) => (
                  <Text key={i}>
                    {c.label}: {c.from} » {c.to} <Text style={s.quote}>(&quot;{c.quote.text}&quot;)</Text>
                  </Text>
                ))}
              </View>
            ))}
          </View>
        )}

        <Text style={s.h2} minPresenceAhead={80}>Deliverables checklist</Text>
        {phases.map((p) => (
          <View key={p} wrap={false}>
            <Text style={s.phase}>{PHASE_LABEL[p]}</Text>
            {ws.checklist
              .filter((c) => c.phase === p)
              .map((c) => (
                <View key={c.id} style={s.item}>
                  <View style={[s.box, c.done ? { backgroundColor: NAVY } : {}]} />
                  <Text style={{ flex: 1, color: c.blocked ? GREY : "#1c2230" }}>{c.text}</Text>
                </View>
              ))}
          </View>
        ))}

        <Text style={s.h2}>Audit trail: the client&apos;s own words</Text>
        {ws.analysis.guardrailLog.length > 0 && (
          <Text style={[s.meta, { marginBottom: 4 }]}>
            Checked by code: {ws.analysis.guardrailLog.length} AI suggestion(s) were blocked or lowered because the
            client&apos;s words did not support them.
          </Text>
        )}
        {ws.chat ? (
          <View>
            <Text style={{ fontWeight: "bold", marginBottom: 3 }}>
              Client&apos;s messages ({ws.chat.clientName}, from a WhatsApp chat)
            </Text>
            {ws.chat.messages.map((m) => (
              <View key={m.id} style={[s.audit, { marginBottom: 4 }]} wrap={false}>
                <Text style={[s.prov, { fontStyle: "normal" }]}>msg {m.index + 1} · {formatSentAt(m)}</Text>
                <Text>{m.text}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View>
            <Text style={{ fontWeight: "bold", marginBottom: 3 }}>Original request</Text>
            <Text style={s.audit}>{ws.analysis.request}</Text>
          </View>
        )}
        {ws.analysis.reply ? (
          <View>
            <Text style={{ fontWeight: "bold", marginBottom: 3 }}>Client&apos;s reply</Text>
            <Text style={s.audit}>{ws.analysis.reply}</Text>
          </View>
        ) : null}

        <View style={s.footer} fixed>
          <Text>Unvague · Kickoff &amp; Handoff Summary · {isDraft ? "Draft" : "Ready"}</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}
