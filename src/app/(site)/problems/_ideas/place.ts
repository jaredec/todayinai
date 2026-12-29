import { useCallback, useSyncExternalStore } from "react";
import type { Item } from "./items";

const MOVED = "problems-moved";

const subscribe = (moved: () => void) => {
  for (const e of ["popstate", "hashchange", MOVED]) window.addEventListener(e, moved);
  return () => {
    for (const e of ["popstate", "hashchange", MOVED]) window.removeEventListener(e, moved);
  };
};

export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .toLowerCase()
    .trim();

export const slug = (item: Item) => plain(item.title).replaceAll(" ", "-");

/** Which board is up and which problem is open, kept in the address so the phone's Back button undoes one step. */
export function usePlace() {
  const hash = useSyncExternalStore(
    subscribe,
    () => decodeURIComponent(window.location.hash.slice(1)),
    () => "",
  );
  const [board = "", open = ""] = hash.split("/");

  const go = useCallback((nextBoard: string, nextOpen = "", how: "push" | "replace" = "push") => {
    const next = nextBoard || nextOpen ? `#${nextBoard}${nextOpen && `/${nextOpen}`}` : window.location.pathname;
    if (how === "push") window.history.pushState({ stepped: true }, "", next);
    else window.history.replaceState(window.history.state, "", next);
    window.dispatchEvent(new Event(MOVED));
  }, []);

  /** Undo the step that got here, or go to `to` when the visitor landed here from a link. */
  const back = useCallback(
    (to = "") => {
      if (window.history.state?.stepped) window.history.back();
      else go(to, "", "replace");
    },
    [go],
  );

  return { board, open, go, back };
}
