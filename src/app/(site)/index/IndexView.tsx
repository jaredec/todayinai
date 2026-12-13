"use client";

import { useState, type PointerEvent } from "react";
import { arcPath, needlePoints, polar } from "@/lib/gauge";
import s from "../day.module.css";

const ACCENT = "#1d3461";

const READINGS = [
  { name: "AI winter", from: 0, to: 10, means: "AI is improving at a third of the pace it used to, or less." },
  { name: "Slowing", from: 10, to: 50, means: "AI is improving more slowly than it used to." },
  { name: "Speeding up", from: 50, to: 90, means: "AI is improving faster than it used to." },
  { name: "Singularity", from: 90, to: 100, means: "AI is improving three or more times faster than it used to." },
] as const;

const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];

export type TimelinePoint = {
  date: string;
  label: string;
  score: number;
};

const CX = 270;
const CY = 218;
const R_OUT = 176;
const R_IN = 128;
const R_MID = (R_OUT + R_IN) / 2;
const R_TICK = 118;
const R_NUM = 98;
const HUB = 36;

/** Closed hollowed-out annular wedge for a [from, to] percentage segment along the upper semicircle. */
function wedgePath(from: number, to: number, gap = 0.022) {
  const a1 = Math.PI * (1 - from / 100) - (from === 0 ? 0 : gap / 2);
  const a2 = Math.PI * (1 - to / 100) + (to === 100 ? 0 : gap / 2);
  const [ox1, oy1] = polar(CX, CY, R_OUT, a1);
  const [ox2, oy2] = polar(CX, CY, R_OUT, a2);
  const [ix2, iy2] = polar(CX, CY, R_IN, a2);
  const [ix1, iy1] = polar(CX, CY, R_IN, a1);
  return `M${ox1.toFixed(1)} ${oy1.toFixed(1)} A${R_OUT} ${R_OUT} 0 0 1 ${ox2.toFixed(1)} ${oy2.toFixed(1)} L${ix2.toFixed(1)} ${iy2.toFixed(1)} A${R_IN} ${R_IN} 0 0 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)} Z`;
}

