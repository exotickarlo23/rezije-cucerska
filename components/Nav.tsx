"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Pregled" },
  { href: "/racuni", label: "Računi" },
  { href: "/trend", label: "Trend" },
  { href: "/godina", label: "Godina" },
  { href: "/pruzatelji", label: "Pružatelji" },
];

export function Nav() {
  const path = usePathname();
  if (path === "/prijava" || path.startsWith("/plati") || path.startsWith("/racun/")) return null;
  return (
    <nav className="-mx-1 flex gap-1 overflow-x-auto text-sm">
      {LINKS.map((l) => {
        const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 transition-colors ${
              active ? "bg-ink text-paper" : "text-muted hover:bg-line/60 hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
