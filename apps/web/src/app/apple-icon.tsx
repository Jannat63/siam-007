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
          background: "#11363A",
          color: "#EEF1EC",
          fontSize: 118,
          fontWeight: 700,
          position: "relative",
        }}
      >
        S
        <div style={{ position: "absolute", left: 34, right: 34, bottom: 38, height: 20, background: "#F6E05E", opacity: 0.95 }} />
      </div>
    ),
    size,
  );
}
