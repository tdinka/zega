import { ImageResponse } from "next/og";

// The picture shown when someone shares a learnzega.com link (Facebook, Telegram, WhatsApp).
// English only: the image font has no Ethiopic letters.
export const alt = "Zega: 2025 U.S. citizenship test prep with Amharic help";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#FAF6EE", padding: 72, color: "#13213A" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="96" height="96" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="14" fill="#1D3A6B" />
            <path d="M32 13l5.3 10.8 11.9 1.7-8.6 8.4 2 11.8L32 40.1l-10.6 5.6 2-11.8-8.6-8.4 11.9-1.7z" fill="#F2A71B" />
          </svg>
          <div style={{ fontSize: 64, fontWeight: 700, color: "#1D3A6B" }}>Zega</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: "#A8720F", fontWeight: 700, letterSpacing: 2 }}>2025 U.S. CIVICS TEST · 128 QUESTIONS</div>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, marginTop: 16 }}>Prepare for your citizenship test, with Amharic help</div>
        </div>
        <div style={{ fontSize: 30, color: "#46536A" }}>Flashcards · Practice tests with the real rules · Spoken mock interview</div>
      </div>
    ),
    size,
  );
}
