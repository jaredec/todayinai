"use client";

import { useState, type PointerEvent } from "react";
import { arcPath, needlePoints, zoneArcs } from "@/lib/gauge";
import s from "../day.module.css";

const ACCENT = "#1d3461";

const READINGS = [
  { name: "AI winter", from: 0, to: 10, color: ACCENT, means: "AI is improving at a third of the pace it used to, or less." },
  { name: "Slowing", from: 10, to: 50, color: ACCENT, means: "AI is improving more slowly than it used to." },
  { name: "Speeding up", from: 50, to: 90, color: ACCENT, means: "AI is improving faster than it used to." },
  { name: "Singularity", from: 90, to: 100, color: ACCENT, means: "AI is improving three or more times faster than it used to." },
] as const;

const readingFor = (score: number) => READINGS.find((r) => score < r.to) ?? READINGS[READINGS.length - 1];

export type TimelinePoint = {
  date: string;
  label: string;
  score: number;
  breakthroughs: number;
  releases: number;
};

const CX = 210;
const CY = 204;
const R = 148;
const BAND = 40;
const HUB = 34;

function Dial({ score, readingName }: { score: number; readingName: string }) {
  const arcs = zoneArcs(CX, CY, R, READINGS, 0.032);

  return (
    <svg className={s.dialSvg} viewBox="0 0 420 244" aria-hidden="true">
      {arcs.map(({ zone: z, d, mid }, i) => {
        const half = Math.max(0.45, ((z.to - z.from) / 200) * Math.PI);
        const active = z.name === readingName;
        return (
          <g key={z.name}>
            <path d={d} stroke={active ? z.color : "#ebebe8"} strokeWidth={BAND} fill="none" />
            <path id={`si-zone-${i}`} d={arcPath(CX, CY, R + BAND / 2 + 13, mid + half, mid - half)} fill="none" />
            <text
              fontSize="12"
              fontWeight={active ? 600 : 400}
              fill={active ? "#161614" : "#8a8982"}
              letterSpacing="0.01em"
            >
              <textPath href={`#si-zone-${i}`} startOffset="50%" textAnchor="middle">
                {z.name}
              </textPath>
            </text>
          </g>
        );
      })}
      <polygon points={needlePoints(CX, CY, R - 10, score / 100, 5)} fill="#161614" />
      <circle cx={CX} cy={CY} r={HUB} fill="#fcfcfa" stroke="#d4d3cc" strokeWidth={1.5} />
      <text
        x={CX}
        y={CY + 1}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="25"
        fontWeight="600"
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

  // Pick 5 evenly spaced x-axis labels (start, 3 middle, end)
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
        aria-label="One-year timeline of breakthrough and frontier release pace"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {/* Subtle band for Singularity (90–100) */}
        <rect x={PAD.left} y={yAt(100)} width={iw} height={yAt(90) - yAt(100)} fill="#1d3461" fillOpacity="0.05" />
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
        <path d={area} fill="#1d3461" fillOpacity="0.07" />
        <path d={line} fill="none" stroke="#1d3461" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <line
          x1={xAt(shownIndex)}
          x2={xAt(shownIndex)}
          y1={PAD.top}
          y2={PAD.top + ih}
          stroke="#c2c0b8"
          strokeWidth={1}
        />
        <circle cx={xAt(shownIndex)} cy={yAt(shown.score)} r={4} fill="#1d3461" stroke="#fcfcfa" strokeWidth={2} />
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
        One-year pace of breakthroughs &amp; frontier releases (the two continuously dated signals).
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
