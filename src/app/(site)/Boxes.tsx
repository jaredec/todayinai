import Link from "next/link";
import type { ReactNode } from "react";
import { loadDataset, loadSeries } from "@/lib/data";
import { formatDay, toDay } from "@/lib/metrics";
import { FIELD_COLORS } from "@/lib/logos";
import { liveMarkets } from "@/lib/live-markets";
import { loadTakeoff, readIndex } from "@/lib/takeoff";
import { Dial, readingFor } from "./Dial";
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

const pct = (n: number) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(1)}%`;

/**
 * AI at a glance across the top of the front page, after CNN Business's market ribbon: how AI stocks moved at the last
 * close, the Singularity Index on its dial, and how Americans feel about AI.
 */
export async function Ribbon() {
  const takeoff = loadTakeoff();
  const { score } = readIndex(takeoff, {
    breakthroughs: loadSeries("breakthroughs"),
    releases: loadSeries("releases"),
  });
  const reading = readingFor(score);
  const { source, url, date } = takeoff.sentiment;
  const [excited, both, concerned] = shares([
    takeoff.sentiment.excited,
    takeoff.sentiment.both,
    takeoff.sentiment.concerned,
  ]);
  const markets = await liveMarkets();
  const when = (date: string) => (markets.live ? "today so far" : `at the ${day(date)} close`);
  return (
    <section className={s.ribbon} aria-label="AI at a glance">
      <div>
        <h2>
          Markets
          <small className={s.when} data-live={markets.live || undefined}>
            {markets.live ? "Live" : markets.groups[0] && `${day(markets.groups[0].date)} close`}
          </small>
        </h2>
        <ul className={s.quotes}>
          {markets.groups.map((g) => {
            const title = `${g.name}, ${g.change < 0 ? "down" : "up"} ${when(g.date)} (${markets.source})`;
            const row = (
              <>
                <span data-wide={!g.close || undefined}>{g.label}</span>
                <span className={s.price} data-avg={!g.close || undefined}>
                  {g.close ? g.close.toFixed(2) : `avg. of ${g.symbols.length}`}
                </span>
                <span className={s.moved} data-up={g.change >= 0}>
                  {pct(g.change)}
                </span>
              </>
            );
            return (
              <li key={g.label}>
                {g.symbols.length === 1 ? (
                  <a
                    href={`https://finance.yahoo.com/quote/${encodeURIComponent(g.symbols[0])}/`}
                    target="_blank"
                    rel="noreferrer"
                    title={title}
                  >
                    {row}
                  </a>
                ) : (
                  <span title={title}>{row}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <h2>Singularity Index</h2>
        <div className={s.dial}>
          <Dial score={score} />
          <p>
            <b>{reading.name}</b>
            <span>{reading.means}</span>
          </p>
        </div>
      </div>
      <div>
        <h2>
          <a href={url} target="_blank" rel="noreferrer" title="Survey of US adults, as shares of those who answered">
            Public sentiment on AI
          </a>
        </h2>
        <div className={s.feel}>
          <span className={s.mix} aria-hidden="true">
            <span style={{ flex: excited }} data-tone="up" />
            <span style={{ flex: both }} />
            <span style={{ flex: concerned }} data-tone="down" />
          </span>
          <span className={s.shares}>
            <span className={s.moved} data-up>
              {excited}% positive
            </span>
            <span className={s.moved}>{both}% neutral</span>
            <span className={s.moved} data-up={false}>
              {concerned}% negative
            </span>
          </span>
          <span className={s.asof}>
            {source}, {formatDay(toDay(date), { month: "short", year: "numeric" })}
          </span>
        </div>
      </div>
    </section>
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
            color={FIELD_COLORS[f.id]}
          />
        );
      })}
    </Box>
  );
}
