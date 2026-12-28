import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { allEntries, creditFor, entrySlug, fieldColor, findEntry, headlineOf, plainText } from "@/lib/log";
import { formatDay, toDay } from "@/lib/metrics";

export const alt = "An entry on Today in AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Drawn at build, since the pictures in `public/` aren't on disk in a deployed function. */
export function generateStaticParams() {
  return allEntries().map((e) => ({ slug: entrySlug(e) }));
}

const dataUri = (path: string, type: string) =>
  `data:image/${type};base64,${readFileSync(join(/* turbopackIgnore: true */ process.cwd(), "public", path)).toString("base64")}`;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const e = findEntry((await params).slug);
  if (!e) return new Response(null, { status: 404 });
  const headline = plainText(headlineOf(e));
  const day = formatDay(toDay(e.date), { month: "long", day: "numeric", year: "numeric" });

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#fcfcfa", color: "#161614" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28 }}>
          <img src={dataUri("logo.png", "png")} alt="" width={40} height={40} />
          <span style={{ fontWeight: 600 }}>Today in AI</span>
        </div>
        <div style={{ fontSize: headline.length > 70 ? 54 : 62, fontWeight: 600, lineHeight: 1.15, letterSpacing: "-0.025em" }}>
          {headline}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 25, color: "#6f6e69" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {e.field && (
              <span style={{ color: fieldColor(e.field) }}>{e.field[0].toUpperCase() + e.field.slice(1)}</span>
            )}
            <span>{day}</span>
            {e.status === "claimed" && <span style={{ color: "#8a4300" }}>Unconfirmed</span>}
          </div>
          <span>{creditFor(e)}</span>
        </div>
      </div>
      {e.image && (
        <img src={dataUri(e.image, "jpeg")} alt="" width={430} height={630} style={{ objectFit: "cover" }} />
      )}
    </div>,
    size,
  );
}
