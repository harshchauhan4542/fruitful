"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import { Slice } from "@/components/ui/Slice";
import { Icon } from "@/components/ui/Icon";
import { fruits, getFruit } from "@/lib/data";
import { NUTRIENTS, fmt, gramsPer100kcal, scale, weight } from "@/lib/nutrition";
import { getRegion } from "@/lib/regions";
import { usePrefs, usePrices } from "@/lib/store";
import type { Fruit, NutrientKey } from "@/lib/types";

const SERIES = ["var(--s1)", "var(--s2)", "var(--s3)"];
type Basis = "100g" | "serving" | "100kcal" | "currency";
type Better = "higher" | "lower" | null;

const GROUPS: { title: string; rows: { k: NutrientKey; better: Better }[] }[] = [
  {
    title: "The basics",
    rows: [
      { k: "energy", better: null },
      { k: "carbs", better: null },
      { k: "sugars", better: "lower" },
      { k: "fibre", better: "higher" },
      { k: "protein", better: "higher" },
      { k: "fat", better: null },
      { k: "water", better: null },
    ],
  },
  {
    title: "Vitamins",
    rows: [
      { k: "vitC", better: "higher" },
      { k: "vitA", better: "higher" },
      { k: "folate", better: "higher" },
      { k: "vitK", better: "higher" },
    ],
  },
  {
    title: "Minerals",
    rows: [
      { k: "potassium", better: "higher" },
      { k: "magnesium", better: "higher" },
      { k: "calcium", better: "higher" },
      { k: "iron", better: "higher" },
    ],
  },
];

const VERDICTS: { k: NutrientKey; better: "higher" | "lower"; noun: string; title: string }[] = [
  { k: "fibre", better: "higher", noun: "fibre", title: "Most fibre" },
  { k: "vitC", better: "higher", noun: "vitamin C", title: "Most vitamin C" },
  { k: "sugars", better: "lower", noun: "sugar", title: "Least sugar" },
  { k: "energy", better: "lower", noun: "calories", title: "Fewest calories" },
  { k: "potassium", better: "higher", noun: "potassium", title: "Most potassium" },
  { k: "protein", better: "higher", noun: "protein", title: "Most protein" },
];

