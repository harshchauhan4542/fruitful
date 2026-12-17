"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Photo } from "@/components/Photo";
import { foodFromId, snacks, type Food } from "@/lib/data";
import { fmt, scale, weight } from "@/lib/nutrition";
import { getRegion } from "@/lib/regions";
import { usePrefs, usePrices } from "@/lib/store";
import type { NutrientKey, Snack } from "@/lib/types";

const ROWS: { key: NutrientKey; label: string; unit: string; better: "lower" | "higher" }[] = [
  { key: "energy", label: "Calories", unit: "kcal", better: "lower" },
  { key: "sugars", label: "Sugars", unit: "g", better: "lower" },
  { key: "fibre", label: "Fibre", unit: "g", better: "higher" },
  { key: "protein", label: "Protein", unit: "g", better: "higher" },
  { key: "fat", label: "Fat", unit: "g", better: "lower" },
  { key: "satFat", label: "Saturated fat", unit: "g", better: "lower" },
  { key: "sodium", label: "Sodium", unit: "mg", better: "lower" },
  { key: "vitC", label: "Vitamin C", unit: "mg", better: "higher" },
  { key: "potassium", label: "Potassium", unit: "mg", better: "higher" },
];

function PriceInput({ id, label, currency, symbol }: { id: string; label: string; currency: string; symbol: string }) {
  const [prices, setPrices] = usePrices();
  const key = `${currency}:${id}`;
  const v = prices[key];
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-ink-2 min-w-0">{label}</span>
      <span className="flex items-center gap-1 ml-auto">
        <span aria-hidden>{symbol}</span>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          value={v ?? ""}
          placeholder="0.00"
          onChange={(e) => {
            const n = parseFloat(e.target.value);
            setPrices((p) => {
              const next = { ...p };
              if (Number.isFinite(n) && n >= 0) next[key] = n;
              else delete next[key];
              return next;
            });
          }}
          className="field w-24 text-right tnum"
          aria-label={`${label}, price per kilogram in ${currency}`}
        />
        <span className="text-ink-2">/kg</span>
      </span>
    </label>
  );
}

function costPerServing(prices: Record<string, number>, currency: string, food: Food, g: number) {
  const p = prices[`${currency}:${food.id}`];
  return p == null ? null : (p * g) / 1000;
}

