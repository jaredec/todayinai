"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Feat } from "@/lib/feats";
import s from "./one.module.css";

/** Stays at the top and takes the color of whichever story is under it. */
export function Bar({ first }: { first: Feat["color"] }) {
  const bar = useRef<HTMLElement>(null);
  const seen = useRef(new Set<Element>());

  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const at = current();
      if (!at || !bar.current) return;
      const bg = at.style.getPropertyValue("--bg");
      bar.current.style.setProperty("--bg", bg);
      bar.current.dataset.ink = at.dataset.ink;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(paint);
    };
    paint();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  function surprise() {
    const at = current();
    const past = stories().slice(1);
    if (past.every((x) => x === at || seen.current.has(x))) seen.current.clear();
    const left = past.filter((x) => x !== at && !seen.current.has(x));
    const next = left[Math.floor(Math.random() * left.length)];
    if (!next) return;
    seen.current.add(next);
    next.querySelector("img")?.setAttribute("loading", "eager");
    next.scrollIntoView({ behavior: glide() });
    next.focus({ preventScroll: true });
  }

  return (
    <header ref={bar} className={s.bar} data-ink={first.ink} style={{ "--bg": first.bg } as CSSProperties}>
      <ToTop className={s.name}>Today in AI</ToTop>
      <button type="button" onClick={surprise}>
        Surprise me
      </button>
    </header>
  );
}

/** The front page is the only page, so its link has to scroll rather than navigate. */
export function ToTop({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <Link href="/" className={className} onClick={() => scrollTo({ top: 0, behavior: glide() })}>
      {children}
    </Link>
  );
}

const glide = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
const stories = () => [...document.querySelectorAll<HTMLElement>("article[data-ink]")];
const current = () => stories().findLast((x) => x.getBoundingClientRect().top <= 60);
