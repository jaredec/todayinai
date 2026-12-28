"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./two.module.css";

/** Crosses its words out once the reader has had a moment with them. */
export function Strike({ children }: { children: ReactNode }) {
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    const at = el.current!;
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        at.dataset.struck = "";
        watch.disconnect();
      },
      { rootMargin: "0px 0px -38% 0px" },
    );
    watch.observe(at);
    return () => watch.disconnect();
  }, []);
  return (
    <s ref={el} className={s.strike}>
      {children}
    </s>
  );
}
