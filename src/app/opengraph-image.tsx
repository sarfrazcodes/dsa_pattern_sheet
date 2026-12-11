import { ImageResponse } from "next/og";

export const alt = "GrabDSA — Understand the pattern. Master the problem.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "#F4F5F0",
          color: "#24352C",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#315C4A",
              color: "#F4F5F0",
              borderRadius: "12px",
              fontSize: 24,
              fontWeight: 700,
              fontFamily: "monospace",
            }}
          >
            GD
          </div>
          <div style={{ fontSize: 32, fontWeight: 700 }}>GrabDSA</div>
          <div
            style={{
              marginLeft: "8px",
              padding: "6px 14px",
              background: "#E7ECE5",
              borderRadius: "8px",
              fontSize: 18,
              color: "#315C4A",
            }}
          >
            DSA by patterns — Free, pattern-first practice
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>
            Understand the pattern. Master the problem.
          </div>
          <div style={{ fontSize: 26, color: "#4D6155", lineHeight: 1.4 }}>
            Structured Data Structures, reusable algorithmic patterns, C++17 templates, interactive
            visualizers, and curated LeetCode & Codeforces practice.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "32px",
            borderTop: "2px solid #D9E0D7",
            paddingTop: "24px",
            fontSize: 20,
            color: "#315C4A",
            fontWeight: 600,
          }}
        >
          <span>25 Core Topics</span>
          <span>48+ Reusable Patterns</span>
          <span>Step-by-Step Visualizers</span>
          <span>Pattern Recognition Training</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
