"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./day.module.css";

const TABS = [
  { href: "/", label: "Today", match: (p: string) => p === "/" || p.startsWith("/day/") },
  { href: "/problems", label: "Open problems", match: (p: string) => p === "/problems" },
  { href: "/index", label: "Singularity Index", match: (p: string) => p === "/index" },
] as const;

export function Header() {
  const pathname = usePathname() || "/";

  return (
    <header className={s.header}>
      <div className={s.top}>
        <Link href="/" className={s.name}>
          Today in AI
        </Link>
        <nav className={s.tabs} aria-label="Primary">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} aria-current={t.match(pathname) ? "page" : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
