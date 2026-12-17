"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { FavouriteButton } from "@/components/FruitActions";
import { Slice } from "@/components/ui/Slice";
import { Icon } from "@/components/ui/Icon";
import { bestFor } from "@/lib/highlights";
import { categoryLabels, fruits } from "@/lib/data";
import { fmt } from "@/lib/nutrition";
import { getRegion, isLocalNow, seasonStatus } from "@/lib/regions";
import { isHighFodmap } from "@/lib/recommend";
import { usePrefs } from "@/lib/store";
import { useCurrentMonth } from "@/lib/useNow";
import type { Category, Fruit, NutrientKey } from "@/lib/types";

const SORTS: { id: string; label: string; key?: NutrientKey; dir?: 1 | -1; unit?: string }[] = [
  { id: "name", label: "Name, A to Z" },
  { id: "energy", label: "Fewest calories", key: "energy", dir: 1, unit: "kcal" },
  { id: "fibre", label: "Most fibre", key: "fibre", dir: -1, unit: "g fibre" },
  { id: "vitC", label: "Most vitamin C", key: "vitC", dir: -1, unit: "mg vitamin C" },
  { id: "sugars", label: "Least sugar", key: "sugars", dir: 1, unit: "g sugar" },
  { id: "potassium", label: "Most potassium", key: "potassium", dir: -1, unit: "mg potassium" },
  { id: "water", label: "Most water", key: "water", dir: -1, unit: "% water" },
];

const FILTERS: { id: string; label: string; test: (f: Fruit) => boolean; note: string }[] = [
  { id: "fibre", label: "3 g+ fibre per 100 g", test: (f) => (f.nutrients.fibre ?? 0) >= 3, note: "Fibre at least 3 g per 100 g" },
  { id: "vitc", label: "30 mg+ vitamin C per 100 g", test: (f) => (f.nutrients.vitC ?? 0) >= 30, note: "Vitamin C at least 30 mg per 100 g" },
  { id: "lowsugar", label: "Under 8 g sugar per 100 g", test: (f) => f.nutrients.sugars != null && f.nutrients.sugars < 8, note: "Reported sugar below 8 g per 100 g" },
  { id: "lowfodmap", label: "Not flagged high-FODMAP", test: (f) => !isHighFodmap(f), note: "Not flagged as high in FODMAPs at a typical serve" },
];

