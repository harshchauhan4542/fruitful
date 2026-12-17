import { fmt, gramsPer100kcal } from "@/lib/nutrition";
import type { Nutrients } from "@/lib/types";

export interface KcalItem {
  id: string;
  name: string;
  nutrients: Nutrients;
  highlight?: boolean;
  kind?: "fruit" | "snack";
}

/** Horizontal bars: grams of each food that provide 100 kcal. */
export function KcalBars({ items, caption }: { items: KcalItem[]; caption: string }) {
  const rows = items
    .map((i) => ({ ...i, g: gramsPer100kcal(i.nutrients) }))
    .filter((r): r is typeof r & { g: number } => r.g != null)
    .sort((a, b) => b.g - a.g);
  const max = Math.max(...rows.map((r) => r.g));

  return (
    <figure data-reveal="grow">
      <table className="w-full text-[0.95rem] tnum">
        <caption className="sr-only">{caption}</caption>
        <thead className="sr-only">
          <tr>
            <th>Food</th>
            <th>Grams per 100 kcal</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, bi) => (
            <tr key={r.id} className="group">
              <th scope="row" className={`text-left py-1.5 pr-4 w-40 align-middle ${r.highlight ? "font-semibold" : "font-normal"}`}>
                {r.name}
              </th>
              <td className="py-1.5 align-middle">
                <div className="flex items-center gap-3" title={`${r.name}: ${fmt(r.g, 0)} g provides 100 kcal`}>
                  <span
                    data-bar
                    className="block h-3 rounded-r-[4px]"
                    style={{
                      ["--b" as string]: bi,
                      width: `${Math.max(1.5, (r.g / max) * 100)}%`,
                      background: r.highlight ? "var(--forest)" : r.kind === "snack" ? "var(--ink-2)" : "var(--sage)",
                    }}
                  />
                  <span className={`whitespace-nowrap text-sm ${r.highlight ? "font-semibold" : "text-ink-2"}`}>{fmt(r.g, 0)} g</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="mt-3 text-sm text-ink-2">{caption}</figcaption>
    </figure>
  );
}
