import { ImageResponse } from "next/og";

export const alt = "Siam Samin: SEO, AEO and GEO consultant";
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
          justifyContent: "space-between",
          background: "#11363A",
          color: "#EEF1EC",
          padding: "72px 80px",
        }}
      >
        <div style={{ fontSize: 36, fontWeight: 700 }}>Siam Samin</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
            When customers ask Google or ChatGPT, be the answer.
          </div>
          <div style={{ marginTop: 28, width: 220, height: 14, background: "#F6E05E" }} />
        </div>
        <div style={{ fontSize: 30, color: "#C3CDC6" }}>SEO, AEO and GEO consultant in Bangladesh</div>
      </div>
    ),
    size,
  );
}
