"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Thread } from "@/lib/today";
import { Chevron } from "./icons";
import { Source } from "./Source";
import s from "./today.module.css";

const EVERY_MS = 7000;

/**
 * The day's top stories one at a time, each its headline, what happened and its source, all as tall as the longest.
 * It moves on by itself, pausing while hovered or focused and for anyone who prefers reduced motion; swipe or drag
 * it, or use the dots and arrows. A story from an earlier day shows its date.
 */
export function Stories({ stories, date }: { stories: Thread[]; date: string }) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean }>(null);
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: ((i + stories.length) % stories.length) * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    if (held || stories.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = setTimeout(() => {
      if (!document.hidden) go(at + 1);
    }, EVERY_MS);
    return () => clearTimeout(next);
  });

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.dataset.dragging = "true";
    }
    if (d.moved) e.currentTarget.scrollLeft = d.left - dx;
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    const el = e.currentTarget;
    delete el.dataset.dragging;
    const dx = e.clientX - d.x;
    const from = Math.round(d.left / el.clientWidth);
    const to = Math.min(stories.length - 1, Math.max(0, dx < -40 ? from + 1 : dx > 40 ? from - 1 : from));
    el.scrollTo({ left: to * el.clientWidth, behavior: "smooth" });
    const stop = (c: MouseEvent) => c.preventDefault();
    el.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => el.removeEventListener("click", stop, { capture: true }), 0);
  };

  return (
    <div
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
    >
      <div
        className={s.slides}
        ref={track}
        aria-roledescription="carousel"
        aria-label="Top stories"
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {stories.map((t, i) => (
          <article key={t.latest.why} className={s.top} aria-roledescription="slide" aria-hidden={i !== at}>
            {t.latest.image && (
              <a className={s.photo} href={t.latest.image.src} target="_blank" rel="noopener noreferrer">
                <img
                  src={t.latest.image.src}
                  alt={t.latest.image.alt}
                  data-mark={t.latest.image.mark || undefined}
                  draggable={false}
                />
              </a>
            )}
            <h2>{t.latest.headline ?? t.title}</h2>
            <p>
              {t.latest.why} <Source update={t.latest} dated={t.latest.date !== date} />
            </p>
          </article>
        ))}
      </div>
      {stories.length > 1 && (
        <div className={s.controls}>
          <div className={s.dots}>
            {stories.map((t, i) => (
              <button
                key={t.latest.why}
                type="button"
                aria-label={`Story ${i + 1}`}
                aria-current={i === at}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <div className={s.step}>
            <button type="button" aria-label="Previous story" onClick={() => go(at - 1)}>
              <Chevron left />
            </button>
            <button type="button" aria-label="Next story" onClick={() => go(at + 1)}>
              <Chevron />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
