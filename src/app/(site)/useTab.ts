"use client";

import { useEffect, useState } from "react";

/** A tab kept in the URL's hash (`#coding`), so other pages can link straight to it. */
export function useTab<T extends string>(ids: readonly T[], first: T) {
  const [tab, setTab] = useState(first);
  const key = ids.join("\n");
  useEffect(() => {
    const read = () => {
      const id = key.split("\n").find((i) => i.toLowerCase() === decodeURIComponent(location.hash.slice(1)));
      if (id) setTab(id as T);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [key]);
  const pick = (id: T) => {
    setTab(id);
    history.replaceState(history.state, "", `#${id.toLowerCase()}`);
  };
  return [tab, pick] as const;
}
