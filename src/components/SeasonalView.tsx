"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/Photo";
import { fruits } from "@/lib/data";
import { MONTHS, MONTHS_SHORT, REGIONS, climateSeason, getRegion, seasonStatus } from "@/lib/regions";
import { usePrefs } from "@/lib/store";
import { useCurrentMonth } from "@/lib/useNow";
import type { Fruit, RegionCode } from "@/lib/types";

function FruitRow({ list, note }: { list: Fruit[]; note: (f: Fruit) => string }) {
  return (
    <ul className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {list.map((f, i) => (
        <li key={f.slug} data-reveal="roll" style={{ "--i": i % 5 } as React.CSSProperties}>
          <Link href={`/fruits/${f.slug}`} className="group card block overflow-hidden h-full" style={{ "--fruit": f.color } as React.CSSProperties}>
            <div className="relative aspect-[4/3] overflow-hidden fruit-tint">
              <Photo img={f.image} sizes="(min-width:1024px) 18vw, 45vw" className="transition-transform duration-500 group-hover:scale-[1.04]" />
            </div>
            <div className="px-4 py-3">
              <p className="display text-xl group-hover:text-forest-2">{f.name}</p>
              <p className="text-sm text-ink-2">{note(f)}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SeasonalView() {
  const [prefs, setPrefs] = usePrefs();
  const now = useCurrentMonth();
  const [picked, setPicked] = useState<number | null>(null);
  const month = picked ?? now ?? 1;
  const region = getRegion(prefs.region);
  const next = (month % 12) + 1;

  const status = (f: Fruit, m = month) => seasonStatus(f, region.code, m);
  const local = fruits.filter((f) => ["in", "starting", "ending"].includes(status(f)));
  const yearRound = fruits.filter((f) => status(f) === "year-round");
  const coming = fruits.filter((f) => status(f) === "out" && ["in", "starting"].includes(status(f, next)));
  const imported = fruits.filter((f) => status(f) === "imported" || status(f) === "unknown");
  const grown = fruits.filter((f) => f.seasons[region.code]).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div>
      <div className="rounded-[2rem] bg-mist px-5 py-7 md:px-10 md:py-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <label className="block">
            <span className="block text-sm font-semibold text-ink-2">I live in</span>
            <select
              className="field mt-1 text-lg font-semibold"
              value={region.code}
              onChange={(e) => setPrefs((p) => ({ ...p, region: e.target.value as RegionCode, chosen: true }))}
            >
              {REGIONS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <p className="text-[0.95rem] text-ink-2 max-w-md">
            {MONTHS[month - 1]} is {climateSeason(month, region.hemisphere)} in {region.name} ({region.hemisphere}ern hemisphere). {region.note}
          </p>
        </div>
        <div role="radiogroup" aria-label="Month" className="mt-6 grid grid-cols-6 lg:grid-cols-12 gap-1.5">
          {MONTHS_SHORT.map((m, i) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={month === i + 1}
              aria-label={MONTHS[i] + (now === i + 1 ? " (this month)" : "")}
              onClick={() => setPicked(i + 1)}
              className={`relative rounded-xl py-2.5 text-sm font-semibold transition-colors ${month === i + 1 ? "bg-forest-2 text-paper" : "bg-paper text-ink hover:bg-paper/70"}`}
            >
              {m}
              {now === i + 1 && <span aria-hidden className={`absolute left-1/2 bottom-1 h-1 w-1 -translate-x-1/2 rounded-full ${month === i + 1 ? "bg-paper" : "bg-forest-2"}`} />}
            </button>
          ))}
        </div>
      </div>

      <section className="mt-12" aria-labelledby="local-h">
        <h2 id="local-h" className="display text-[clamp(2rem,4vw,3rem)]">Local harvest in {MONTHS[month - 1]}</h2>
        {local.length ? (
          <FruitRow list={local} note={(f) => ({ starting: "Season starting", ending: "Season ending" } as Record<string, string>)[status(f)] ?? "In season"} />
        ) : (
          <p className="mt-4 text-ink-2">None of our fruits has its main local harvest in {region.name} this month.</p>
        )}
      </section>

      {coming.length > 0 && (
        <section className="mt-14" aria-labelledby="coming-h">
          <h2 id="coming-h" className="display text-3xl">Coming in {MONTHS[next - 1]}</h2>
          <FruitRow list={coming} note={() => "Season starts next month"} />
        </section>
      )}

      {yearRound.length > 0 && (
        <section className="mt-14" aria-labelledby="yr-h">
          <h2 id="yr-h" className="display text-3xl">Grown locally all year</h2>
          <FruitRow list={yearRound} note={() => "Year-round"} />
        </section>
      )}

      <section className="mt-16" aria-labelledby="cal-h">
        <h2 id="cal-h" className="display text-[clamp(2rem,4vw,3rem)]">The {region.name} calendar</h2>
        <p className="mt-2 text-sm text-ink-2">Typical local harvest months. Darker squares show the season; the outlined column is the selected month. Tap a month name to switch.</p>
        <div className="relative mt-6 overflow-x-auto card p-4 md:p-6">
          <table className="w-full min-w-[42rem] text-sm border-separate border-spacing-y-1">
            <thead>
              <tr>
                <th scope="col" className="text-left font-normal text-ink-2 w-40">Fruit</th>
                {MONTHS_SHORT.map((m, i) => (
                  <th key={m} scope="col" className={`font-normal ${i + 1 === month ? "text-forest font-semibold" : "text-ink-2"}`}>
                    <button type="button" className="hover:underline" onClick={() => setPicked(i + 1)} aria-label={`Show ${MONTHS[i]}`}>
                      {m}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grown.map((f) => (
                <tr key={f.slug}>
                  <th scope="row" className="text-left font-normal pr-3">
                    <Link href={`/fruits/${f.slug}`} className="link">{f.name}</Link>
                  </th>
                  {MONTHS.map((m, i) => {
                    const on = f.seasons[region.code]!.includes(i + 1);
                    return (
                      <td key={m} className="px-[2px]">
                        <span
                          className={`block h-5 rounded-[3px] ${on ? "bg-forest-2" : "bg-parchment"} ${i + 1 === month ? "ring-2 ring-sun ring-offset-1 ring-offset-paper" : ""}`}
                          title={`${f.name}, ${m}: ${on ? "local season" : "not in local season"}`}
                        >
                          <span className="sr-only">{on ? "In season" : "Not in season"}</span>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {imported.length > 0 && (
        <section className="mt-14 panel p-6 md:p-8" aria-labelledby="imp-h">
          <h2 id="imp-h" className="display text-2xl">Usually imported in {region.name}</h2>
          <p className="mt-3 text-[0.95rem]">
            {imported.map((f, i) => (
              <span key={f.slug}>
                {i > 0 && ", "}
                <Link href={`/fruits/${f.slug}`} className="link">{f.name}</Link>
              </span>
            ))}
            .
          </p>
          <p className="mt-2 text-sm text-ink-2">
            Either not commercially grown here, or we don&rsquo;t yet have reliable season data. Imported and frozen fruit is still good fruit.
          </p>
        </section>
      )}

      <aside className="mt-8 mb-6 text-sm text-ink-2 max-w-3xl">
        Seasons here are an editorial summary of typical local harvest windows from general growing calendars, not a dataset. They vary with
        variety, altitude and weather. We don&rsquo;t show prices: we have not found reliable, current price data that works across countries.
      </aside>
    </div>
  );
}
