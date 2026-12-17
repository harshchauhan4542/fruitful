"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { RegionSelect } from "./RegionSelect";
import { useFavourites, useShoppingList } from "@/lib/store";

const NAV = [
  { href: "/fruits", label: "Fruits" },
  { href: "/goals", label: "Find my fruit" },
  { href: "/snacks", label: "Snack swaps" },
  { href: "/compare", label: "Compare" },
  { href: "/seasonal", label: "In season" },
  { href: "/learn", label: "Learn" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const path = usePathname();
  // The menu belongs to the page it was opened on, so it closes itself on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const { favs } = useFavourites();
  const { items } = useShoppingList();
  const saved = favs.length + items.filter((i) => !i.done).length;

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur-md">
      <div className="mx-auto max-w-[80rem] px-5 md:px-10 flex items-center gap-6 h-[4.25rem]">
        <Link href="/" className="flex items-center gap-2 text-forest" aria-label="Fruitful, home">
          <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="15" fill="#5fd08a" />
            <circle cx="16" cy="16" r="11.5" fill="#f4f8f1" />
            <path d="M16 6v20M7.3 11l17.4 10M7.3 21l17.4-10" stroke="#9fd9b2" strokeWidth="1.4" />
            <circle cx="16" cy="16" r="2.2" fill="#1c7a49" />
          </svg>
          <span className="display text-[1.7rem] leading-none">Fruitful</span>
        </Link>
        <nav aria-label="Main" className="hidden lg:flex items-center gap-1 text-[0.95rem] font-medium">
          {NAV.map((n) => {
            const active = path === n.href || path.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 transition-colors ${active ? "bg-mist text-forest font-semibold" : "text-ink-2 hover:text-ink hover:bg-parchment"}`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <div className="hidden sm:block">
            <RegionSelect compact />
          </div>
          <Link href="/saved" className="text-[0.95rem] font-medium flex items-center gap-1.5 rounded-full px-3 py-2 hover:bg-parchment" aria-label={`Saved items: ${saved}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 3h12v18l-6-4-6 4z" />
            </svg>
            <span>Saved</span>
            {saved > 0 && <span className="tnum text-xs bg-forest-2 text-paper rounded-full px-1.5 py-0.5">{saved}</span>}
          </Link>
          <button
            type="button"
            className="lg:hidden p-2 -mr-2"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpenOn(open ? null : path)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.8">
              {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="lg:hidden border-t border-rule bg-paper">
          <ul className="mx-auto max-w-[80rem] px-5 py-4 grid gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} onClick={() => setOpenOn(null)} className="block rounded-xl px-3 py-3 text-xl font-semibold hover:bg-parchment aria-[current=page]:bg-mist aria-[current=page]:text-forest" aria-current={path.startsWith(n.href) ? "page" : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="pt-4 sm:hidden">
              <RegionSelect />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