export function SnackSwap() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [prefs] = usePrefs();
  const [prices] = usePrices();
  const region = getRegion(prefs.region);
  const basis = params.get("basis") === "100g" ? "100g" : "serving";
  const snack: Snack = snacks.find((s) => s.id === params.get("snack")) ?? snacks[0];
  const snackFood = foodFromId(snack.id)!;
  const alts = (snack.alternatives ?? []).map((id) => foodFromId(id)).filter((x): x is Food => !!x);

  function set(k: string, v: string | null) {
    const next = new URLSearchParams(params.toString());
    if (v) next.set(k, v);
    else next.delete(k);
    router.replace(`${path}?${next.toString()}`, { scroll: false });
  }

  const g = (f: Food) => (basis === "100g" ? 100 : f.serving.g);

  return (
    <div>
      {/* Picker */}
      <section className="rounded-[2rem] bg-mist px-5 py-8 md:px-10 md:py-10" aria-labelledby="snack-list-h">
        <h2 id="snack-list-h" className="display text-[clamp(1.8rem,4vw,2.8rem)] text-forest">I usually snack on…</h2>
        <ul role="radiogroup" aria-labelledby="snack-list-h" className="mt-6 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {snacks.map((s) => {
            const on = s.id === snack.id;
            const f = foodFromId(s.id)!;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set("snack", s.id)}
                  className={`h-full w-full rounded-2xl border-2 p-4 text-left transition-colors ${on ? "border-forest-2 bg-paper" : "border-transparent bg-paper/70 hover:bg-paper"}`}
                >
                  <span className="block font-bold leading-snug">{s.name}</span>
                  <span className="mt-1 block text-sm text-ink-2">{s.serving.label}</span>
                  <span className="mt-2 block text-sm font-semibold tnum">{fmt(scale(f.nutrients.energy, f.serving.g), 0)} kcal</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Results */}
      <section className="mt-12" aria-labelledby="swap-h" aria-live="polite">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h2 id="swap-h" className="display text-[clamp(2rem,4vw,3rem)]">Instead of {snack.name.toLowerCase()}, try…</h2>
            <p className="mt-2 text-lg text-ink-2">{snack.note}</p>
          </div>
          <div role="radiogroup" aria-label="Compare by" className="flex gap-1.5">
            <button type="button" role="radio" aria-checked={basis === "serving"} className="chip" onClick={() => set("basis", null)}>
              Per typical serving
            </button>
            <button type="button" role="radio" aria-checked={basis === "100g"} className="chip" onClick={() => set("basis", "100g")}>
              Per 100 g
            </button>
          </div>
        </div>

        <ul className="mt-8 grid gap-5">
          {alts.map((a) => {
            const sg = g(snackFood);
            const ag = g(a);
            const sc = costPerServing(prices, region.currency, snackFood, sg);
            const ac = costPerServing(prices, region.currency, a, ag);
            const rows = ROWS.map((row) => {
              const sv = scale(snackFood.nutrients[row.key], sg);
              const av = scale(a.nutrients[row.key], ag);
              const diff = sv != null && av != null ? av - sv : null;
              const rel = diff == null ? 0 : Math.abs(diff) / (Math.max(sv!, av!) || 1);
              const good = diff == null || Math.abs(diff) < 0.05 ? null : row.better === "lower" ? diff < 0 : diff > 0;
              return { ...row, sv, av, diff, rel, good };
            });
            const headline = [rows[0], ...rows.slice(1).filter((r) => r.rel >= 0.15 && r.key !== "satFat").sort((x, y) => y.rel - x.rel)].slice(0, 4);
            const fruitColor = a.color;
            return (
              <li key={a.id} data-reveal="rise" className="card overflow-hidden grid md:grid-cols-[14rem_1fr]" style={fruitColor ? ({ "--fruit": fruitColor } as React.CSSProperties) : undefined}>
                <div className="relative aspect-[16/9] md:aspect-auto fruit-tint">{a.image && <Photo img={a.image} sizes="(min-width:768px) 14rem, 100vw" />}</div>
                <div className="p-5 md:p-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="display text-3xl">{a.href ? <Link href={a.href} className="hover:text-forest-2">{a.name}</Link> : a.name}</h3>
                    <p className="text-sm text-ink-2">
                      {basis === "100g" ? "100 g of each" : <>{a.serving.label} ({weight(ag, prefs.units)}) vs {snack.serving.label.toLowerCase()} ({weight(sg, prefs.units)})</>}
                    </p>
                  </div>
                  <dl className="mt-5 grid gap-3 grid-cols-2 lg:grid-cols-4">
                    {headline.map((r) => (
                      <div key={r.key} className={`rounded-2xl px-4 py-3 ${r.good === true ? "bg-mist" : r.good === false ? "bg-sun-tint" : "bg-parchment"}`}>
                        <dt className="text-sm font-semibold text-ink-2">{r.label}</dt>
                        <dd className={`mt-0.5 text-2xl font-bold tnum ${r.good === true ? "text-forest" : r.good === false ? "text-sun" : ""}`}>
                          {r.diff == null ? "n/a" : `${r.diff > 0 ? "+" : r.diff < 0 ? "−" : ""}${fmt(Math.abs(r.diff))} ${r.unit}`}
                        </dd>
                        <dd className="text-xs text-ink-2 tnum">
                          {r.av == null ? "not reported" : fmt(r.av)} vs {r.sv == null ? "not reported" : fmt(r.sv)} {r.unit}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {sc != null && ac != null && (
                    <p className="mt-4 text-sm">
                      <strong>Cost:</strong> {region.currencySymbol}{ac.toFixed(2)} vs {region.currencySymbol}{sc.toFixed(2)} for {snack.name.toLowerCase()}{" "}
                      <span className={ac <= sc ? "text-forest font-semibold" : "text-sun font-semibold"}>
                        ({ac - sc > 0 ? "+" : ac - sc < 0 ? "−" : ""}{region.currencySymbol}{Math.abs(ac - sc).toFixed(2)})
                      </span>
                    </p>
                  )}
                  <details className="mt-4 group">
                    <summary className="cursor-pointer list-none text-sm font-semibold text-forest-2">
                      <span className="group-open:hidden">Show all nutrients</span>
                      <span className="hidden group-open:inline">Hide all nutrients</span>
                    </summary>
                    <table className="mt-3 w-full text-[0.95rem] tnum">
                      <caption className="sr-only">{a.name} compared with {snack.name}</caption>
                      <thead>
                        <tr className="text-sm text-ink-2 text-left">
                          <th className="font-semibold py-2">Nutrient</th>
                          <th className="font-semibold py-2 text-right">{a.name}</th>
                          <th className="font-semibold py-2 text-right">{snack.name}</th>
                          <th className="font-semibold py-2 text-right">Difference</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => (
                          <tr key={r.key} className="border-t border-rule">
                            <th scope="row" className="text-left font-normal py-2">{r.label}</th>
                            <td className="py-2 text-right">{r.av == null ? "n/a" : `${fmt(r.av)} ${r.unit}`}</td>
                            <td className="py-2 text-right">{r.sv == null ? "n/a" : `${fmt(r.sv)} ${r.unit}`}</td>
                            <td className={`py-2 text-right font-semibold ${r.good === true ? "text-forest" : r.good === false ? "text-sun" : "text-ink-2"}`}>
                              {r.diff == null ? "n/a" : `${r.diff > 0 ? "+" : r.diff < 0 ? "−" : ""}${fmt(Math.abs(r.diff))} ${r.unit}`}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                  {a.dataNote && <p className="mt-3 text-xs text-ink-3">{a.dataNote}</p>}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 grid gap-5 lg:grid-cols-2 items-start">
          <details className="card p-6 group">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
              <span className="font-bold">Compare cost with your own prices</span>
              <span className="text-sm font-semibold text-forest-2 group-open:hidden">Add prices</span>
            </summary>
            <p className="mt-2 text-sm text-ink-2">
              Prices vary too much between countries, shops and seasons for us to publish them. Enter what you pay per kilogram (or litre) in {region.currency};
              they stay in your browser.
            </p>
            <div className="mt-4 grid gap-3">
              {[snackFood, ...alts].map((f) => (
                <PriceInput key={f.id} id={f.id} label={f.name} currency={region.currency} symbol={region.currencySymbol} />
              ))}
            </div>
          </details>
          <aside className="panel p-6 text-[0.95rem] text-ink-2">
            <p>
              <strong className="text-ink">Swaps, not equivalents.</strong> Nuts and chana have more calories per gram than fruit; fruit has less protein than nuts. Each
              alternative brings something the snack lacks. Green marks the direction usually considered better; amber marks a trade-off.
            </p>
            <p className="mt-3">Data: USDA FoodData Central, SR Legacy. Packaged products vary by brand, so check the label. {snack.dataNote}</p>
          </aside>
        </div>
      </section>
    </div>
  );
}
