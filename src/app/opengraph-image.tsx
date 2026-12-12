// The picture shown when the link is shared on WhatsApp, LinkedIn or X.
import { ImageResponse } from "next/og";

export const alt = "Unvague: turn a vague client message into a clear brief, without guessing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#ffffff",
          color: "#0b0b0c",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", fontSize: 92, fontWeight: 800, letterSpacing: -3 }}>
          <span style={{ color: "#9ca3af" }}>vague</span>
          <span style={{ fontSize: 30, color: "#6b7280", margin: "0 24px", letterSpacing: 4 }}>TO</span>
          <span style={{ background: "#ffe14d", padding: "0 16px" }}>unvague</span>
        </div>
        <div style={{ marginTop: 40, fontSize: 40, lineHeight: 1.3, maxWidth: 950 }}>
          Paste a client&apos;s message or WhatsApp chat. See what is confirmed, unclear or missing, with their exact words,
          and what to ask next.
        </div>
        <div style={{ marginTop: 40, fontSize: 26, color: "#4b5563" }}>No guessing · Checked by code · Nothing stored</div>
      </div>
    ),
    size,
  );
}
