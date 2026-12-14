"use client";

import Link from "next/link";
import { Fragment, useState, type PointerEvent } from "react";
import { arcPath, polar } from "@/lib/gauge";
import { READINGS, readingFor } from "./readings";
import s from "../day.module.css";

export type TimelinePoint = {
  date: string;
  label: string;
  score: number;
  detail?: string;
};

export type ComparisonItem = {
  label: string;
  dateLabel: string;
  score: number;
};

export type IndicatorItem = {
  id: string;
  name: string;
  description: string;
  score: number | null;
  sources: { label: string; url?: string }[];
  series: TimelinePoint[];
};

const CX = 280;
const CY = 264;
const R_OUT = 252;
const R_IN = 176;
const R_MID = (R_OUT + R_IN) / 2;
const R_NUM = R_IN - 16;
const HUB = 68;
const BOUNDARIES = [0, 20, 45, 55, 80, 100] as const;

/** Smoothly tapered pointer with a rounded semicircular tip (CNN Fear & Greed style). */
function roundedNeedlePath(cx: number, cy: number, length: number, frac: number, baseHalf = 6, tipRadius = 3) {
  const a = Math.PI * (1 - frac);
  const ux = Math.cos(a);
  const uy = -Math.sin(a);
  const px = -uy;
  const py = ux;
  const tx = cx + ux * (length - tipRadius);
  const ty = cy + uy * (length - tipRadius);
  const blx = cx + px * baseHalf;
  const bly = cy + py * baseHalf;
  const tlx = tx + px * tipRadius;
  const tly = ty + py * tipRadius;
  const trx = tx - px * tipRadius;
  const try_ = ty - py * tipRadius;
  const brx = cx - px * baseHalf;
  const bry = cy - py * baseHalf;
  return `M${blx.toFixed(1)} ${bly.toFixed(1)} L${tlx.toFixed(1)} ${tly.toFixed(1)} A${tipRadius} ${tipRadius} 0 0 0 ${trx.toFixed(1)} ${try_.toFixed(1)} L${brx.toFixed(1)} ${bry.toFixed(1)} Z`;
}

/** Closed hollowed-out annular wedge matching each reading's true 0–100 proportion. */
function wedgePath(from: number, to: number, gap = 0.015) {
  const a1 = Math.PI * (1 - from / 100) - (from === 0 ? 0 : gap / 2);
  const a2 = Math.PI * (1 - to / 100) + (to === 100 ? 0 : gap / 2);
  const [ox1, oy1] = polar(CX, CY, R_OUT, a1);
  const [ox2, oy2] = polar(CX, CY, R_OUT, a2);
  const [ix2, iy2] = polar(CX, CY, R_IN, a2);
  const [ix1, iy1] = polar(CX, CY, R_IN, a1);
  return `M${ox1.toFixed(1)} ${oy1.toFixed(1)} A${R_OUT} ${R_OUT} 0 0 1 ${ox2.toFixed(1)} ${oy2.toFixed(1)} L${ix2.toFixed(1)} ${iy2.toFixed(1)} A${R_IN} ${R_IN} 0 0 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)} Z`;
}

