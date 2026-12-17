"use client";

import { useMemo, useState } from "react";
import { MICROS, NUTRIENTS, fmt, pctDV, scale, weight } from "@/lib/nutrition";
import { usePrefs } from "@/lib/store";
import type { Fruit, NutrientKey } from "@/lib/types";

const MACROS: NutrientKey[] = ["energy", "carbs", "sugars", "fibre", "protein", "fat", "satFat", "water", "sodium"];

export function NutrientPanel({ fruit }: { fruit: Fruit }) {
  const [prefs] = usePrefs();
  const options = useMemo(() => {
    const list = [{ label: "100 g", g: 100, key: "100" }, { label: fruit.serving.label, g: fruit.serving.g, key: "serving" }];
    for (const p of fruit.portions) {
      if (p.g === fruit.serving.g || p.g === 100) continue;
      list.push({ label: p.label, g: p.g, key: `${p.label}-${p.g}` });
    }
    return list;
  }, [fruit]);
  const [sel, setSel] = useState("serving");
  const opt = options.find((o) => o.key === sel) ?? options[1];
  const g = opt.g;
  const n = fruit.nutrients;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div role="radiogroup" aria-label="Amount" className="flex flex-wrap gap-2">
          {options.slice(0, 2).map((o) => (
            <button key={o.key} type="button" role="radio" aria-checked={sel === o.key} className="chip" onClick={() => setSel(o.key)}>
              {o.key === "100" ? "Per 100 g" : `Per serving: ${o.label}`}
            </button>
          ))}
        </div>
        {options.length > 2 && (
          <label className="text-sm flex items-center gap-2">
            <span className="text-ink-2">Other amounts</span>
            <select className="field text-sm" value={options.slice(2).some((o) => o.key === sel) ? sel : ""} onChange={(e) => e.target.value && setSel(e.target.value)}>
              <option value="">Choose…</option>
              {options.slice(2).map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label} ({weight(o.g, prefs.units)})
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p className="mt-3 text-sm text-ink-2">
        Showing values for <strong className="text-ink font-semibold">{opt.key === "100" ? "100 g" : opt.label}</strong> ({weight(g, prefs.units)} edible portion).
        {opt.key === "serving" && fruit.serving.basis && <> {fruit.serving.basis}.</>}
      </p>

      <div className="mt-10 grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <section aria-labelledby="macro-h">
          <h3 id="macro-h" className="display text-2xl">The basics</h3>
          <dl className="mt-4 tnum">
            {MACROS.map((k) => {
              const v = scale(n[k], g);
              const meta = NUTRIENTS[k];
              return (
                <div key={k} className="flex items-baseline justify-between border-b border-rule py-2.5">
                  <dt className={k === "sugars" || k === "satFat" ? "pl-4 text-ink-2" : ""}>{k === "sugars" ? "of which natural sugars" : k === "satFat" ? "of which saturated" : meta.label}</dt>
                  <dd className={k === "energy" ? "display text-2xl" : "font-semibold"}>
                    {v == null ? <span className="font-normal text-sm text-ink-2">Not reported</span> : `${fmt(v, v < 1 ? 2 : v < 10 ? 1 : 0)} ${meta.unit}`}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        <section aria-labelledby="micro-h">
          <h3 id="micro-h" className="display text-2xl">Vitamins and minerals</h3>
          <p className="mt-1 text-sm text-ink-2">Bars show the percentage of the US Daily Value. Reference amounts differ slightly by country.</p>
          <ul className="mt-4 grid gap-3">
            {MICROS.map((k) => {
              const v = scale(n[k], g);
              const pct = pctDV(k, v);
              const meta = NUTRIENTS[k];
              return (
                <li key={k} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3 text-[0.95rem]">
                  <span>{meta.label}</span>
                  <span className="relative h-2.5 bg-mist rounded-full overflow-hidden" title={pct == null ? "Not reported" : `${fmt(pct, 0)}% of Daily Value`}>
                    {pct != null && (
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-forest"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    )}
                    {pct != null && pct > 100 && <span className="absolute right-0 inset-y-0 w-1 bg-paper" aria-hidden />}
                  </span>
                  <span className="tnum text-right w-[9.5rem] text-sm">
                    {v == null ? (
                      <span className="text-ink-2">Not reported</span>
                    ) : (
                      <>
                        <span className="font-semibold">{fmt(v, v < 1 ? 2 : v < 10 ? 1 : 0)} {meta.unit}</span>
                        <span className="text-ink-2"> ({fmt(pct, 0)}%)</span>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