function norm(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function Library() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [prefs] = usePrefs();
  const month = useCurrentMonth();
  const region = getRegion(prefs.region);

  const q = params.get("q") ?? "";
  const cat = (params.get("category") ?? "") as Category | "";
  const sort = params.get("sort") ?? "name";
  const active = (params.get("filter") ?? "").split(",").filter(Boolean);
  const seasonal = params.get("season") === "1";

  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v == null || v === "") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(qs ? `${path}?${qs}` : path, { scroll: false });
  }

  const sortDef = SORTS.find((s) => s.id === sort) ?? SORTS[0];

  const results = useMemo(() => {
    const nq = norm(q.trim());
    let list = fruits.filter((f) => {
      if (cat && f.category !== cat) return false;
      if (nq) {
        const hay = norm([f.name, f.scientificName, ...f.aka.map((a) => a.name), categoryLabels[f.category]].join(" "));
        if (!hay.includes(nq)) return false;
      }
      for (const id of active) {
        const def = FILTERS.find((x) => x.id === id);
        if (def && !def.test(f)) return false;
      }
      if (seasonal && month && !(isLocalNow(f, region.code, month) || seasonStatus(f, region.code, month) === "year-round")) return false;
      return true;
    });
    if (sortDef.key) {
      const k = sortDef.key;
      const missing = list.filter((f) => f.nutrients[k] == null);
      list = list.filter((f) => f.nutrients[k] != null).sort((a, b) => (a.nutrients[k]! - b.nutrients[k]!) * sortDef.dir!);
      list = [...list, ...missing];
    } else list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [q, cat, active, seasonal, month, region.code, sortDef]);

  const filterCount = (cat ? 1 : 0) + active.length + (seasonal ? 1 : 0);

  return (
    <div>
      {/* Toolbar: a normal search box, a Filters menu and sorting */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative block w-full sm:w-80">
          <span className="sr-only">Search fruit by name, including regional names</span>
          <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
          <input
            type="search"
            value={q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="Search fruit, e.g. amrood"
            className="h-11 w-full rounded-full border border-rule bg-paper pl-10 pr-4 text-[0.95rem] placeholder:text-ink-3 focus:border-forest-2 focus:outline-none"
          />
        </label>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-rule bg-paper px-4 text-[0.95rem] font-semibold hover:border-sage-3"
            aria-expanded={open}
            aria-controls="filter-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name="filter" />
            Filters
            {filterCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-forest-2 px-1.5 text-xs text-paper tnum">{filterCount}</span>
            )}
            <Icon name="chevron" className={`text-ink-3 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div
              id="filter-menu"
              className="filter-pop absolute left-0 z-30 mt-2 w-[min(92vw,26rem)] rounded-2xl border border-rule bg-parchment p-5 shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
            >
              <fieldset>
                <legend className="text-sm font-semibold">Type of fruit</legend>
                <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Type of fruit">
                  <button type="button" role="radio" aria-checked={!cat} className="chip !py-1 text-sm" onClick={() => update({ category: "" })}>
                    All
                  </button>
                  {Object.entries(categoryLabels).map(([k, v]) => (
                    <button key={k} type="button" role="radio" aria-checked={cat === k} className="chip !py-1 text-sm" onClick={() => update({ category: cat === k ? "" : k })}>
                      {v}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-5">
                <legend className="text-sm font-semibold">Nutrition</legend>
                <div className="mt-2 grid gap-1">
                  {FILTERS.map((f) => {
                    const on = active.includes(f.id);
                    return (
                      <label key={f.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-parchment">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => update({ filter: (on ? active.filter((x) => x !== f.id) : [...active, f.id]).join(",") })}
                          className="h-4 w-4 accent-[var(--forest-2)]"
                        />
                        <span className="text-[0.95rem]">{f.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <fieldset className="mt-4">
                <legend className="text-sm font-semibold">Season</legend>
                <label className="mt-1 flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-parchment">
                  <input type="checkbox" checked={seasonal} onChange={() => update({ season: seasonal ? null : "1" })} className="h-4 w-4 accent-[var(--forest-2)]" />
                  <span className="text-[0.95rem]">In season in {region.name} now</span>
                </label>
              </fieldset>
              <div className="mt-5 flex items-center justify-between border-t border-rule pt-4">
                <button type="button" className="link text-sm" onClick={() => update({ category: null, filter: null, season: null })}>
                  Reset filters
                </button>
                <button type="button" className="btn btn-primary btn-small" onClick={() => setOpen(false)}>
                  Show {results.length} {results.length === 1 ? "fruit" : "fruits"}
                </button>
              </div>
            </div>
          )}
        </div>

        <label className="flex items-center gap-2 text-[0.95rem] sm:ml-auto">
          <span className="text-ink-2 whitespace-nowrap">Sort by</span>
          <select className="h-11 rounded-full border border-rule bg-paper px-4 font-semibold" value={sort} onChange={(e) => update({ sort: e.target.value === "name" ? null : e.target.value })}>
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Active filters, each removable */}
      {filterCount > 0 && (
        <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
          {cat && (
            <li>
              <button type="button" className="chip !py-1 text-sm" data-on="true" onClick={() => update({ category: null })} aria-label={`Remove filter: ${categoryLabels[cat]}`}>
                {categoryLabels[cat]} <Icon name="close" />
              </button>
            </li>
          )}
          {active.map((id) => {
            const def = FILTERS.find((x) => x.id === id);
            if (!def) return null;
            return (
              <li key={id}>
                <button type="button" className="chip !py-1 text-sm" data-on="true" onClick={() => update({ filter: active.filter((x) => x !== id).join(",") })} aria-label={`Remove filter: ${def.label}`}>
                  {def.label} <Icon name="close" />
                </button>
              </li>
            );
          })}
          {seasonal && (
            <li>
              <button type="button" className="chip !py-1 text-sm" data-on="true" onClick={() => update({ season: null })} aria-label="Remove filter: in season now">
                In season now <Icon name="close" />
              </button>
            </li>
          )}
          <li>
            <button type="button" className="link text-sm ml-1" onClick={() => router.replace(path, { scroll: false })}>
              Clear all
            </button>
          </li>
        </ul>
      )}

      <p className="mt-6 text-sm text-ink-2" aria-live="polite">
        {results.length === fruits.length ? `All ${fruits.length} fruits` : `${results.length} of ${fruits.length} fruits`}
        {sortDef.key ? `, sorted by ${sortDef.label.toLowerCase()}` : ""}. Numbers are per 100 g.
      </p>

      {results.length === 0 ? (
        <div className="py-20 max-w-xl">
          <p className="display text-4xl">No fruit matches all of these.</p>
          <p className="mt-3 text-ink-2">
            Remove a filter or try another name. We cover 30 fruits so far; if yours is missing, it may be listed under another name.
          </p>
          <button type="button" className="btn btn-primary mt-6" onClick={() => router.replace(path, { scroll: false })}>
            Clear search and filters
          </button>
        </div>
      ) : (
        <ul className="mt-10 grid gap-x-6 gap-y-12 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {results.map((f, i) => {
            const v = sortDef.key ? f.nutrients[sortDef.key] : null;
            const best = bestFor(f)[0];
            const n = f.nutrients;
            return (
              <li key={f.slug} className="relative" data-reveal="roll" style={{ "--i": i % 4 } as React.CSSProperties}>
                <Link href={`/fruits/${f.slug}`} className="group block text-center">
                  <Slice img={f.image} color={f.color} vt={f.slug} eager={i < 4} sizes="(min-width:1280px) 18rem, (min-width:768px) 30vw, 45vw" className="mx-auto w-[88%] transition-transform duration-500 group-hover:rotate-[8deg]" />
                  <h2 className="display mt-4 text-2xl md:text-[1.7rem] group-hover:text-forest-2">{f.name}</h2>
                  <p className="mt-1 text-sm text-ink-2 min-h-[1.25rem]">
                    {sortDef.key ? (
                      <span className="tnum font-semibold text-ink">{v == null ? "Not reported" : <>{fmt(v, sortDef.key === "water" ? 0 : undefined)} {sortDef.unit}</>}</span>
                    ) : best ? (
                      <>Top 3 for <span className="font-semibold text-ink">{best.goal.short.charAt(0).toLowerCase() + best.goal.short.slice(1)}</span></>
                    ) : (
                      <span className="tnum">{fmt(n.energy)} kcal per 100 g</span>
                    )}
                  </p>
                  <dl className="mx-auto mt-3 grid max-w-[16rem] grid-cols-3 border-t border-rule pt-2 text-center">
                    {[
                      ["Fibre", n.fibre, "g"],
                      ["Vit C", n.vitC, "mg"],
                      ["Sugar", n.sugars, "g"],
                    ].map(([label, val, unit], j) => (
                      <div key={label as string} className={j ? "border-l border-rule" : ""}>
                        <dt className="text-[0.7rem] font-semibold text-ink-3">{label}</dt>
                        <dd className="text-sm font-semibold tnum">{val == null ? "n/a" : `${fmt(val as number)} ${unit}`}</dd>
                      </div>
                    ))}
                  </dl>
                </Link>
                <div className="absolute top-0 right-0">
                  <FavouriteButton slug={f.slug} name={f.name} compact className="grid h-10 w-10 place-items-center rounded-full border border-rule bg-paper text-ink hover:text-alert aria-pressed:text-alert" />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
