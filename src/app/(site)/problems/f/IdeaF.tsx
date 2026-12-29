"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import site from "../../day.module.css";
import { Details, Filters, Intro, statusWord, type Filter } from "../_ideas/board";
import { famous } from "../_ideas/famous";
import type { Item } from "../_ideas/items";
import { count, FIELDS, Heading, Ideas } from "../_ideas/parts";
import { plain, slug, usePlace } from "../_ideas/place";
import s from "./f.module.css";

const matches = (item: Item, query: string) => {
  const text = plain([item.title, item.what, item.field, ...item.by.map((b) => `${b.name} ${b.with ?? ""}`)].join(" "));
  return query.split(" ").every((word) => text.includes(word));
};

export function IdeaF({ items }: { items: Item[] }) {
  const place = usePlace();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const top = useRef<HTMLDivElement | null>(null);
  const details = useRef<HTMLDivElement | null>(null);

  const query = plain(search);
  const field = FIELDS.find((f) => f.id === place.board);
  const board = query
    ? items.filter((i) => matches(i, query))
    : field
      ? items.filter((i) => i.field === field.id)
      : famous(items);
  const problems = field && !query && filter !== "all" ? board.filter((i) => i.tone === filter) : board;

  useEffect(() => {
    if (place.open) details.current?.scrollIntoView({ block: "nearest" });
  }, [place.open]);

  const reset = () => {
    setFilter("all");
    setSearch("");
  };

  const show = (id: string) => {
    reset();
    // Swapping subjects replaces the step, so Back always leads to the famous ones.
    if (id !== place.board || place.open) place.go(id, "", place.board || place.open ? "replace" : "push");
  };

  return (
    <main className={site.page}>
      <Heading />
      <Ideas current="f" />
      <Intro items={items} />

      <div ref={top} className={s.subjects} role="group" aria-label="Subject">
        {[{ id: "", label: "Famous" }, ...FIELDS].map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={!query && f.id === (field?.id ?? "")}
            onClick={() => show(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <input
        type="search"
        className={s.search}
        placeholder={`Search all ${items.length} problems`}
        aria-label={`Search all ${items.length} problems`}
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          if (place.open) place.go(place.board, "", "replace");
        }}
      />

      <p className={s.note} aria-live="polite">
        {query
          ? `${problems.length} of ${items.length} problems match`
          : field
            ? `${field.label}: ${count(board, "solved")} of ${board.length} solved`
            : `${problems.length} famous problems from every subject`}
      </p>
      {field && !query && (
        <div className={s.filters}>
          <Filters
            of={board}
            current={filter}
            onPick={(id) => {
              setFilter(id);
              if (place.open) place.go(place.board, "", "replace");
            }}
          />
        </div>
      )}

      <div className={s.board}>
        {problems.map((item) => {
          const isOpen = place.open === slug(item);
          return (
            <Fragment key={item.id}>
              <button
                type="button"
                className={s.tile}
                data-tone={item.tone}
                aria-expanded={isOpen}
                onClick={() =>
                  isOpen ? place.back(place.board) : place.go(place.board, slug(item), place.open ? "replace" : "push")
                }
              >
                <b>{item.title}</b>
                <span>{statusWord(item)}</span>
              </button>
              {isOpen && (
                <div ref={details} className={s.open}>
                  <Details item={item} onClose={() => place.back(place.board)} />
                </div>
              )}
            </Fragment>
          );
        })}
      </div>

      {!query && !field && (
        <div className={s.rest}>
          <p>See all {items.length} by subject</p>
          <div className={s.subjects}>
            {FIELDS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  show(f.id);
                  top.current?.scrollIntoView();
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
