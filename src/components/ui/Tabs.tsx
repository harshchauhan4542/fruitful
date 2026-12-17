"use client";

import { Children, useEffect, useId, useRef, useState, type ReactNode } from "react";

export interface TabDef {
  id: string;
  label: string;
  /** Small marker shown next to the label, e.g. a warning count. */
  badge?: string;
  tone?: "alert";
}

/**
 * Accessible tabs (WAI-ARIA pattern). Every panel is rendered into the HTML, so content stays
 * indexable and printable; only the active one is shown. The active tab follows the URL hash.
 */
export function Tabs({ tabs, children, sticky = true }: { tabs: TabDef[]; children: ReactNode; sticky?: boolean }) {
  const base = useId();
  const [active, setActive] = useState(tabs[0].id);
  const listRef = useRef<HTMLDivElement>(null);
  const panels = Children.toArray(children);

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (tabs.some((t) => t.id === h)) setActive(h);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [tabs]);

  function select(id: string, focus = false) {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
    if (focus) document.getElementById(`${base}-tab-${id}`)?.focus();
  }

  function onKey(e: React.KeyboardEvent) {
    const i = tabs.findIndex((t) => t.id === active);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
    if (next == null) return;
    e.preventDefault();
    select(tabs[(next + tabs.length) % tabs.length].id, true);
  }

  return (
    <div>
      <div className={`${sticky ? "sticky top-[4.25rem] z-20" : ""} bg-paper/95 backdrop-blur border-b border-rule`}>
        <div
          ref={listRef}
          role="tablist"
          aria-label="Sections"
          onKeyDown={onKey}
          className="mx-auto max-w-[80rem] px-5 md:px-10 flex gap-1 overflow-x-auto no-scrollbar"
        >
          {tabs.map((t) => {
            const on = t.id === active;
            return (
              <button
                key={t.id}
                id={`${base}-tab-${t.id}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls={`${base}-panel-${t.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => select(t.id)}
                className={`relative whitespace-nowrap px-4 py-4 text-[0.975rem] font-semibold transition-colors ${
                  on ? "text-forest-2" : "text-ink-2 hover:text-ink"
                }`}
              >
                {t.label}
                {t.badge && (
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${t.tone === "alert" ? "bg-alert-tint text-alert" : "bg-mist text-forest"}`}>{t.badge}</span>
                )}
                {on && <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-full bg-forest-2" aria-hidden />}
              </button>
            );
          })}
        </div>
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.id}
          id={`${base}-panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${t.id}`}
          tabIndex={0}
          hidden={t.id !== active}
          className="focus-visible:outline-none"
        >
          {panels[i]}
        </div>
      ))}
    </div>
  );
}
