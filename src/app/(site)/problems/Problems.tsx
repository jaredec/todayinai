"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { MathText } from "@/components/MathText";
import type { Problem } from "@/lib/data";
import s from "../day.module.css";

const FIELDS = [
  { id: "math", label: "Math" },
  { id: "physics", label: "Physics" },
  { id: "chemistry", label: "Chemistry" },
  { id: "biology", label: "Biology" },
  { id: "medicine", label: "Medicine" },
] as const;

type FieldId = (typeof FIELDS)[number]["id"];
type StatusKey = "Open" | "Solved" | "Disproved" | "Claimed";
type FilterKey = StatusKey | "Settled";
type VisualTone = "Settled" | "Claimed" | "Open";

const STATUSES: StatusKey[] = ["Open", "Solved", "Disproved", "Claimed"];
const LEGEND: VisualTone[] = ["Settled", "Claimed", "Open"];
const COLS = 10;

type RankedProblem = Problem & { rank: number; statusKey: StatusKey; tone: VisualTone };

function toTone(statusKey: StatusKey): VisualTone {
  if (statusKey === "Solved" || statusKey === "Disproved") return "Settled";
  return statusKey;
}

function matchesFilter(p: RankedProblem, filter: FilterKey | null): boolean {
  if (!filter) return true;
  if (filter === "Settled") return p.tone === "Settled";
  return p.statusKey === filter;
}

function buildRanked(problems: Problem[], field: FieldId): RankedProblem[] {
  return problems
    .filter((p) => p.field === field)
    .map((p, i) => {
      const statusKey = (p.status ?? "Open") as StatusKey;
      return { ...p, rank: i + 1, statusKey, tone: toTone(statusKey) };
    });
}

function statusLabel(statusKey: StatusKey): string {
  return statusKey === "Solved" ? "Settled" : statusKey;
}

