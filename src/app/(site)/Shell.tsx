"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Star } from "@/components/Star";
import { MenuIcon } from "./icons";
import s from "./today.module.css";

const PAGES = [
  { href: "/", label: "Today" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/breakthroughs", label: "Breakthroughs" },
  { href: "/problems", label: "Open problems" },
] as const;

/**
 * The mark and the pages across the top, then any full-width strip the page adds (`top`), then the page: with its
 * sidebar (`side`) beside it on wide screens and below it on narrow ones, or else in one centered column; on phones
 * the pages move to a menu.
 */
export function Shell({ top, side, children }: { top?: ReactNode; side?: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const bar = useRef<HTMLElement>(null);

  // The first site's links pointed at /#breakthroughs and /#problems.
  useEffect(() => {
    const old = PAGES.find((p) => p.href !== "/" && `#${p.href.slice(1)}` === location.hash);
    if (old) router.replace(old.href);
  }, [router]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !bar.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menu]);

  return (
    <div className={s.page}>
      <header className={s.bar} ref={bar}>
        <div className={s.inner}>
          <Link href="/" className={s.brand}>
            <span aria-hidden="true">
              <Star className={s.logo} />
            </span>
            Today in AI
          </Link>
          <nav className={s.nav} data-open={menu}>
            {PAGES.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                aria-current={p.href === pathname ? "page" : undefined}
                onClick={() => setMenu(false)}
              >
                {p.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            className={s.menu}
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <MenuIcon />
          </button>
        </div>
      </header>
      {top}
      <div className={s.body}>
        <main className={s.main}>
          {side ? (
            <div className={s.front}>
              <div>{children}</div>
              {side}
            </div>
          ) : (
            <div className={s.narrow}>{children}</div>
          )}
        </main>
      </div>
    </div>
  );
}
