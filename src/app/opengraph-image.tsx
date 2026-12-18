import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Today in AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const logoDataUri = `data:image/png;base64,${readFileSync(join(process.cwd(), "public/logo.png")).toString("base64")}`;

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
        background: "#fcfcfa",
        color: "#161614",
        fontFamily: "sans-serif",
      }}
    >
      <img src={logoDataUri} alt="" width={132} height={132} />
      <span style={{ fontSize: 82, fontWeight: 600, letterSpacing: "-0.03em" }}>Today in AI</span>
    </div>,
    size,
  );
}
