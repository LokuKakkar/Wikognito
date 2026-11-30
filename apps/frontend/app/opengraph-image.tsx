import { ImageResponse } from "next/og";

export const alt = "Wikognito: the daily redacted Wikipedia word game";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Static brand card. Intentionally uses no puzzle data. */
export default function OpengraphImage() {
  const bar = (w: number) => (
    <div style={{ width: w, height: 28, background: "#1d1a15", borderRadius: 3 }} />
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#cfc5b1",
          color: "#1d1a15",
          fontFamily: "monospace",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 8, textTransform: "uppercase", color: "#8d8371" }}>
          Case file · daily
        </div>
        <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: 6, marginTop: 16 }}>WIKOGNITO</div>
        <div style={{ fontSize: 36, marginTop: 8 }}>Guess words. Uncover the Wikipedia article.</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 48 }}>
          <div style={{ display: "flex", gap: 14 }}>{bar(220)}{bar(140)}{bar(300)}{bar(180)}</div>
          <div style={{ display: "flex", gap: 14 }}>{bar(160)}{bar(260)}{bar(120)}{bar(240)}</div>
        </div>
      </div>
    ),
    size,
  );
}
