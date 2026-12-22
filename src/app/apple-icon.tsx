import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#315C4A",
          color: "#F4F5F0",
          borderRadius: "36px",
          fontSize: 74,
          fontWeight: 700,
          fontFamily: "monospace",
        }}
      >
        GD
      </div>
    ),
    { ...size }
  );
}
