import Link from "next/link";
import type { ReactNode } from "react";
import { loadDataset, loadSeries } from "@/lib/data";
import { formatDay, toDay } from "@/lib/metrics";
import { loadMarkets } from "@/lib/markets";
import { loadTakeoff, readIndex } from "@/lib/takeoff";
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

/** Each part as a whole percent of their total, rounded so the percents add to 100. */
function shares(parts: number[]) {
  const total = parts.reduce((a, b) => a + b, 0);
  const exact = parts.map((p) => (p / total) * 100);
  const out = exact.map(Math.floor);
  const order = exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < 100 - out.reduce((a, b) => a + b, 0); k++) out[order[k][1]]++;
  return out;
}

/** The index and public sentiment as the first items of the strip across the top. */
export function Pulse() {
  const takeoff = loadTakeoff();
  const { score } = readIndex(takeoff, {
    breakthroughs: loadSeries("breakthroughs"),
    releases: loadSeries("releases"),
  });
  const { source, url, date } = takeoff.sentiment;
  const [excited, both, concerned] = shares([takeoff.sentiment.excited, takeoff.sentiment.both, takeoff.sentiment.concerned]);
  const markets = loadMarkets();
  return (
    <>
      <span>
        <span className={s.category}>Singularity Index</span>
        <span className={s.lead}>{Math.round(score)}</span>
        <span className={s.moved} data-up={score >= 50}>
          {score < 50 ? "Slowing" : "Speeding up"}
        </span>
      </span>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        title={`${source} survey of US adults, published ${formatDay(toDay(date), { month: "short", year: "numeric" })}, as shares of those who answered`}
      >
        <span className={s.category}>Public sentiment on AI</span>
        <span className={s.moved} data-up>
          {excited}% positive
        </span>
        <span className={s.moved}>{both}% neutral</span>
        <span className={s.moved} data-up={false}>
          {concerned}% negative
        </span>
      </a>
      {markets.groups.map((g) => {
        const title = `${g.name}, ${g.change < 0 ? "down" : "up"} at the ${day(g.date)} close (${markets.source})`;
        const figure = (
          <>
            <span className={s.category}>{g.label}</span>
            <span className={s.moved} data-up={g.change >= 0}>
              {g.change >= 0 ? "+" : "−"}
              {Math.abs(g.change).toFixed(1)}%
            </span>
          </>
        );
        return g.symbols.length === 1 ? (
          <a
            key={g.label}
            href={`https://finance.yahoo.com/quote/${encodeURIComponent(g.symbols[0])}/`}
            target="_blank"
            rel="noreferrer"
            title={title}
          >
            {figure}
          </a>
        ) : (
          <span key={g.label} title={title}>
            {figure}
          </span>
        );
      })}
    </>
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