export function Compare() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [prefs] = usePrefs();
  const [prices, setPrices] = usePrices();
  const region = getRegion(prefs.region);
  const [picking, setPicking] = useState<number | null>(null);

  const requested = [...new Set((params.get("f") ?? "").split(",").filter((s) => getFruit(s)))];
  const slugs = requested.length >= 1 ? requested : ["guava", "orange"];
  if (slugs.length === 1) slugs.push(slugs[0] === "orange" ? "guava" : "orange");
  const chosen = slugs.slice(0, 3).map((s) => getFruit(s)!) as Fruit[];
  const basis = (["100g", "serving", "100kcal", "currency"].includes(params.get("basis") ?? "") ? params.get("basis") : "100g") as Basis;

  function setParam(k: string, v: string | null) {
    const next = new URLSearchParams(params.toString());
    if (v) next.set(k, v);
    else next.delete(k);
    router.replace(`${path}?${next.toString()}`, { scroll: false });
  }
  const setSlugs = (list: string[]) => setParam("f", list.join(","));

  const priceOf = (f: Fruit) => prices[`${region.currency}:${f.slug}`];
  const gramsFor = (f: Fruit): number | null => {
    if (basis === "100g") return 100;
    if (basis === "serving") return f.serving.g;
    if (basis === "100kcal") return gramsPer100kcal(f.nutrients);
    const p = priceOf(f);
    return p ? 1000 / p : null;
  };
  const value = (f: Fruit, k: NutrientKey) => {
    const g = gramsFor(f);
    return g == null ? undefined : scale(f.nutrients[k], g);
  };
  const basisLabel: Record<Basis, string> = {
    "100g": "Per 100 g",
    serving: "Per serving",
    "100kcal": "Per 100 kcal",
    currency: `Per ${region.currencySymbol}1 spent`,
  };

  function choose(slot: number, slug: string) {
    const next = chosen.map((c) => c.slug);
    next[slot] = slug;
    setSlugs([...new Set(next)]);
    setPicking(null);
  }

  const verdicts = VERDICTS.flatMap((v) => {
    if (basis === "100kcal" && v.k === "energy") return [];
    const vals = chosen.map((f) => ({ f, v: value(f, v.k) })).filter((x): x is { f: Fruit; v: number } => typeof x.v === "number");
    if (vals.length < 2) return [];
    vals.sort((a, b) => (v.better === "higher" ? b.v - a.v : a.v - b.v));
    const [win, next] = vals;
    const same = Math.abs(win.v - next.v) <= Math.max(win.v, next.v) * 0.08;
    let line: string;
    if (same) line = `${win.f.name} and ${next.f.name} are about the same.`;
    else if (v.better === "higher") {
      const ratio = next.v > 0 ? win.v / next.v : Infinity;
      line = ratio >= 1.5 && Number.isFinite(ratio) ? `${fmt(ratio, 1)}× the ${v.noun} of ${next.f.name.toLowerCase()}.` : `${fmt(((win.v - next.v) / (next.v || 1)) * 100, 0)}% more ${v.noun} than ${next.f.name.toLowerCase()}.`;
    } else {
      line = `${fmt(((next.v - win.v) / next.v) * 100, 0)}% less ${v.noun === "calories" ? "energy" : v.noun} than ${next.f.name.toLowerCase()}.`;
    }
    return [{ ...v, win: win.f, line, same, idx: chosen.indexOf(win.f), amount: `${fmt(win.v)} ${NUTRIENTS[v.k].unit}` }];
  });

  return (
    <div>
      {/* Picker */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => {
          const f = chosen[i];
          if (!f) {
            return (
              <button
                key={i}
                type="button"
                onClick={() => setPicking(i)}
                aria-expanded={picking === i}
                className="min-h-[14rem] rounded-full aspect-square mx-auto w-full max-w-[16rem] border-2 border-dashed border-rule text-ink-2 hover:border-forest-2 hover:text-forest-2 grid place-items-center"
              >
                <span className="grid place-items-center gap-2 font-semibold">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-mist text-2xl text-forest-2"><Icon name="plus" /></span>
                  Add a third fruit
                </span>
              </button>
            );
          }
          return (
            <div key={f.slug} className="border-t-2 border-sage pt-6" style={{ "--fruit": f.color } as React.CSSProperties}>
              <Slice img={f.image} color={f.color} vt={f.slug} eager sizes="14rem" className="mx-auto w-44 sm:w-52" />
              <div className="mt-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="display text-2xl flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full flex-none" style={{ background: SERIES[i] }} aria-hidden />
                      {f.name}
                    </p>
                    <p className="text-sm text-ink-2">Serving: {f.serving.label} ({weight(f.serving.g, prefs.units)})</p>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" className="btn btn-ghost btn-small" onClick={() => setPicking(picking === i ? null : i)} aria-expanded={picking === i}>
                      Change
                    </button>
                    {chosen.length > 2 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-small !px-3"
                        aria-label={`Remove ${f.name}`}
                        onClick={() => setSlugs(chosen.filter((c) => c.slug !== f.slug).map((c) => c.slug))}
                      >
                        <Icon name="close" />
                      </button>
                    )}
                  </div>
                </div>
                {basis === "currency" && (
                  <label className="mt-4 flex items-center gap-2 text-sm">
                    <span className="text-ink-2">Your price per kg</span>
                    <span className="ml-auto font-semibold">{region.currencySymbol}</span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      inputMode="decimal"
                      className="field w-28 text-right tnum"
                      value={priceOf(f) ?? ""}
                      placeholder="0.00"
                      aria-label={`Price of ${f.name} per kilogram in ${region.currency}`}
                      onChange={(e) => {
                        const n = parseFloat(e.target.value);
                        setPrices((p) => {
                          const next = { ...p };
                          const key = `${region.currency}:${f.slug}`;
                          if (Number.isFinite(n) && n > 0) next[key] = n;
                          else delete next[key];
                          return next;
                        });
                      }}
                    />
                  </label>
                )}
                <Link href={`/fruits/${f.slug}`} className="link mt-3 inline-block text-sm">Full profile</Link>
              </div>
            </div>
          );
        })}
      </div>

      {picking !== null && (
        <FruitPicker
          exclude={chosen.map((c) => c.slug)}
          title={chosen[picking] ? `Swap ${chosen[picking].name} for…` : "Add a fruit"}
          onPick={(slug) => choose(picking, slug)}
          onClose={() => setPicking(null)}
        />
      )}

      {/* Basis */}
      <div className="mt-10 panel p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4">
        <div role="radiogroup" aria-label="Compare by" className="flex flex-wrap gap-2">
          {(Object.keys(basisLabel) as Basis[]).map((b) => (
            <button key={b} type="button" role="radio" aria-checked={basis === b} className="chip" onClick={() => setParam("basis", b === "100g" ? null : b)}>
              {basisLabel[b]}
            </button>
          ))}
        </div>
        <p className="text-sm text-ink-2 md:ml-4 md:border-l md:border-rule md:pl-5">
          {basis === "100g" && "Equal weights: the fairest way to compare what the fruits are made of."}
          {basis === "serving" && "One practical serving of each. Servings differ in size, so this reflects what you actually eat."}
          {basis === "100kcal" && "The amount of each fruit that gives 100 kcal: which fruit packs the most nutrients for its energy."}
          {basis === "currency" && `What one ${region.currency} buys, using prices you enter. We don't publish prices because no reliable, current data exists across countries.`}
        </p>
      </div>

      {/* Verdict */}
      <section className="mt-12" aria-labelledby="verdict-h">
        <h2 id="verdict-h" className="display text-3xl md:text-4xl">The quick verdict</h2>
        <p className="mt-2 text-ink-2">{basisLabel[basis]}. Every fruit here is a good choice; these are the differences worth knowing.</p>
        {verdicts.length ? (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {verdicts.map((v) => (
              <li key={v.k} data-reveal="rise" className="border-t-2 border-sage pt-4 pb-2" style={{ "--fruit": v.win.color } as React.CSSProperties}>
                <p className="text-sm font-semibold text-ink-2">{v.title}</p>
                <p className="mt-2 flex items-center gap-2">
                  {!v.same && <span className="h-3 w-3 rounded-full" style={{ background: SERIES[v.idx] }} aria-hidden />}
                  <span className="display text-2xl">{v.same ? "A tie" : v.win.name}</span>
                  {!v.same && <span className="ml-auto text-sm font-semibold tnum">{v.amount}</span>}
                </p>
                <p className="mt-1 text-ink-2">{v.same ? v.line : `${v.line.charAt(0).toUpperCase()}${v.line.slice(1)}`}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 card p-6 text-ink-2">Enter a price for at least two fruits above to see what your money buys.</p>
        )}
      </section>

      {/* Table */}
      <section className="mt-14" aria-labelledby="table-h">
        <h2 id="table-h" className="display text-3xl md:text-4xl">Side by side</h2>
        <p className="mt-2 text-ink-2">
          {basisLabel[basis]}
          {basis !== "100g" && (
            <>
              {": "}
              {chosen.map((f, i) => (
                <span key={f.slug}>
                  {i > 0 && ", "}
                  {gramsFor(f) != null ? `${weight(gramsFor(f)!, prefs.units)} of ${f.name.toLowerCase()}` : `${f.name.toLowerCase()} needs a price`}
                </span>
              ))}
            </>
          )}
          . <Icon name="check" className="text-forest-2" /> marks the best value where more (or less) is clearly better.
        </p>
        <div className="mt-6 card overflow-x-auto" data-reveal="grow">
          <table className="w-full tnum text-[0.9rem] sm:text-base">
            <caption className="sr-only">Nutrients compared, {basisLabel[basis].toLowerCase()}</caption>
            <thead>
              <tr className="border-b border-rule">
                <th className="text-left font-semibold text-sm text-ink-2 px-3 sm:px-5 py-4 w-[30%] sm:w-[34%]">Nutrient</th>
                {chosen.map((f, i) => (
                  <th key={f.slug} className="text-left px-2 sm:px-4 py-4">
                    <span className="flex items-center gap-1.5 sm:gap-2">
                      <span className="h-3 w-3 rounded-full flex-none" style={{ background: SERIES[i] }} aria-hidden />
                      <span className="font-bold leading-tight">{f.name}</span>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            {GROUPS.map((group) => (
              <tbody key={group.title}>
                <tr>
                  <th colSpan={chosen.length + 1} className="bg-parchment text-left px-3 sm:px-5 py-2 text-sm font-bold">
                    {group.title}
                  </th>
                </tr>
                {group.rows.map(({ k, better }) => {
                  const meta = NUTRIENTS[k];
                  const vals = chosen.map((f) => value(f, k));
                  const nums = vals.filter((v): v is number => typeof v === "number");
                  const max = Math.max(...nums, 0) || 1;
                  const best = better && nums.length > 1 ? (better === "higher" ? Math.max(...nums) : Math.min(...nums)) : null;
                  const ordered = [...nums].sort((a, b) => (better === "lower" ? a - b : b - a));
                  const distinct = ordered.length > 1 && Math.abs(ordered[0] - ordered[1]) > Math.max(ordered[0], ordered[1]) * 0.08;
                  return (
                    <tr key={k} className="border-t border-rule">
                      <th scope="row" className="text-left font-medium px-3 sm:px-5 py-3">
                        {meta.label}
                        {better && <span className="block text-xs font-normal text-ink-3">{better === "higher" ? "more is better" : "less is better"}</span>}
                      </th>
                      {vals.map((v, i) => {
                        const isBest = best != null && distinct && v === best;
                        return (
                          <td key={chosen[i].slug} className="px-2 sm:px-4 py-3 align-top">
                            <span className={`flex flex-wrap items-center gap-x-1.5 ${isBest ? "font-bold text-forest" : ""}`}>
                              {v === undefined ? <span className="text-sm text-ink-3">Enter a price</span> : v === null ? <span className="text-sm text-ink-3">Not reported</span> : `${fmt(v)} ${meta.unit}`}
                              {isBest && <Icon name="check" className="text-forest-2" label="Best" />}
                            </span>
                            {typeof v === "number" && (
                              <span className="mt-1.5 block h-1.5 rounded-full bg-parchment" aria-hidden>
                                <span data-bar className="block h-1.5 rounded-full" style={{ ["--b" as string]: i, width: `${Math.max(2, (v / max) * 100)}%`, background: SERIES[i] }} />
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
        <p className="mt-4 text-xs text-ink-3">
          Sources: USDA FoodData Central (SR Legacy); amla from ICMR-NIN. &ldquo;Not reported&rdquo; means the source has no value, not zero.
        </p>
      </section>
    </div>
  );
}

function FruitPicker({ exclude, title, onPick, onClose }: { exclude: string[]; title: string; onPick: (slug: string) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return fruits
      .filter((f) => !s || f.name.toLowerCase().includes(s) || f.aka.some((a) => a.name.toLowerCase().includes(s)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [q]);
  return (
    <section className="mt-4 card p-5 md:p-6 shadow-[0_12px_32px_rgba(0,0,0,0.45)]" aria-label={title}>
      <div className="flex flex-wrap items-center gap-3">
        <p className="display text-2xl mr-auto">{title}</p>
        <input ref={ref} type="search" className="field w-full sm:w-72" placeholder="Search fruit" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search fruit" />
        <button type="button" className="btn btn-ghost btn-small" onClick={onClose}>
          Close
        </button>
      </div>
      <ul className="mt-5 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-3">
        {list.map((f) => {
          const taken = exclude.includes(f.slug);
          return (
            <li key={f.slug} style={{ "--fruit": f.color } as React.CSSProperties}>
              <button
                type="button"
                disabled={taken}
                onClick={() => onPick(f.slug)}
                className="group w-full text-left rounded-2xl p-1.5 hover:bg-parchment disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="relative block aspect-square overflow-hidden rounded-xl fruit-tint">
                  <Photo img={f.image} sizes="120px" />
                </span>
                <span className="mt-1.5 block text-sm font-semibold leading-tight">{f.name}</span>
                {taken && <span className="block text-xs text-ink-3">Already chosen</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className="mt-4 text-ink-2">No fruit matches “{q}”.</p>}
    </section>
  );
}
