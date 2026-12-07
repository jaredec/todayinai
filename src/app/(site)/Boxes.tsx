import Link from "next/link";
import type { ReactNode } from "react";
import { Gauge } from "@/components/Gauge";
import { loadDataset, loadSeries } from "@/lib/data";
import { formatDay, toDay } from "@/lib/metrics";
import { loadTakeoff, readIndex, type Takeoff } from "@/lib/takeoff";
import { Model } from "./Model";
import { SCIENCES } from "./sciences";
import s from "./today.module.css";

export const day = (d: string) => formatDay(toDay(d), { month: "short", day: "numeric" });
export const latest = <T extends { date: string }>(xs: T[], n = 5) =>
  [...xs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);

/** A page's sidebar: boxes about what the page shows. */
export function Side({ children }: { children: ReactNode }) {
  return <aside className={s.boxes}>{children}</aside>;
}

/**
 * One box in a sidebar, its rows in `children`; `meters` lays them out as label, bar and figure, and `wide` keeps it
 * off phones, for a box that only repeats a page the menu reaches.
 */
export function Box({
  title,
  href,
  meters,
  wide,
  children,
}: {
  title: string;
  href?: string;
  meters?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section data-wide={wide || undefined}>
      <h2>{href ? <Link href={href}>{title}</Link> : title}</h2>
      <ol className={meters ? s.progress : undefined}>{children}</ol>
    </section>
  );
}

/** A row of a `meters` box: a label, a bar filled to `value` of `max`, and the figure shown. */
export function Meter({
  label,
  href,
  value,
  max,
  figure,
  color,
}: {
  label: ReactNode;
  href?: string;
  value: number;
  max: number;
  figure: ReactNode;
  color?: string;
}) {
  return (
    <li>
      {href ? (
        <Link className={s.name} href={href}>
          {label}
        </Link>
      ) : (
        <span className={s.name}>{label}</span>
      )}
      <span className={s.meter} aria-hidden="true">
        <span style={{ width: `${(value / max) * 100}%`, background: color }} />
      </span>
      <span className={s.when}>{figure}</span>
    </li>
  );
}

const HALVES = [
  { name: "Slowing", from: 0, to: 50, color: "#222" },
  { name: "Speeding up", from: 50, to: 100, color: "#222" },
];

/** Our 0–100 reading of how fast AI is improving against its old pace, 50 being that pace. */
export function SingularityIndex() {
  const takeoff = loadTakeoff();
  const { score } = readIndex(takeoff, {
    breakthroughs: loadSeries("breakthroughs"),
    releases: loadSeries("releases"),
  });
  return (
    <section className={s.index} aria-label="Singularity Index">
      <Gauge
        fraction={score / 100}
        value={Math.round(score).toString()}
        zone={HALVES[score < 50 ? 0 : 1].name}
        zones={HALVES}
      />
      <Sentiment {...takeoff.sentiment} />
    </section>
  );
}

/** How Americans feel about AI: the share more excited than concerned against the share more concerned, both between. */
function Sentiment({ source, url, date, excited, both, concerned }: Takeoff["sentiment"]) {
  return (
    <a
      className={s.mood}
      href={url}
      target="_blank"
      rel="noreferrer"
      title={`${source} survey of US adults, published ${formatDay(toDay(date), { month: "short", year: "numeric" })}: ${excited}% more excited than concerned, ${both}% both equally, ${concerned}% more concerned than excited`}
    >
      <span className={s.moodTitle}>Public sentiment on AI</span>
      <span className={s.moodLabels}>
        <span>
          <b>Positive</b> {excited}%
        </span>
        <span>
          <b>Negative</b> {concerned}%
        </span>
      </span>
      <span className={s.split} aria-hidden="true">
        <span style={{ flex: excited }} data-tone="up" />
        <span style={{ flex: both }} />
        <span style={{ flex: concerned }} data-tone="down" />
      </span>
    </a>
  );
}

export function LatestBreakthroughs() {
  return (
    <Box title="Breakthroughs" href="/breakthroughs" wide>
      {latest(loadDataset().tracks.breakthroughs).map((b) => (
        <li key={b.title}>
          <Link className={s.name} href="/breakthroughs">
            {b.title}
          </Link>
          <span className={s.when}>{day(b.date)}</span>
        </li>
      ))}
    </Box>
  );
}

export function Releases() {
  return (
    <Box title="Releases">
      {latest(loadDataset().tracks.releases).map((r) => (
        <li key={r.title}>
          {r.url ? (
            <a className={s.release} href={r.url} target="_blank" rel="noreferrer">
              <Model lab={r.org} model={r.title} />
            </a>
          ) : (
            <Model lab={r.org} model={r.title} />
          )}
          <span className={s.when}>{day(r.date)}</span>
        </li>
      ))}
    </Box>
  );
}

/** Solved or disproved out of the ranked problems in each science. */
export function Progress({ title, href }: { title: string; href?: string }) {
  const { problems } = loadDataset();
  return (
    <Box title={title} href={href} meters wide>
      {SCIENCES.map((f) => {
        const all = problems.filter((p) => p.field === f.id);
        const solved = all.filter((p) => p.status).length;
        return (
          <Meter
            key={f.id}
            label={f.label}
            href={`/problems#${f.id}`}
            value={solved}
            max={all.length}
            figure={`${solved}/${all.length}`}
          />
        );
      })}
    </Box>
  );
}
