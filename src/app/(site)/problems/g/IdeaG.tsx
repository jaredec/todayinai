"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { FIELD_COLORS } from "@/lib/logos";
import { Details, Filters, Intro, statusWord, type Filter } from "../_ideas/board";
import type { Item } from "../_ideas/items";
import { count, FIELDS, Heading, Ideas, type FieldId } from "../_ideas/parts";
import { slug, usePlace } from "../_ideas/place";
import { TILES } from "./tiles";
import s from "./g.module.css";

const colorOf = (field: FieldId) => ({ "--field": FIELD_COLORS[field] }) as CSSProperties;

export function IdeaG({ items }: { items: Item[] }) {
  const place = usePlace();
  const [filter, setFilter] = useState<Filter>("all");
  const dialog = useRef<HTMLDialogElement | null>(null);
  const posterScroll = useRef(0);

  const field = FIELDS.find((f) => f.id === place.board);
  const open = items.find((i) => slug(i) === place.open);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  const subject = field?.id;
  const was = useRef(subject);
  useLayoutEffect(() => {
    if (was.current === subject) return;
    was.current = subject;
    window.scrollTo(0, subject ? 0 : posterScroll.current);
  }, [subject]);

  const tile = (item: Item, name = item.title) => (
    <button
      key={item.id}
      type="button"
      className={s.tile}
      data-tone={item.tone}
      onClick={() => place.go(place.board, slug(item))}
    >
      <b>{name}</b>
      <span>{statusWord(item)}</span>
    </button>
  );

  const of = items.filter((i) => i.field === subject);
  const filtered = filter === "all" ? of : of.filter((i) => i.tone === filter);

  return (
    <main className={s.poster}>
      <Heading />
      <Ideas current="g" />
      <Intro items={items} />

      {field ? (
        <section style={colorOf(field.id)}>
          <button type="button" className={s.button} onClick={() => place.back()}>
            Back to all subjects
          </button>
          <div className={s.head}>
            <h2>{field.label}</h2>
            <p>
              {count(of, "solved")} of {of.length} solved
            </p>
          </div>
          <div className={s.filters}>
            <Filters of={of} current={filter} onPick={setFilter} />
          </div>
          <div className={s.full}>{filtered.map((i) => tile(i))}</div>
        </section>
      ) : (
        <div className={s.panels}>
          {FIELDS.map((f) => {
            const inField = items.filter((i) => i.field === f.id);
            return (
              <section key={f.id} className={s.panel} style={colorOf(f.id)}>
                <div className={s.head}>
                  <h2>{f.label}</h2>
                  <p>
                    {count(inField, "solved")} of {inField.length} solved
                  </p>
                </div>
                <div className={s.tiles}>
                  {TILES[f.id].map(([title, name]) =>
                    tile(
                      inField.find((i) => i.title === title)!,
                      name,
                    ),
                  )}
                </div>
                <button
                  type="button"
                  className={s.button}
                  aria-label={`See all ${inField.length} ${f.label.toLowerCase()} problems`}
                  onClick={() => {
                    posterScroll.current = window.scrollY;
                    setFilter("all");
                    place.go(f.id);
                  }}
                >
                  See all {inField.length}
                </button>
              </section>
            );
          })}
        </div>
      )}

      {open && (
        <dialog
          ref={dialog}
          className={s.dialog}
          aria-labelledby="problem"
          onCancel={(e) => {
            e.preventDefault();
            place.back(place.board);
          }}
          onClick={(e) => e.target === e.currentTarget && place.back(place.board)}
        >
          <div className={s.inside}>
            <Details item={open} onClose={() => place.back(place.board)} />
          </div>
        </dialog>
      )}
    </main>
  );
}
