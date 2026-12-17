"use client";

import { MONTHS, MONTHS_SHORT, REGIONS, describeWindow } from "@/lib/regions";
import { usePrefs } from "@/lib/store";
import { useCurrentMonth } from "@/lib/useNow";
import type { Fruit } from "@/lib/types";

export function SeasonCalendar({ fruit }: { fruit: Fruit }) {
  const [prefs] = usePrefs();
  const month = useCurrentMonth();
  const regions = [...REGIONS].sort((a, b) => (a.code === prefs.region ? -1 : b.code === prefs.region ? 1 : 0));

  return (
    <div className="relative overflow-x-auto -mx-5 px-5">
      <table className="w-full min-w-[40rem] text-sm border-separate border-spacing-y-1.5">
        <caption className="sr-only">Typical local harvest months for {fruit.name} by region</caption>
        <thead>
          <tr>
            <th scope="col" className="text-left font-normal text-ink-2 w-36">Region</th>
            {MONTHS_SHORT.map((m, i) => (
              <th key={m} scope="col" className={`font-normal text-center ${month === i + 1 ? "text-forest font-semibold" : "text-ink-2"}`}>
                <abbr title={MONTHS[i]} className="no-underline">{m}</abbr>
                {month === i + 1 && <span className="sr-only"> (this month)</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {regions.map((r) => {
            const win = fruit.seasons[r.code];
            const mine = r.code === prefs.region;
            return (
              <tr key={r.code}>
                <th scope="row" className={`text-left pr-3 ${mine ? "font-semibold" : "font-normal"}`}>
                  {r.name}
                  {mine && <span className="sr-only"> (your region)</span>}
                  <span className="block text-xs font-normal text-ink-2">{win ? describeWindow(win) : "Imported or not documented"}</span>
                </th>
                {MONTHS.map((m, i) => {
                  const on = win?.includes(i + 1);
                  return (
                    <td key={m} className="px-[2px]">
                      <span
                        className={`block h-6 rounded-[3px] ${on ? "bg-forest" : "bg-parchment"} ${month === i + 1 ? "ring-2 ring-offset-1 ring-offset-paper ring-ink/60" : ""}`}
                        title={`${r.name}, ${m}: ${on ? "typical local season" : "not in local season"}`}
                      >
                        <span className="sr-only">{on ? "In season" : "Not in season"}</span>
                      </span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
