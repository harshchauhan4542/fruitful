"use client";

import Link from "next/link";
import { FavouriteButton } from "@/components/FruitActions";
import { Credit } from "@/components/Photo";
import { Slice } from "@/components/ui/Slice";
import { CountUp } from "@/components/motion/CountUp";
import { Icon } from "@/components/ui/Icon";
import { bestFor, fruitForDay, topNutrient, whyEat } from "@/lib/highlights";
import { NUTRIENTS, fmt, scale } from "@/lib/nutrition";
import { getRegion, seasonStatus } from "@/lib/regions";
import { usePrefs } from "@/lib/store";
import { useToday } from "@/lib/useNow";

export function FruitOfTheDay() {
  const today = useToday();
  const [prefs] = usePrefs();
  if (!today) return <Skeleton />;

  const [y, m, d] = today.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const f = fruitForDay(date);
  const n = f.nutrients;
  const g = f.serving.g;
  const reasons = whyEat(f, 3);
  const best = bestFor(f);
  const top = topNutrient(f);
  const region = getRegion(prefs.region);
  const season = seasonStatus(f, region.code, m);
  const caution = f.precautions.find((p) => p.severe) ?? null;
  const dateLabel = date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  const stats = [
    { label: "Calories", value: `${fmt(scale(n.energy, g), 0)}`, unit: "kcal" },
    { label: "Fibre", value: fmt(scale(n.fibre, g), 1), unit: "g" },
    { label: "Natural sugar", value: fmt(scale(n.sugars, g), 1), unit: "g" },
    top ? { label: NUTRIENTS[top.k].label, value: `${fmt(top.pct, 0)}%`, unit: "of a day" } : null,
  ].filter(Boolean) as { label: string; value: string; unit: string }[];

  return (
    <article aria-labelledby="fotd-name" style={{ "--fruit": f.color } as React.CSSProperties}>
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <Slice img={f.image} color={f.color} sizes="(min-width:1024px) 34rem, 90vw" cut eager vt={f.slug} className="mx-auto w-full max-w-[30rem]" />
          <Credit img={f.image} className="mt-4 text-center" />
        </div>
        <div className="lg:col-span-7">
          <p className="text-[0.95rem] text-ink-2">
            <span className="font-semibold text-ink">Fruit of the day</span>, {dateLabel}
            {(season === "in" || season === "starting" || season === "year-round") && (
              <>
                <br className="sm:hidden" />
                <span className="sm:ml-3 inline-flex items-center gap-1.5 text-forest-2 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-forest-2" aria-hidden />
                  {season === "year-round" ? `Grown all year in ${region.name}` : `In season in ${region.name}`}
                </span>
              </>
            )}
          </p>
          <h2 id="fotd-name" className="display-xl mt-4 text-[clamp(3.6rem,10vw,8.5rem)] break-words">
            {f.name}
          </h2>
          <p className="mt-3 italic text-ink-2">{f.scientificName}</p>
          <p className="mt-5 text-lg text-ink-2 measure">{f.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/fruits/${f.slug}`} className="btn btn-primary">
              See everything about {f.name.toLowerCase()}
            </Link>
            <FavouriteButton slug={f.slug} name={f.name} className="btn btn-ghost" />
          </div>
        </div>
      </div>

      <dl data-reveal="rise" className="label-strip mt-14" style={{ "--cols": stats.length } as React.CSSProperties}>
        {stats.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>
              <CountUp value={s.value} className="num" />
              <span className="unit">{s.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-ink-3">
        Per {f.serving.label.toLowerCase()} ({g} g). USDA FoodData Central{f.source.ref !== "usda-fdc" ? " / ICMR-NIN" : ""}.
      </p>

      <h3 className="display mt-14 text-3xl">Why eat it today</h3>
      <ul className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-3">
        {reasons.map((r, i) => (
          <li key={r.text} data-reveal="rise" style={{ "--i": i } as React.CSSProperties} className="border-t border-rule pt-4">
            <span className="grid h-9 w-9 place-items-center rounded-full text-ink" style={{ background: "color-mix(in srgb, var(--fruit) 34%, var(--paper))" }}>
              <Icon name={r.icon} />
            </span>
            <p className="mt-3">{r.text}</p>
          </li>
        ))}
      </ul>
      {best.length > 0 && (
        <p className="mt-8 text-ink-2">
          {f.name} is one of the three best fruits to{" "}
          {best.map((b, i) => (
            <span key={b.goal.id}>
              {i > 0 && (i === best.length - 1 ? " and " : ", ")}
              <Link href={`/goals?i=${b.intent}`} className="link font-semibold">
                {b.goal.title.charAt(0).toLowerCase() + b.goal.title.slice(1)}
              </Link>
            </span>
          ))}
          .
        </p>
      )}
      {caution && (
        <p className="mt-6 flex gap-2 rounded-xl bg-alert-tint px-4 py-3 text-sm text-alert max-w-3xl">
          <Icon name="warn" className="mt-0.5 text-base flex-none" />
          <span>{caution.t.split(/(?<=\.)\s/)[0]}</span>
        </p>
      )}
    </article>
  );
}

function Skeleton() {
  return (
    <div className="grid items-center gap-14 lg:grid-cols-12 min-h-[34rem]" aria-busy="true">
      <div className="lg:col-span-5"><div className="mx-auto aspect-square w-full max-w-[30rem] rounded-full bg-parchment" /></div>
      <div className="lg:col-span-7 grid gap-4">
        <div className="h-5 w-64 rounded bg-parchment" />
        <div className="h-28 w-3/4 rounded-xl bg-parchment" />
        <div className="h-4 w-full rounded bg-parchment" />
        <p className="sr-only">Loading today’s fruit</p>
      </div>
    </div>
  );
}
