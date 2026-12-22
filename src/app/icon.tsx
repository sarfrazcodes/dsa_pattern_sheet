import { ImageResponse } from "next/og";

export const size = { width: 48, height: 48 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: "10px",
          fontSize: 20,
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
