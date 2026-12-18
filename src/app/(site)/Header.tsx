"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import s from "./day.module.css";

const TABS = [
  { href: "/", label: "Today", match: (p: string) => p === "/" || p.startsWith("/day/") },
  { href: "/problems", label: "Open problems", match: (p: string) => p === "/problems" },
  { href: "/singularity", label: "Singularity Index", match: (p: string) => p === "/singularity" },
] as const;

export function Header() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Warm all top-level tabs up front — on mobile `.tabs` is display:none and `.mobileNav`
  // isn't mounted until tapped, so Link's viewport IntersectionObserver never prefetches them.
  useEffect(() => {
    for (const t of TABS) {
      if (!t.match(pathname)) router.prefetch(t.href);
    }
  }, [pathname, router]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !headerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <header className={s.header} ref={headerRef}>
      <div className={s.top}>
        <Link
          href="/"
          prefetch={true}
          className={s.name}
          onClick={() => {
            if (pathname === "/") setOpen(false);
          }}
        >
          <img src="/logo.png" alt="" width={24} height={24} className={s.brandMark} />
          <span>Today in AI</span>
        </Link>
        <nav className={s.tabs} aria-label="Primary">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} prefetch={true} aria-current={t.match(pathname) ? "page" : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className={s.menuBtn}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            {open ? (
              <>
                <line x1="4.5" y1="4.5" x2="15.5" y2="15.5" />
                <line x1="15.5" y1="4.5" x2="4.5" y2="15.5" />
              </>
            ) : (
              <>
                <line x1="3" y1="6.5" x2="17" y2="6.5" />
                <line x1="3" y1="13.5" x2="17" y2="13.5" />
              </>
            )}
          </svg>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" className={s.mobileNav} aria-label="Primary">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              prefetch={true}
              aria-current={t.match(pathname) ? "page" : undefined}
              onClick={() => {
                if (t.match(pathname)) setOpen(false);
              }}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
