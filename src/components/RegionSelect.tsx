"use client";

import { REGIONS, getRegion } from "@/lib/regions";
import { usePrefs } from "@/lib/store";
import type { RegionCode } from "@/lib/types";

export function RegionSelect({ compact = false, showUnits = false }: { compact?: boolean; showUnits?: boolean }) {
  const [prefs, setPrefs] = usePrefs();
  return (
    <div className="flex items-center gap-4 flex-wrap">
      <label className="flex items-center gap-2 text-[0.95rem]">
        <span className={compact ? "sr-only" : "text-ink-2"}>Your region</span>
        <select
          className={`field ${compact ? "py-1.5 text-sm" : ""}`}
          value={prefs.region}
          onChange={(e) => {
            const region = getRegion(e.target.value);
            setPrefs((p) => ({ ...p, region: region.code as RegionCode, units: p.chosen ? p.units : region.units, chosen: true }));
          }}
        >
          {REGIONS.map((r) => (
            <option key={r.code} value={r.code}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      {showUnits && (
        <div role="radiogroup" aria-label="Measurement units" className="flex gap-1.5">
          {(["metric", "imperial"] as const).map((u) => (
            <button
              key={u}
              type="button"
              role="radio"
              aria-checked={prefs.units === u}
              className="chip"
              onClick={() => setPrefs((p) => ({ ...p, units: u, chosen: true }))}
            >
              {u === "metric" ? "Grams" : "Ounces"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
