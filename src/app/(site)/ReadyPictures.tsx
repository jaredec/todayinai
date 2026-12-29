"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

/** Held for the life of the tab, since the browser may drop a picture nothing points to. */
let ready: HTMLImageElement[] = [];

/** On any page but Today, loads the pictures Today opens with once the page has loaded, so switching to it shows them at once. */
export function ReadyPictures({ srcs }: { srcs: string[] }) {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/" || ready.length) return;
    const load = () => {
      const onScreen = window.innerWidth > 560 ? srcs : srcs.slice(0, 3);
      ready = onScreen.map((src) => Object.assign(new Image(), { fetchPriority: "low", src }));
    };
    if (document.readyState === "complete") return load();
    window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, [pathname, srcs]);

  // A lazy picture waits until after the first paint even when it's already here.
  useLayoutEffect(() => {
    if (pathname !== "/") return;
    for (const { src } of ready)
      for (const img of document.querySelectorAll<HTMLImageElement>("main img[loading=lazy]"))
        if (img.src === src) img.loading = "eager";
  }, [pathname]);

  return null;
}