/** Ranked open problems by science as a 10-column numbered grid with hover/click tooltips. */
export function Problems({ problems }: { problems: Problem[] }) {
  const [field, setField] = useState<FieldId>("math");
  const [statusFilter, setStatusFilter] = useState<FilterKey | null>(null);
  const [pinnedRank, setPinnedRank] = useState<number | null>(null);
  const [hoveredRank, setHoveredRank] = useState<number | null>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const gridRef = useRef<HTMLOListElement | null>(null);

  const ranked = useMemo(() => buildRanked(problems, field), [problems, field]);

  useEffect(() => {
    const read = () => {
      const id = decodeURIComponent(location.hash.slice(1)).toLowerCase();
      if (FIELDS.some((f) => f.id === id)) {
        setField(id as FieldId);
        setStatusFilter(null);
        setPinnedRank(null);
        setHoveredRank(null);
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (pinnedRank === null) return;
    const onPointerDown = (e: MouseEvent) => {
      if (gridRef.current && !gridRef.current.contains(e.target as Node)) {
        setPinnedRank(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinnedRank(null);
        setHoveredRank(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [pinnedRank]);

  const pick = (id: FieldId) => {
    setField(id);
    setStatusFilter(null);
    setPinnedRank(null);
    setHoveredRank(null);
    history.replaceState(history.state, "", `#${id}`);
  };

  const toggleFilter = (key: FilterKey) => {
    setStatusFilter((prev) => (prev === key ? null : key));
    setPinnedRank(null);
  };

  const fieldCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of problems) map[p.field] = (map[p.field] ?? 0) + 1;
    return map;
  }, [problems]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusKey, number> = { Open: 0, Solved: 0, Disproved: 0, Claimed: 0 };
    for (const p of ranked) counts[p.statusKey] += 1;
    return counts;
  }, [ranked]);

  const settled = statusCounts.Solved + statusCounts.Disproved;
  const claimed = statusCounts.Claimed;
  const fieldLabel = FIELDS.find((f) => f.id === field)?.label ?? "Math";
  const activeRank = hoveredRank ?? pinnedRank;

  const handleTileKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, rank: number) => {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = Math.min(ranked.length, rank + 1);
    else if (e.key === "ArrowLeft") next = Math.max(1, rank - 1);
    else if (e.key === "ArrowDown") next = Math.min(ranked.length, rank + COLS);
    else if (e.key === "ArrowUp") next = Math.max(1, rank - COLS);
    else if (e.key === "Home") next = 1;
    else if (e.key === "End") next = ranked.length;
    if (next !== null && next !== rank) {
      e.preventDefault();
      setPinnedRank(next);
      setHoveredRank(null);
      tileRefs.current[next - 1]?.focus();
    }
  };

  return (
    <main className={s.page}>
      <div className={s.shell}>
        <aside className={s.railLeft} aria-label="Fields">
          <div className={s.railBlock}>
            <div className={s.railLabel}>Fields</div>
            <ul className={s.railList} role="tablist" aria-label="Field">
              {FIELDS.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    role="tab"
                    className={s.railRow}
                    aria-selected={f.id === field}
                    onClick={() => pick(f.id)}
                  >
                    <span>{f.label}</span>
                    <span className={s.railNum}>{fieldCounts[f.id] ?? 0}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className={s.shellMain}>
          <div className={`${s.head} ${s.probHead}`}>
            <h1>Open problems</h1>
            <span className={s.count}>
              {claimed > 0
                ? `${settled} settled · ${claimed} claimed of ${ranked.length}`
                : `${settled} of ${ranked.length} settled`}
            </span>
          </div>

          <div className={s.probLegend} aria-label="Legend">
            {LEGEND.map((tone) => {
              const active = statusFilter === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  className={s.probLegendItem}
                  aria-pressed={active}
                  onClick={() => toggleFilter(tone)}
                >
                  <span className={s.probSwatch} data-tone={tone} aria-hidden="true" />
                  <span>{tone}</span>
                </button>
              );
            })}
          </div>

          <div className={`${s.subtabs} ${s.mobileOnlySubtabs}`} role="tablist" aria-label="Field">
            {FIELDS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={f.id === field}
                data-label={f.label}
                onClick={() => pick(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <ol ref={gridRef} className={s.probGrid} aria-label={`${fieldLabel} open problems`}>
            {ranked.map((p) => {
              const isPinned = pinnedRank === p.rank;
              const isTooltipOpen = activeRank === p.rank;
              const isDimmed = !matchesFilter(p, statusFilter);
              const col = (p.rank - 1) % COLS;
              const row = Math.floor((p.rank - 1) / COLS);
              const align = col <= 2 ? "left" : col >= 7 ? "right" : "center";
              const place = row === 0 ? "below" : "above";

              return (
                <li
                  key={p.title}
                  className={s.probCell}
                  data-open={isTooltipOpen ? "true" : undefined}
                  onMouseEnter={() => setHoveredRank(p.rank)}
                  onMouseLeave={() => setHoveredRank((cur) => (cur === p.rank ? null : cur))}
                >
                  <button
                    ref={(el) => {
                      tileRefs.current[p.rank - 1] = el;
                    }}
                    type="button"
                    className={s.probTile}
                    data-tone={p.tone}
                    data-selected={isPinned ? "true" : undefined}
                    data-dimmed={isDimmed ? "true" : undefined}
                    aria-pressed={isPinned}
                    aria-expanded={isTooltipOpen}
                    aria-label={`#${p.rank}: ${p.title} (${p.statusKey})`}
                    onClick={() => setPinnedRank((cur) => (cur === p.rank ? null : p.rank))}
                    onKeyDown={(e) => handleTileKeyDown(e, p.rank)}
                  >
                    {p.rank}
                  </button>

                  {isTooltipOpen && (
                    <div
                      className={s.probTooltip}
                      data-align={align}
                      data-place={place}
                      role="tooltip"
                    >
                      <div className={s.probTooltipTitle}>
                        <span className={s.probTooltipRank}>#{p.rank}</span>{" "}
                        <MathText text={p.title} />
                      </div>
                      <div className={s.probTooltipMeta} data-tone={p.tone}>
                        <span>{statusLabel(p.statusKey)}</span>
                        {p.by && p.by.length > 0 && (
                          <>
                            <span> · </span>
                            {p.by.map((b, idx) => (
                              <Fragment key={`${b.name}-${b.url}`}>
                                {idx > 0 && ", "}
                                <a href={b.url} target="_blank" rel="noopener noreferrer">
                                  {b.with ? `${b.name} with ${b.with}` : b.name}
                                </a>
                              </Fragment>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <aside className={s.railRight} aria-label="Status summary">
          <div className={s.railBlock}>
            <div className={s.railLabelRow}>
              <span className={s.railLabel}>Status</span>
              {statusFilter && (
                <button type="button" className={s.railClear} onClick={() => setStatusFilter(null)}>
                  Clear
                </button>
              )}
            </div>
            <ul className={s.railList}>
              {STATUSES.map((st) => {
                const selectedSt = statusFilter === st;
                return (
                  <li key={st}>
                    <button
                      type="button"
                      className={s.railRow}
                      aria-pressed={selectedSt}
                      onClick={() => toggleFilter(st)}
                    >
                      <span>{st}</span>
                      <span className={`${s.railNum} ${s.railNumStrong}`}>{statusCounts[st]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
