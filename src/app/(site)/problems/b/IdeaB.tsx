"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import site from "../../day.module.css";
import type { Item, Tone } from "../_ideas/items";
import { count, FIELDS, Ideas, PhotoCredit, src, Status, TONES, type FieldId } from "../_ideas/parts";
import old from "../problems.module.css";
import s from "./b.module.css";

const COLS = 10;
/** The old grid's names for the three colors. */
const OLD_TONE: Record<Tone, string> = { solved: "Settled", unconfirmed: "Claimed", open: "Open" };

const anyOf = (pool: Item[]) => pool[Math.floor(Math.random() * pool.length)];

export function IdeaB({ items }: { items: Item[] }) {
  const [field, setField] = useState<FieldId>("math");
  const [filter, setFilter] = useState<Tone | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const tiles = useRef<Array<HTMLButtonElement | null>>([]);
  const grid = useRef<HTMLOListElement | null>(null);

  const list = useMemo(() => items.filter((i) => i.field === field), [items, field]);
  const active = hovered ?? pinned;

  useEffect(() => {
    if (pinned === null) return;
    const onDown = (e: PointerEvent) => {
      if (!grid.current?.contains(e.target as Node)) setPinned(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPinned(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pinned]);

  const go = (n: number) => {
    const next = Math.min(list.length, Math.max(1, n));
    setHovered(null);
    setPinned(next);
    tiles.current[next - 1]?.focus({ preventScroll: true });
    // After the page has grown to make room for the card on phones.
    requestAnimationFrame(() => tiles.current[next - 1]?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };

  const onKeyDown = (e: React.KeyboardEvent, n: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: COLS, ArrowUp: -COLS }[e.key];
    if (!step) return;
    e.preventDefault();
    go(n + step);
  };

  return (
    <main className={`${site.page} ${s.page}`} data-pinned={pinned !== null || undefined}>
      <Ideas current="b" />
      <div className={`${old.head} ${old.probHead} ${s.head}`}>
        <h1>Open problems</h1>
        <span className={old.count}>
          {count(list, "solved")} of {list.length} solved
        </span>
      </div>

      <div className={old.subtabs} role="tablist" aria-label="Field">
        {FIELDS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={f.id === field}
            data-label={f.label}
            onClick={() => {
              setField(f.id);
              setPinned(null);
              setFilter(null);
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className={old.probLegend}>
        {TONES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={old.probLegendItem}
            aria-pressed={filter === t.id}
            onClick={() => setFilter((cur) => (cur === t.id ? null : t.id))}
          >
            <span className={old.probSwatch} data-tone={OLD_TONE[t.id]} aria-hidden="true" />
            <span>{t.label}</span>
          </button>
        ))}
        <button
          type="button"
          className={s.any}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            const pool = list.filter((i) => i.picture && i.n !== pinned && (!filter || i.tone === filter));
            if (pool.length) go(anyOf(pool).n);
          }}
        >
          Show me one
        </button>
      </div>

      <ol ref={grid} className={`${old.probGrid} ${s.grid}`}>
        {list.map((item) => {
          const col = (item.n - 1) % COLS;
          const row = Math.floor((item.n - 1) / COLS);
          const isOpen = active === item.n;
          return (
            <li
              key={item.id}
              className={old.probCell}
              data-open={isOpen ? "true" : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(item.n)}
              onPointerLeave={() => setHovered((cur) => (cur === item.n ? null : cur))}
            >
              <button
                ref={(el) => {
                  tiles.current[item.n - 1] = el;
                }}
                type="button"
                className={old.probTile}
                data-tone={OLD_TONE[item.tone]}
                data-selected={pinned === item.n ? "true" : undefined}
                data-dimmed={filter && item.tone !== filter ? "true" : undefined}
                aria-expanded={isOpen}
                aria-label={`${item.title}, ${TONES.find((t) => t.id === item.tone)!.label}`}
                onClick={() => (pinned === item.n ? setPinned(null) : go(item.n))}
                onKeyDown={(e) => onKeyDown(e, item.n)}
              >
                {item.n}
              </button>

              {isOpen && (
                <div
                  className={s.card}
                  data-align={col <= 3 ? "left" : col >= 6 ? "right" : "center"}
                  data-place={row < 6 ? "below" : "above"}
                >
                  {item.picture && <img src={src(item)} alt={item.picture.caption} />}
                  <div className={s.text}>
                    <b>{item.title}</b>
                    <p>{item.what}</p>
                    <Status item={item} />
                    <PhotoCredit item={item} />
                  </div>
                  <div className={s.steps}>
                    <button type="button" onClick={() => go(item.n - 1)} disabled={item.n === 1}>
                      Previous
                    </button>
                    <span>
                      {item.n} of {list.length}
                    </span>
                    <button type="button" onClick={() => go(item.n + 1)} disabled={item.n === list.length}>
                      Next
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
