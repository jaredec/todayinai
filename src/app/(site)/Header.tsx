"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./day.module.css";

const TABS = [
  { href: "/", label: "Today", match: (p: string) => !p.startsWith("/problems") },
  { href: "/problems", label: "Open problems", match: (p: string) => p.startsWith("/problems") },
] as const;

export function Header() {
  const pathname = usePathname() || "/";
  return (
    <header className={s.header}>
      <div className={s.top}>
        <Link href="/" prefetch={true} className={s.name}>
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
      </div>
    </header>
  );
}