function Dial({ score, readingName }: { score: number; readingName: string }) {
  const frac = Math.max(0, Math.min(1, score / 100));
  const halfHubFill = `M${CX - HUB} ${CY} A${HUB} ${HUB} 0 0 1 ${CX + HUB} ${CY} Z`;
  const halfHubArc = `M${CX - HUB} ${CY} A${HUB} ${HUB} 0 0 1 ${CX + HUB} ${CY}`;

  return (
    <svg className={s.dialSvg} viewBox="0 0 560 270" aria-hidden="true">
      <defs>
        <clipPath id="si-above-base">
          <rect x="0" y="0" width="560" height={CY} />
        </clipPath>
      </defs>

      {READINGS.map((z, i) => {
        const active = z.name === readingName;
        const a1 = Math.PI * (1 - z.from / 100);
        const a2 = Math.PI * (1 - z.to / 100);
        const narrow = z.to - z.from <= 12;
        const twoLine = z.lines.length === 2;

        return (
          <g key={z.name}>
            <path
              d={wedgePath(z.from, z.to)}
              fill={active ? z.fill : "#fcfcfa"}
              stroke={active ? z.stroke : "#d6d4cc"}
              strokeWidth={active ? 2 : 1.35}
              strokeLinejoin="round"
            />
            {twoLine ? (
              <>
                <path id={`si-band-${i}-a`} d={arcPath(CX, CY, R_MID + 12, a1 - 0.012, a2 + 0.012)} fill="none" />
                <path id={`si-band-${i}-b`} d={arcPath(CX, CY, R_MID - 5, a1 - 0.012, a2 + 0.012)} fill="none" />
                <text
                  fontSize="10.5"
                  fontWeight={active ? 700 : 500}
                  fill={active ? z.stroke : "#7a7973"}
                  letterSpacing="0.05em"
                >
                  <textPath href={`#si-band-${i}-a`} startOffset="50%" textAnchor="middle">
                    {z.lines[0]}
                  </textPath>
                </text>
                <text
                  fontSize="10.5"
                  fontWeight={active ? 700 : 500}
                  fill={active ? z.stroke : "#7a7973"}
                  letterSpacing="0.05em"
                >
                  <textPath href={`#si-band-${i}-b`} startOffset="50%" textAnchor="middle">
                    {z.lines[1]}
                  </textPath>
                </text>
              </>
            ) : (
              <>
                <path id={`si-band-${i}`} d={arcPath(CX, CY, R_MID + 4, a1 - 0.01, a2 + 0.01)} fill="none" />
                <text
                  fontSize={narrow ? "10.5" : "12"}
                  fontWeight={active ? 700 : 500}
                  fill={active ? z.stroke : "#7a7973"}
                  letterSpacing={narrow ? "0.04em" : "0.07em"}
                >
                  <textPath href={`#si-band-${i}`} startOffset="50%" textAnchor="middle">
                    {z.lines[0]}
                  </textPath>
                </text>
              </>
            )}
          </g>
        );
      })}

      {BOUNDARIES.map((v) => {
        const a = Math.PI * (1 - v / 100);
        const [x, y] = polar(CX, CY, R_NUM, a);
        return (
          <text
            key={v}
            x={v === 0 ? x + 4 : v === 100 ? x - 4 : x}
            y={v === 0 || v === 100 ? CY - 5 : y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="10.5"
            fill="#9a9890"
          >
            {v}
          </text>
        );
      })}

      <path d={roundedNeedlePath(CX, CY, R_IN + 13, frac, 6.2, 3.1)} fill="#161614" clipPath="url(#si-above-base)" />

      <path d={halfHubFill} fill="#fcfcfa" />
      <path d={halfHubArc} fill="none" stroke="#d6d4cc" strokeWidth={1.5} />
      <text x={CX} y={CY - 20} textAnchor="middle" dominantBaseline="central" fontSize="40" fontWeight="700" fill="#161614">
        {Math.round(score)}
      </text>
    </svg>
  );
}

const W = 600;
const H = 228;
const PAD = { top: 14, right: 16, bottom: 28, left: 32 };

function TimelineChart({ points }: { points: TimelinePoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const iw = W - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;

  const times = points.map((p) => Date.parse(`${p.date}T00:00:00Z`));
  const tMin = times[0] ?? 0;
  const tMax = times[times.length - 1] ?? tMin;
  const tSpan = Math.max(1, tMax - tMin);

  const xAt = (i: number) => PAD.left + (points.length > 1 ? ((times[i] - tMin) / tSpan) * iw : iw / 2);
  const yAt = (v: number) => PAD.top + (1 - v / 100) * ih;

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)} ${yAt(p.score).toFixed(1)}`).join(" ");

  const shownIndex = hover ?? points.length - 1;
  const shown = points[shownIndex];
  const shownReading = readingFor(shown.score);

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * W;
    const targetT = tMin + Math.max(0, Math.min(1, (rx - PAD.left) / iw)) * tSpan;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < times.length; i++) {
      const dist = Math.abs(times[i] - targetT);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    setHover(best);
  };

  const tickIdxs = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
    const targetT = tMin + frac * tSpan;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < times.length; i++) {
      const dist = Math.abs(times[i] - targetT);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    return best;
  });

  return (
    <div className={s.timelineWrap}>
      <div className={s.timelineHead}>
        <span className={s.timelineVal} style={{ color: shownReading.stroke }}>
          <b>{shown.score}</b> {shownReading.name}
        </span>
        <span className={s.timelineDate}>{shown.label}</span>
      </div>
      <svg
        className={s.timelineSvg}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="One-year Singularity Index timeline"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <rect x={PAD.left} y={yAt(100)} width={iw} height={yAt(80) - yAt(100)} fill="#2b7a4b" fillOpacity="0.05" />
        {[0, 20, 50, 80, 100].map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={yAt(v)}
              y2={yAt(v)}
              stroke={v === 50 || v === 80 ? "#d8d6ce" : "#eeede7"}
              strokeDasharray={v === 50 || v === 80 ? "3 3" : undefined}
              strokeWidth={1}
            />
            <text x={PAD.left - 8} y={yAt(v) + 3.5} textAnchor="end" fontSize="10.5" fill="#8a8982">
              {v}
            </text>
          </g>
        ))}
        <text x={PAD.left + 6} y={yAt(90) + 3} textAnchor="start" fontSize="9.5" fill="#7a7973">
          Extreme acceleration
        </text>
        <text x={PAD.left + 6} y={yAt(50) - 5} textAnchor="start" fontSize="9.5" fill="#8a8982">
          Steady
        </text>
        <path d={line} fill="none" stroke="#2b7a4b" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={xAt(shownIndex)} x2={xAt(shownIndex)} y1={PAD.top} y2={PAD.top + ih} stroke="#c2c0b8" strokeWidth={1} />
        <circle cx={xAt(shownIndex)} cy={yAt(shown.score)} r={4} fill={shownReading.stroke} stroke="#fcfcfa" strokeWidth={2} />
        {tickIdxs.map((idx, k) => (
          <text
            key={k}
            x={xAt(idx)}
            y={H - 6}
            textAnchor={k === 0 ? "start" : k === tickIdxs.length - 1 ? "end" : "middle"}
            fontSize="10.5"
            fill="#8a8982"
          >
            {points[idx].label.replace(/ \d+,/, "")}
          </text>
        ))}
      </svg>
      <p className={s.timelineNote}>
        Daily 4-signal readings recorded from Dec 13, 2026; earlier history combines Polymarket AGI odds, empirical
        capability trends, and key 2026 sentiment milestones.
      </p>
    </div>
  );
}

export function IndicatorCard({ ind }: { ind: IndicatorItem }) {
  const [hover, setHover] = useState<number | null>(null);
  const active = ind.score !== null;
  const points = ind.series;
  const hasChart = active && points.length >= 2;

  const shownIdx = hover ?? points.length - 1;
  const shownPt = hasChart ? points[shownIdx] : null;
  const displayScore = shownPt ? shownPt.score : active ? Math.round(ind.score!) : null;
  const displayReading = displayScore !== null ? readingFor(displayScore) : null;
  const baseReading = active ? readingFor(ind.score!) : null;

  const CW = 600;
  const CH = 176;
  const CPAD = { top: 14, right: 10, bottom: 28, left: 34 };
  const iw = CW - CPAD.left - CPAD.right;
  const ih = CH - CPAD.top - CPAD.bottom;

  const times = points.map((p) => Date.parse(`${p.date}T00:00:00Z`));
  const tMin = times[0] ?? 0;
  const tMax = times[times.length - 1] ?? tMin;
  const tSpan = Math.max(1, tMax - tMin);

  const xAt = (i: number) => CPAD.left + ((times[i] - tMin) / tSpan) * iw;
  const yAt = (v: number) => CPAD.top + (1 - v / 100) * ih;
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)} ${yAt(p.score).toFixed(1)}`).join(" ");

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * CW;
    const targetT = tMin + Math.max(0, Math.min(1, (rx - CPAD.left) / iw)) * tSpan;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < times.length; i++) {
      const dist = Math.abs(times[i] - targetT);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    setHover(best);
  };

  const tickIdxs = hasChart
    ? [0, 0.5, 1].map((frac) => {
        const targetT = tMin + frac * tSpan;
        let best = 0;
        let bestDist = Infinity;
        for (let i = 0; i < times.length; i++) {
          const dist = Math.abs(times[i] - targetT);
          if (dist < bestDist) {
            bestDist = dist;
            best = i;
          }
        }
        return best;
      })
    : [];

  const shortTick = (label: string) => {
    const spanDays = tSpan / 86_400_000;
    return spanDays > 120 ? label.replace(/ \d+,/, "") : label.replace(/, \d{4}$/, "");
  };

  return (
    <li className={s.indicator} data-pending={!active || undefined}>
      <div className={s.indMain}>
        <div className={s.indTop}>
          <span className={s.indName}>{ind.name}</span>
          <span className={s.indRight}>
            {displayReading && displayScore !== null ? (
              <>
                <span
                  className={s.indReading}
                  style={{ color: hover !== null ? "#7a7973" : displayReading.stroke }}
                >
                  {hover !== null && shownPt ? shownPt.label.replace(/, \d{4}$/, "") : displayReading.name}
                </span>
                <span className={s.indScore}>{displayScore}</span>
              </>
            ) : (
              <>
                <span className={s.indPending}>Pending</span>
                <span className={s.indScore}>—</span>
              </>
            )}
          </span>
        </div>

        {hasChart && baseReading && (
          <svg
            className={s.indChartSvg}
            viewBox={`0 0 ${CW} ${CH}`}
            role="img"
            aria-label={`${ind.name} historical chart`}
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          >
            {[0, 50, 100].map((v) => (
              <g key={v}>
                <line
                  x1={CPAD.left}
                  x2={CW - CPAD.right}
                  y1={yAt(v)}
                  y2={yAt(v)}
                  stroke={v === 50 ? "#dedcd4" : "#f0efe9"}
                  strokeDasharray={v === 50 ? "3 3" : undefined}
                  strokeWidth={1}
                />
                <text x={CPAD.left - 8} y={yAt(v) + 4.5} textAnchor="end" fontSize="14" fill="#8a8982">
                  {v}
                </text>
              </g>
            ))}
            <path d={line} fill="none" stroke={baseReading.stroke} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
            {hover !== null && (
              <line
                x1={xAt(shownIdx)}
                x2={xAt(shownIdx)}
                y1={CPAD.top}
                y2={CPAD.top + ih}
                stroke="#c8c6be"
                strokeWidth={1.2}
              />
            )}
            <circle
              cx={xAt(shownIdx)}
              cy={yAt(points[shownIdx].score)}
              r={4.5}
              fill={(displayReading ?? baseReading).stroke}
              stroke="#fcfcfa"
              strokeWidth={2}
            />
            {tickIdxs.map((idx, k) => (
              <text
                key={k}
                x={xAt(idx)}
                y={CH - 6}
                textAnchor={k === 0 ? "start" : k === tickIdxs.length - 1 ? "end" : "middle"}
                fontSize="14"
                fill="#8a8982"
              >
                {shortTick(points[idx].label)}
              </text>
            ))}
          </svg>
        )}
      </div>

      <p className={s.indDesc}>
        {ind.description}{" "}
        <span className={s.indSources}>
          (
          {ind.sources.map((src, idx) => (
            <Fragment key={src.label}>
              {idx > 0 && " · "}
              {src.url?.startsWith("http") ? (
                <a href={src.url} target="_blank" rel="noopener noreferrer">
                  {src.label}
                </a>
              ) : src.url ? (
                <Link href={src.url}>{src.label}</Link>
              ) : (
                <span>{src.label}</span>
              )}
            </Fragment>
          ))}
          )
        </span>
      </p>
    </li>
  );
}

