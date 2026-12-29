"use client";

import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { FIELD_COLORS } from "@/lib/logos";
import site from "../../day.module.css";
import { famous } from "../_ideas/famous";
import type { Item } from "../_ideas/items";
import { count, Credits, day, FIELDS, Heading, Ideas, TONES, type FieldId } from "../_ideas/parts";
import s from "./e.module.css";

type Tab = "famous" | FieldId;
type Tip = { item: Item; left: number; top: number; shift: number; touch: boolean };

const FIRST = 30;

const toneLabel = (item: Item) => (item.disproved ? "Disproved" : TONES.find((t) => t.id === item.tone)!.label);

const columns = (cells: Element) => getComputedStyle(cells).gridTemplateColumns.split(" ").length;

/** The square closest to a point, since on a phone a finger covers several. */
function nearest(box: HTMLElement, x: number, y: number) {
  const away = (el: Element) => {
    const r = el.getBoundingClientRect();
    return Math.max(r.top - y, y - r.bottom, 0);
  };
  const cells = [...box.querySelectorAll("[role=group]")].reduce((a, b) => (away(b) < away(a) ? b : a));
  const r = cells.getBoundingClientRect();
  const cols = columns(cells);
  const size = r.width / cols;
  const at = (offset: number, n: number) => Math.min(n - 1, Math.max(0, Math.floor(offset / size)));
  const rows = Math.ceil(cells.children.length / cols);
  return cells.children[Math.min(cells.children.length - 1, at(y - r.top, rows) * cols + at(x - r.left, cols))];
}

const Grids = memo(function Grids({
  items,
  tab,
  onTab,
  onPick,
}: {
  items: Item[];
  tab: Tab;
  onTab: (id: Tab) => void;
  onPick: (item: Item) => void;
}) {
  const [tip, setTip] = useState<Tip | null>(null);
  const box = useRef<HTMLDivElement | null>(null);
  const touching = useRef(false);

  const show = (cell: Element | null, touch: boolean) => {
    const item = cell && items.find((i) => i.id === (cell as HTMLElement).dataset.id);
    if (!item) return setTip(null);
    const from = box.current!.getBoundingClientRect();
    const at = cell.getBoundingClientRect();
    const left = at.left + at.width / 2 - from.left;
    setTip({ item, left, top: at.top - from.top, shift: (left / from.width) * 100, touch });
  };

  const onTouch = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse") return;
    show(nearest(box.current!, e.clientX, e.clientY), true);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const cols = columns(e.currentTarget);
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (!step) return;
    e.preventDefault();
    const cells = [...e.currentTarget.children] as HTMLElement[];
    cells[cells.indexOf(document.activeElement as HTMLElement) + step]?.focus();
  };

  useEffect(() => {
    const away = (e: globalThis.PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setTip(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const label = (id: Tab, text: string) => (
    <button
      type="button"
      aria-pressed={id === tab}
      className={s.label}
      onClick={() => {
        setTip(null);
        onTab(id);
      }}
    >
      {text}
    </button>
  );

  return (
    <div
      ref={box}
      className={s.grids}
      onPointerLeave={(e) => e.pointerType === "mouse" && setTip(null)}
    >
      <div className={s.field}>
        {label("famous", "Famous")}
        <span className={s.count}>
          {count(items, "solved")} of all {items.length} solved
        </span>
      </div>
      {FIELDS.map((f) => (
        <div key={f.id} className={s.field} style={{ "--field": FIELD_COLORS[f.id] } as CSSProperties}>
          {label(f.id, f.label)}
          <div
            className={s.cells}
            role="group"
            aria-label={f.label}
            onKeyDown={onKeyDown}
            onPointerOver={(e) => e.pointerType === "mouse" && show((e.target as Element).closest("[data-id]"), false)}
            onPointerDown={(e) => {
              touching.current = e.pointerType !== "mouse";
              onTouch(e);
            }}
            onPointerMove={onTouch}
            onPointerCancel={() => setTip(null)}
            onFocus={(e) => e.target.matches(":focus-visible") && show(e.target, false)}
          >
            {items
              .filter((i) => i.field === f.id)
              .map((i) => (
                <button
                  key={i.id}
                  type="button"
                  data-id={i.id}
                  data-tone={i.tone}
                  data-on={tip?.item === i || undefined}
                  tabIndex={i.n === 1 ? 0 : -1}
                  aria-label={`${i.title}, ${toneLabel(i)}`}
                  onClick={(e) => {
                    if (touching.current && e.detail > 0) return;
                    setTip(null);
                    onPick(i);
                  }}
                />
              ))}
          </div>
        </div>
      ))}
      {tip && (
        <button
          type="button"
          tabIndex={-1}
          className={s.tip}
          data-touch={tip.touch || undefined}
          style={{ left: tip.left, top: tip.top, transform: `translate(-${tip.shift}%, -100%)` }}
          onClick={() => {
            setTip(null);
            onPick(tip.item);
          }}
        >
          <b>{tip.item.title}</b> {toneLabel(tip.item)}
        </button>
      )}
    </div>
  );
});

function Result({ item }: { item: Item }) {
  if (item.tone === "open") return null;
  return (
    <span className={s.result}>
      {item.tone === "unconfirmed" ? "Unconfirmed · " : item.disproved ? "Disproved by " : "Solved by "}
      <Credits item={item} />
      {item.date && ` · ${day(item.date)}`}
    </span>
  );
}

export function IdeaE({ items }: { items: Item[] }) {
  const [tab, setTab] = useState<Tab>("famous");
  const [all, setAll] = useState(false);
  const [picked, setPicked] = useState<{ item: Item } | null>(null);
  const row = useRef<HTMLLIElement | null>(null);

  const problems = tab === "famous" ? famous(items) : items.filter((i) => i.field === tab);
  const shown = all || tab === "famous" ? problems : problems.slice(0, FIRST);

  useEffect(() => {
    if (picked) row.current?.scrollIntoView({ block: "start" });
  }, [picked]);

  const show = useCallback((id: Tab) => {
    setTab(id);
    setAll(false);
    setPicked(null);
  }, []);

  const pick = useCallback(
    (item: Item) => {
      setTab((cur) => (cur === "famous" && famous(items).includes(item) ? cur : (item.field as FieldId)));
      setAll(true);
      setPicked({ item });
    },
    [items],
  );

  return (
    <main className={site.page}>
      <Heading />
      <Ideas current="e" />
      <Grids items={items} tab={tab} onTab={show} onPick={pick} />

      <ol className={s.list}>
        {shown.map((item) => {
          const isPicked = picked?.item.id === item.id;
          return (
            <li key={item.id} ref={isPicked ? row : undefined} data-picked={isPicked || undefined}>
              <b>{item.title}</b> <Result item={item} />
              <p>{item.what}</p>
              {isPicked && (
                <button
                  type="button"
                  className={s.back}
                  onClick={() => {
                    setPicked(null);
                    window.scrollTo(0, 0);
                  }}
                >
                  Back to the grid
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {problems.length > shown.length && (
        <button type="button" className={s.more} onClick={() => setAll(true)}>
          Show all {problems.length}
        </button>
      )}
    </main>
  );
}
