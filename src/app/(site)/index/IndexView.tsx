"use client";

import { useState, type PointerEvent } from "react";
import { arcPath, needlePoints, polar } from "@/lib/gauge";
import { READINGS, readingFor } from "./readings";
import s from "../day.module.css";

/** Maps a 0–100 score onto the gauge's visual angle fraction (0–1) so every segment fits its inner label cleanly. */
function visualFraction(score: number) {
  const clamped = Math.max(0, Math.min(100, score));
  const r = readingFor(clamped);
  const t = (clamped - r.from) / (r.to - r.from);
  return (r.vFrom + t * (r.vTo - r.vFrom)) / 100;
}

export type TimelinePoint = {
  date: string;
  label: string;
  score: number;
};

const CX = 280;
const CY = 250;
const R_OUT = 236;
const R_IN = 172;
const R_MID = (R_OUT + R_IN) / 2;
const HUB = 46;

/** Closed hollowed-out annular wedge along the upper semicircle. */
function wedgePath(vFrom: number, vTo: number, gap = 0.02) {
  const a1 = Math.PI * (1 - vFrom / 100) - (vFrom === 0 ? 0 : gap / 2);
  const a2 = Math.PI * (1 - vTo / 100) + (vTo === 100 ? 0 : gap / 2);
  const [ox1, oy1] = polar(CX, CY, R_OUT, a1);
  const [ox2, oy2] = polar(CX, CY, R_OUT, a2);
  const [ix2, iy2] = polar(CX, CY, R_IN, a2);
  const [ix1, iy1] = polar(CX, CY, R_IN, a1);
  return `M${ox1.toFixed(1)} ${oy1.toFixed(1)} A${R_OUT} ${R_OUT} 0 0 1 ${ox2.toFixed(1)} ${oy2.toFixed(1)} L${ix2.toFixed(1)} ${iy2.toFixed(1)} A${R_IN} ${R_IN} 0 0 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)} Z`;
}

function Dial({ score, readingName }: { score: number; readingName: string }) {
  const frac = visualFraction(score);

  return (
    <svg className={s.dialSvg} viewBox="0 0 560 304" aria-hidden="true">
      <defs>
        <filter id="si-hub-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#161614" floodOpacity="0.08" />
        </filter>
      </defs>

      {READINGS.map((z, i) => {
        const active = z.name === readingName;
        const a1 = Math.PI * (1 - z.vFrom / 100);
        const a2 = Math.PI * (1 - z.vTo / 100);

        return (
          <g key={z.name}>
            <path
              d={wedgePath(z.vFrom, z.vTo)}
              fill={active ? z.fill : "#fcfcfa"}
              stroke={active ? z.stroke : "#d6d4cc"}
              strokeWidth={active ? 2 : 1.35}
              strokeLinejoin="round"
            />
            <path id={`si-band-${i}`} d={arcPath(CX, CY, R_MID + 5, a1 - 0.03, a2 + 0.03)} fill="none" />
            <text
              fontSize="13.5"
              fontWeight={active ? 700 : 500}
              fill={active ? z.stroke : "#7a7973"}
              letterSpacing="0.08em"
            >
              <textPath href={`#si-band-${i}`} startOffset="50%" textAnchor="middle">
                {z.name.toUpperCase()}
              </textPath>
            </text>
          </g>
        );
      })}

      <polygon points={needlePoints(CX, CY, R_IN - 10, frac, 6)} fill="#161614" />

      <circle
        cx={CX}
        cy={CY}
        r={HUB}
        fill="#fcfcfa"
        stroke="#d6d4cc"
        strokeWidth={1.6}
        filter="url(#si-hub-shadow)"
      />
      <text
        x={CX}
        y={CY + 1}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="34"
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
        <rect x={PAD.left} y={yAt(100)} width={iw} height={yAt(90) - yAt(100)} fill="#2b7a4b" fillOpacity="0.06" />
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
        <path d={area} fill="#2b7a4b" fillOpacity="0.08" />
        <path d={line} fill="none" stroke="#2b7a4b" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <line
          x1={xAt(shownIndex)}
          x2={xAt(shownIndex)}
          y1={PAD.top}
          y2={PAD.top + ih}
          stroke="#c2c0b8"
          strokeWidth={1}
        />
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