export function IndexView({
  score,
  points,
  comparisons,
}: {
  score: number;
  points: TimelinePoint[];
  comparisons: ComparisonItem[];
}) {
  const [view, setView] = useState<"overview" | "timeline">("overview");
  const reading = readingFor(score);

  return (
    <section className={s.indexHero}>
      <div className={s.viewToggle} role="tablist" aria-label="Index view">
        <button
          type="button"
          role="tab"
          aria-selected={view === "overview"}
          data-label="Overview"
          onClick={() => setView("overview")}
        >
          Overview
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "timeline"}
          data-label="Timeline"
          onClick={() => setView("timeline")}
        >
          Timeline
        </button>
      </div>

      {view === "overview" ? (
        <div className={s.heroGrid}>
          <div className={s.heroDial}>
            <Dial score={score} readingName={reading.name} />
            <p className={s.indexReading}>
              {reading.headline.before}
              <b style={{ color: reading.stroke }}>{reading.headline.accent}</b>
              {reading.headline.after}
            </p>
          </div>
          <ul className={s.comparisons} aria-label="Historical Singularity Index comparisons">
            {comparisons.map((c) => {
              const r = readingFor(c.score);
              return (
                <li key={c.label} className={s.compRow}>
                  <span className={s.compLabel}>{c.label}</span>
                  <span className={s.compRight}>
                    <span className={s.compReading} style={{ color: r.stroke }}>
                      {r.name}
                    </span>
                    <span className={s.compScore}>{c.score}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <TimelineChart points={points} />
      )}
    </section>
  );
}
