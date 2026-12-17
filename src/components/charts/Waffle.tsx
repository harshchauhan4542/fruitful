"use client";

import { useState } from "react";
import { compositionOf100g, fmt } from "@/lib/nutrition";
import type { Nutrients } from "@/lib/types";

/** Largest-remainder rounding so the squares always add up to exactly 100. */
function allocate(values: number[]): number[] {
  const floors = values.map((v) => Math.floor(v));
  let left = 100 - floors.reduce((a, b) => a + b, 0);
  const order = values.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left <= 0) break;
    floors[i] += 1;
    left -= 1;
  }
  return floors;
}

export function Waffle({ nutrients, name, size = "lg" }: { nutrients: Nutrients; name: string; size?: "lg" | "sm" }) {
  const parts = compositionOf100g(nutrients);
  const counts = allocate(parts.map((p) => p.g));
  const [active, setActive] = useState<string | null>(null);

  const cells: { key: string; color: string; label: string }[] = [];
  parts.forEach((p, i) => {
    for (let k = 0; k < counts[i]; k++) cells.push({ key: p.key, color: p.color, label: p.label });
  });

  const activePart = parts.find((p) => p.key === active);

  return (
    <figure className={size === "lg" ? "grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr] items-start" : "grid gap-4"}>
      <div className="relative">
        <div
          role="img"
          aria-label={`What 100 grams of ${name} is made of: ${parts.filter((p) => !p.missing && p.g > 0).map((p) => `${p.label} ${fmt(p.g, 1)} g`).join(", ")}.`}
          data-reveal="fill"
          className="grid grid-cols-10 gap-[3px] aspect-square w-full max-w-[22rem]"
          onMouseLeave={() => setActive(null)}
        >
          {cells.map((c, i) => (
            <span
              key={i}
              onMouseEnter={() => setActive(c.key)}
              data-cell
              className="rounded-[3px] transition-opacity duration-150"
              style={{ ["--c" as string]: i, background: c.color, opacity: active && active !== c.key ? 0.25 : 1 }}
            />
          ))}
        </div>
        <p aria-live="polite" className="mt-3 h-6 text-sm tnum text-ink-2">
          {activePart ? `${activePart.label}: ${fmt(activePart.g, 1)} g of every 100 g` : "Each square is 1 gram. Hover or tap the key to highlight."}
        </p>
      </div>
      <figcaption>
        <table className="w-full text-[0.95rem] tnum">
          <caption className="sr-only">Composition of 100 g of {name}</caption>
          <thead className="sr-only">
            <tr>
              <th>Component</th>
              <th>Grams per 100 g</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => (
              <tr
                key={p.key}
                className="border-b border-rule last:border-0 cursor-default"
                onMouseEnter={() => setActive(p.key)}
                onMouseLeave={() => setActive(null)}
                onClick={() => setActive((a) => (a === p.key ? null : p.key))}
              >
                <th scope="row" className="text-left font-normal py-2.5">
                  <span className="inline-flex items-center gap-2.5">
                    <span aria-hidden className="inline-block w-3.5 h-3.5 rounded-[3px]" style={{ background: p.color }} />
                    <span className={active === p.key ? "font-semibold" : ""}>{p.label}</span>
                  </span>
                </th>
                <td className="text-right py-2.5">
                  {p.missing ? <span className="text-ink-2 text-sm">Not reported</span> : <>{fmt(p.g, p.g < 10 ? 1 : 0)} g</>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {parts.some((p) => p.missing) && (
          <p className="mt-3 text-sm text-ink-2">
            The source does not report every component for this fruit. Unreported amounts are included in &ldquo;Starch, minerals &amp; other&rdquo;.
          </p>
        )}
      </figcaption>
    </figure>
  );
}