function Dial({ score, readingName }: { score: number; readingName: string }) {
  const ticks = Array.from({ length: 51 }, (_, k) => {
    const pct = k * 2;
    const a = Math.PI * (1 - pct / 100);
    const major = pct % 25 === 0;
    const boundary = pct === 10 || pct === 90;
    const len = major ? 8 : boundary ? 6 : 4;
    const [x1, y1] = polar(CX, CY, R_TICK, a);
    const [x2, y2] = polar(CX, CY, R_TICK - len, a);
    return (
      <line
        key={pct}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={major ? "#8a8982" : boundary ? "#b5b3aa" : "#d8d6ce"}
        strokeWidth={major ? 1.3 : 0.9}
      />
    );
  });

  const numTicks = [0, 25, 50, 75, 100];

  return (
    <svg className={s.dialSvg} viewBox="0 0 540 264" aria-hidden="true">
      <defs>
        <filter id="si-hub-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#161614" floodOpacity="0.08" />
        </filter>
      </defs>

      {/* Hollowed-out annular wedge segments */}
      {READINGS.map((z, i) => {
        const active = z.name === readingName;
        const a1 = Math.PI * (1 - z.from / 100);
        const a2 = Math.PI * (1 - z.to / 100);
        const narrow = z.to - z.from <= 15;
        const [lx, ly] = polar(CX, CY, R_OUT + 10, (a1 + a2) / 2);

        return (
          <g key={z.name}>
            <path
              d={wedgePath(z.from, z.to)}
              fill={active ? "#e6ebf3" : "#fcfcfa"}
              stroke={active ? ACCENT : "#d4d3cc"}
              strokeWidth={active ? 1.75 : 1.25}
              strokeLinejoin="round"
            />
            {narrow ? (
              <text
                x={z.from === 0 ? lx - 4 : lx + 4}
                y={ly + 3.5}
                textAnchor={z.from === 0 ? "end" : "start"}
                fontSize="10.5"
                fontWeight={active ? 700 : 500}
                fill={active ? ACCENT : "#7a7973"}
                letterSpacing="0.06em"
              >
                {z.name.toUpperCase()}
              </text>
            ) : (
              <>
                <path id={`si-band-${i}`} d={arcPath(CX, CY, R_MID + 4, a1 - 0.04, a2 + 0.04)} fill="none" />
                <text
                  fontSize="12"
                  fontWeight={active ? 700 : 500}
                  fill={active ? ACCENT : "#7a7973"}
                  letterSpacing="0.08em"
                >
                  <textPath href={`#si-band-${i}`} startOffset="50%" textAnchor="middle">
                    {z.name.toUpperCase()}
                  </textPath>
                </text>
              </>
            )}
          </g>
        );
      })}

      {/* Inner graduated speedometer scale */}
      <path d={arcPath(CX, CY, R_TICK, Math.PI, 0)} fill="none" stroke="#e4e2da" strokeWidth={1} />
      {ticks}
      {numTicks.map((n) => {
        const a = Math.PI * (1 - n / 100);
        const [x, y] = polar(CX, CY, R_NUM, a);
        return (
          <text
            key={n}
            x={x}
            y={y + (n === 0 || n === 100 ? 0 : 3.5)}
            textAnchor="middle"
            fontSize="11"
            fontWeight="500"
            fill="#8a8982"
          >
            {n}
          </text>
        );
      })}

      {/* Tapered speedometer needle */}
      <polygon points={needlePoints(CX, CY, R_TICK - 2, score / 100, 4.6)} fill="#161614" />

      {/* Center hollowed-out hub with crisp score */}
      <circle
        cx={CX}
        cy={CY}
        r={HUB}
        fill="#fcfcfa"
        stroke="#d4d3cc"
        strokeWidth={1.5}
        filter="url(#si-hub-shadow)"
      />
      <text
        x={CX}
        y={CY + 1}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="27"
        fontWeight="700"
        fill="#161614"
      >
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

  const xAt = (i: number) => PAD.left + (points.length > 1 ? (i / (points.length - 1)) * iw : iw / 2);
  const yAt = (v: number) => PAD.top + (1 - v / 100) * ih;

  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)} ${yAt(p.score).toFixed(1)}`).join(" ");
  const area = `${line} L${xAt(points.length - 1).toFixed(1)} ${(PAD.top + ih).toFixed(1)} L${xAt(0).toFixed(1)} ${(PAD.top + ih).toFixed(1)} Z`;

  const shownIndex = hover ?? points.length - 1;
  const shown = points[shownIndex];
  const shownReading = readingFor(shown.score);

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * W;
    const t = Math.max(0, Math.min(1, (rx - PAD.left) / iw));
    setHover(Math.round(t * (points.length - 1)));
  };

  const tickIdxs = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(t * (points.length - 1)));

  return (
    <div className={s.timelineWrap}>
      <div className={s.timelineHead}>
        <span className={s.timelineVal}>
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
        <rect x={PAD.left} y={yAt(100)} width={iw} height={yAt(90) - yAt(100)} fill={ACCENT} fillOpacity="0.05" />
        {[0, 10, 50, 90, 100].map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={yAt(v)}
              y2={yAt(v)}
              stroke={v === 50 || v === 90 ? "#d8d6ce" : "#eeede7"}
              strokeDasharray={v === 50 || v === 90 ? "3 3" : undefined}
              strokeWidth={1}
            />
            <text x={PAD.left - 8} y={yAt(v) + 3.5} textAnchor="end" fontSize="10.5" fill="#8a8982">
              {v}
            </text>
          </g>
        ))}
        <text x={PAD.left + 6} y={yAt(95) + 3} textAnchor="start" fontSize="9.5" fill="#7a7973">
          Singularity
        </text>
        <text x={PAD.left + 6} y={yAt(50) - 5} textAnchor="start" fontSize="9.5" fill="#8a8982">
          Speeding up
        </text>
        <path d={area} fill={ACCENT} fillOpacity="0.07" />
        <path d={line} fill="none" stroke={ACCENT} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <line
          x1={xAt(shownIndex)}
          x2={xAt(shownIndex)}
          y1={PAD.top}
          y2={PAD.top + ih}
          stroke="#c2c0b8"
          strokeWidth={1}
        />
        <circle cx={xAt(shownIndex)} cy={yAt(shown.score)} r={4} fill={ACCENT} stroke="#fcfcfa" strokeWidth={2} />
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
        One-year 5-signal index (breakthroughs and frontier releases updated daily; METR, Epoch AI, and Metaculus held
        at latest published readings).
      </p>
    </div>
  );
}

export function IndexView({
  score,
  pace,
  points,
}: {
  score: number;
  pace: string;
  points: TimelinePoint[];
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
          onClick={() => setView("overview")}
        >
          Overview
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "timeline"}
          onClick={() => setView("timeline")}
        >
          Timeline
        </button>
      </div>

      {view === "overview" ? (
        <>
          <Dial score={score} readingName={reading.name} />
          <p className={s.indexReading}>
            <b>{reading.name}.</b> {reading.means} By the five measures below, it is moving {pace}.
          </p>
        </>
      ) : (
        <TimelineChart points={points} />
      )}
    </section>
  );
}
