import { ImageResponse } from "next/og";
import { Logo } from "@/components/Logo";

export const alt = "Today in AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f2f2f2",
      }}
    >
      <Logo width={560} />
    </div>,
    size,
  );
}
