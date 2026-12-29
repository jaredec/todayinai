"use client";

import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type SyntheticEvent } from "react";
import { FIELD_COLORS } from "@/lib/logos";
import site from "../../day.module.css";
import { famous } from "../_ideas/famous";
import type { Item } from "../_ideas/items";
import { count, FIELDS, Heading, Ideas, PhotoCredit, src, Status, TONES, type FieldId } from "../_ideas/parts";
import list from "../c/c.module.css";
import old from "../problems.module.css";
import s from "./d.module.css";

type Tab = "famous" | FieldId;

const FIRST = 30;
const TABS: { id: Tab; label: string }[] = [{ id: "famous", label: "Famous" }, ...FIELDS];

const colorOf = (field: Item["field"]) => ({ "--field": FIELD_COLORS[field] }) as CSSProperties;
const toneLabel = (item: Item) => (item.disproved ? "Disproved" : TONES.find((t) => t.id === item.tone)!.label);

type Tip = { item: Item; left: number; top: number; shift: number };

const Grids = memo(function Grids({
  items,
  onField,
  onPick,
}: {
  items: Item[];
  onField: (id: FieldId) => void;
  onPick: (item: Item) => void;
}) {
  const [tip, setTip] = useState<Tip | null>(null);
  const box = useRef<HTMLDivElement | null>(null);

  const show = (e: SyntheticEvent) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-id]");
    const item = cell && items.find((i) => i.id === cell.dataset.id);
    if (!item) return setTip(null);
    const from = box.current!.getBoundingClientRect();
    const at = cell.getBoundingClientRect();
    const left = at.left + at.width / 2 - from.left;
    setTip({ item, left, top: at.top - from.top, shift: (left / from.width) * 100 });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const cells = [...e.currentTarget.children] as HTMLElement[];
    const cols = getComputedStyle(e.currentTarget).gridTemplateColumns.split(" ").length;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (!step) return;
    e.preventDefault();
    cells[cells.indexOf(document.activeElement as HTMLElement) + step]?.focus();
  };

  return (
    <div
      ref={box}
      className={s.grids}
      onPointerOver={(e) => e.pointerType === "mouse" && show(e)}
      onPointerLeave={() => setTip(null)}
      onFocus={(e) => e.target.matches(":focus-visible") && show(e)}
      onBlur={() => setTip(null)}
    >
      {FIELDS.map((f) => {
        const of = items.filter((i) => i.field === f.id);
        return (
          <div key={f.id} className={s.field} style={colorOf(f.id)}>
            <button type="button" className={s.label} onClick={() => onField(f.id)}>
              <span>{f.label}</span>
              <span aria-label={`${count(of, "solved")} of ${of.length} solved`}>{count(of, "solved")}</span>
            </button>
            <div className={s.cells} role="group" aria-label={f.label} onKeyDown={onKeyDown}>
              {of.map((i) => (
                <button
                  key={i.id}
                  type="button"
                  data-id={i.id}
                  data-tone={i.tone}
                  tabIndex={i.n === 1 ? 0 : -1}
                  aria-label={`${i.title}, ${toneLabel(i)}`}
                  onClick={() => {
                    setTip(null);
                    onPick(i);
                  }}
                />
              ))}
            </div>
          </div>
        );
      })}
      {tip && (
        <div className={s.tip} style={{ left: tip.left, top: tip.top, transform: `translate(-${tip.shift}%, -100%)` }}>
          <b>{tip.item.title}</b> {toneLabel(tip.item)}
        </div>
      )}
    </div>
  );
});

export function IdeaD({ items }: { items: Item[] }) {
  const [tab, setTab] = useState<Tab>("famous");
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<{ item: Item } | null>(null);
  const top = useRef<HTMLDivElement | null>(null);
  const tabs = useRef<HTMLDivElement | null>(null);
  const row = useRef<HTMLLIElement | null>(null);

  const problems = tab === "famous" ? famous(items) : items.filter((i) => i.field === tab);
  const shown = all || tab === "famous" ? problems : problems.slice(0, FIRST);

  const show = useCallback((id: Tab) => {
    setTab(id);
    setAll(false);
    setOpen(null);
    setPicked(null);
  }, []);

  useEffect(() => {
    if (picked) row.current?.scrollIntoView({ block: "start" });
  }, [picked]);

  const pick = useCallback(
    (item: Item) => {
      setTab((cur) => (cur === "famous" && famous(items).includes(item) ? cur : (item.field as FieldId)));
      setAll(true);
      setOpen(null);
      setPicked({ item });
    },
    [items],
  );
  const toField = useCallback(
    (id: FieldId) => {
      show(id);
      tabs.current?.scrollIntoView({ block: "start" });
    },
    [show],
  );

  return (
    <main className={site.page}>
      <Heading />
      <Ideas current="d" />

      <div ref={top} className={s.legend}>
        <span>
          {TONES.map((t) => (
            <span key={t.id}>
              <i data-tone={t.id} aria-hidden="true" />
              {t.label}
            </span>
          ))}
        </span>
        <span>
          {count(items, "solved")} of {items.length} solved
        </span>
      </div>

      <Grids items={items} onField={toField} onPick={pick} />

      <div ref={tabs} className={`${old.subtabs} ${s.tabs}`} role="tablist" aria-label="Field">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === tab}
            data-label={t.label}
            onClick={() => show(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ol className={`${list.list} ${s.list}`}>
        {shown.map((item) => {
          const isOpen = open === item.id;
          const isPicked = picked?.item.id === item.id;
          return (
            <li
              key={item.id}
              ref={isPicked ? row : undefined}
              style={colorOf(item.field)}
              data-picked={isPicked || undefined}
            >
              <button
                type="button"
                className={list.thumb}
                disabled={!item.picture}
                aria-expanded={item.picture ? isOpen : undefined}
                aria-label={item.picture ? `Picture for ${item.title}` : undefined}
                onClick={() => setOpen(isOpen ? null : item.id)}
              >
                {item.picture ? (
                  <img src={src(item)} alt="" loading="lazy" className={s.photo} />
                ) : (
                  <span className={s.number} data-tone={item.tone}>
                    {item.n}
                  </span>
                )}
              </button>
              <div className={`${list.text} ${s.text}`}>
                <b>{item.title}</b>
                <p>{item.what}</p>
                <Status item={item} />
                {isPicked && (
                  <button
                    type="button"
                    className={s.back}
                    onClick={() => {
                      setPicked(null);
                      top.current?.scrollIntoView({ block: "center" });
                    }}
                  >
                    Back to the grid
                  </button>
                )}
              </div>
              {isOpen && (
                <figure className={list.large}>
                  <img src={src(item)} alt={item.picture!.caption} />
                  <figcaption>
                    <PhotoCredit item={item} />
                  </figcaption>
                </figure>
              )}
            </li>
          );
        })}
      </ol>
      {problems.length > shown.length && (
        <button type="button" className={list.more} onClick={() => setAll(true)}>
          Show all {problems.length}
        </button>
      )}
    </main>
  );
}
