import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Citations, Cite, GradeMark, ReferenceList, GRADE_INFO } from "@/components/Evidence";
import { FruitActions, RecordVisit } from "@/components/FruitActions";
import { NutrientPanel } from "@/components/NutrientPanel";
import { Credit } from "@/components/Photo";
import { SeasonCalendar } from "@/components/SeasonCalendar";
import { KcalBars } from "@/components/charts/KcalBars";
import { Waffle } from "@/components/charts/Waffle";
import { categoryLabels, fruits, getFruit, snacks } from "@/lib/data";
import { NUTRIENTS, fmt, giBand, glBand, glycaemicLoad, pctDV, scale } from "@/lib/nutrition";
import { quickTake, topNutrient, whyEat } from "@/lib/highlights";
import { Icon } from "@/components/ui/Icon";
import { Slice } from "@/components/ui/Slice";
import { CountUp } from "@/components/motion/CountUp";
import { Tabs } from "@/components/ui/Tabs";
import { GOALS, recommend } from "@/lib/recommend";

// All fruit pages are prerendered, and there is deliberately no loading.tsx so the
// photo can morph from the list into the page in one commit. Blocking is intended.
export const instant = false;

export function generateStaticParams() {
  return fruits.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/fruits/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const f = getFruit(slug);
  if (!f) return {};
  const n = f.nutrients;
  return {
    title: `${f.name} nutrition: calories, fibre, vitamins`,
    description: `${f.name} (${f.scientificName}): ${fmt(n.energy)} kcal, ${n.fibre == null ? "fibre not reported" : `${fmt(n.fibre, 1)} g fibre`} and ${fmt(n.vitC)} mg vitamin C per 100 g. Serving sizes, evidence-graded benefits, precautions and seasons.`,
    openGraph: { images: [{ url: f.image.src, alt: f.image.alt }] },
  };
}

const goalRanks = Object.fromEntries(GOALS.map((g) => [g.id, recommend(g.id, fruits).ranked.map((r) => r.fruit.slug)]));

export default async function FruitPage({ params }: PageProps<"/fruits/[slug]">) {
  const { slug } = await params;
  const f = getFruit(slug);
  if (!f) notFound();

  const n = f.nutrients;
  const g = f.serving.g;
  const cites = new Citations();
  // Register citations in reading order so numbering is stable.
  cites.n(f.source.ref);
  f.claims.forEach((c) => c.r.forEach((r) => cites.n(r)));
  f.precautions.forEach((p) => p.r.forEach((r) => cites.n(r)));
  if (f.gi != null) cites.n("atkinson2008");
  cites.n("fda-dv");

  const top = topNutrient(f);
  const reasons = whyEat(f, 4);
  const quick = quickTake(f);
  const fibreServing = scale(n.fibre, g);

  const goals = GOALS.map((goal) => ({ goal, rank: goalRanks[goal.id].indexOf(f.slug) + 1 })).filter((x) => x.rank > 0 && x.rank <= 8);
  const gl = glycaemicLoad(f.gi, n, g);
  const related = fruits.filter((x) => x.category === f.category && x.slug !== f.slug).slice(0, 4);

  const kcalItems = [
    { id: f.slug, name: f.name, nutrients: n, highlight: true },
    ...["apple", "banana", "grapes", "dates"].filter((s) => s !== f.slug).slice(0, 3).map((s) => {
      const x = getFruit(s)!;
      return { id: x.slug, name: x.name, nutrients: x.nutrients };
    }),
    ...["chips", "chocolate"].map((id) => {
      const s = snacks.find((x) => x.id === id)!;
      return { id: s.id, name: s.name, nutrients: s.nutrients, kind: "snack" as const };
    }),
  ];

  const shareText = `${f.name} (per ${f.serving.label.toLowerCase()}, ${g} g): ${fmt(scale(n.energy, g), 0)} kcal${fibreServing != null ? `, ${fmt(fibreServing, 1)} g fibre` : ""}${n.vitC != null ? `, ${fmt(scale(n.vitC, g), 0)} mg vitamin C` : ""}. Source: ${f.source.ref === "usda-fdc" ? "USDA FoodData Central" : "ICMR-NIN"}. Via Fruitful.`;

  const severe = f.precautions.filter((p) => p.severe);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${f.name} nutrition`,
    about: { "@type": "Thing", name: f.name, alternateName: f.scientificName },
    description: f.intro,
  };


  const stats = [
    { label: "Calories", value: fmt(scale(n.energy, g), 0), unit: "kcal" },
    { label: "Fibre", value: fibreServing == null ? "n/a" : fmt(fibreServing, 1), unit: fibreServing == null ? "" : "g", sub: fibreServing == null ? "Not reported" : `${fmt(pctDV("fibre", fibreServing), 0)}% of a day` },
    { label: "Natural sugar", value: n.sugars == null ? "n/a" : fmt(scale(n.sugars, g), 1), unit: n.sugars == null ? "" : "g" },
    { label: "Water", value: n.water == null ? "n/a" : fmt(n.water, 0), unit: n.water == null ? "" : "%" },
    top && top.pct >= 5 ? { label: NUTRIENTS[top.k].label, value: fmt(top.pct, 0), unit: "%", sub: "of a day’s needs" } : null,
  ].filter(Boolean) as { label: string; value: string; unit: string; sub?: string }[];

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "nutrition", label: "Nutrition" },
    { id: "evidence", label: "Health evidence", badge: String(f.claims.length) },
    { id: "season", label: "Season" },
    { id: "safety", label: "Safety", badge: severe.length ? "Important" : f.precautions.length ? String(f.precautions.length) : undefined, tone: severe.length ? ("alert" as const) : undefined },
  ];

  return (
    <article style={{ "--fruit": f.color } as React.CSSProperties}>
      <RecordVisit slug={f.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* Hero */}
      <header className="mx-auto max-w-[80rem] px-5 md:px-10 pt-6 md:pt-10">
        <nav aria-label="Breadcrumb" className="text-sm font-medium text-ink-2">
          <Link href="/fruits" className="hover:text-ink">Fruits</Link>
          <span aria-hidden className="mx-2 text-ink-3">/</span>
          <Link href={`/fruits?category=${f.category}`} className="hover:text-ink">{categoryLabels[f.category]}</Link>
        </nav>
        <div className="mt-6 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <h1 className="display-xl text-[clamp(3.4rem,9vw,7.5rem)] break-words">{f.name}</h1>
            <p className="mt-3 text-lg italic text-ink-2">{f.scientificName}</p>
            <p className="mt-6 text-lg leading-relaxed measure">{f.intro}</p>
            <dl className="mt-6 grid gap-1 text-[0.95rem] measure">
              <div><dt className="inline text-ink-2">Serving: </dt><dd className="inline font-semibold">{f.serving.label}, {g} g{f.serving.estimated && <span className="font-normal text-ink-2"> (estimated)</span>}</dd></div>
              <div><dt className="inline text-ink-2">Native to: </dt><dd className="inline">{f.nativeTo}</dd></div>
              {f.aka.length > 0 && (
                <div><dt className="inline text-ink-2">Also called: </dt><dd className="inline">{f.aka.map((a) => a.name).join(", ")}</dd></div>
              )}
            </dl>
            <div className="mt-7">
              <FruitActions slug={f.slug} name={f.name} shareText={shareText} />
            </div>
          </div>
          <figure className="lg:col-span-5 order-1 lg:order-2">
            <Slice img={f.image} color={f.color} vt={f.slug} sizes="(min-width: 1024px) 30rem, 80vw" preload className="mx-auto w-full max-w-[26rem] lg:max-w-none" />
            <Credit img={f.image} className="mt-3 text-center" />
          </figure>
        </div>
      </header>

      {/* At a glance */}
      <section className="mx-auto max-w-[80rem] px-5 md:px-10 mt-12" aria-labelledby="glance-h">
        <h2 id="glance-h" className="sr-only">At a glance, per serving</h2>
        <dl className="label-strip" style={{ "--cols": stats.length } as React.CSSProperties}>
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>
                <CountUp value={s.value} className="num" />
                {s.unit && <span className="unit">{s.unit}</span>}
                {s.sub && <span className="block text-xs text-ink-3">{s.sub}</span>}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-ink-3">
          Per {f.serving.label.toLowerCase()} ({g} g); water per 100 g. {f.source.ref === "usda-fdc" ? "USDA FoodData Central" : "ICMR-NIN"}
          <Cite ids={[f.source.ref, "fda-dv"]} cites={cites} />
        </p>
      </section>

      {/* The five-second version */}
      <section className="mx-auto max-w-[80rem] px-5 md:px-10 mt-10" aria-labelledby="short-h">
        <h2 id="short-h" className="display text-2xl">The short version</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl px-6 py-5" style={{ background: "color-mix(in srgb, var(--fruit) 16%, var(--paper))", borderLeft: "4px solid var(--fruit)" }}>
            <p className="text-sm font-semibold text-ink-2">Good for</p>
            {quick.good.length > 0 ? (
              <ul className="mt-2 grid gap-1.5">
                {quick.good.map((b) => (
                  <li key={b.goal.id} className="flex items-baseline gap-3">
                    <span className="tnum text-sm font-semibold text-ink-2 w-14 flex-none">#{b.rank} of {fruits.length}</span>
                    <Link href={`/goals?i=${b.intent}`} className="display text-xl md:text-2xl hover:text-forest-2">
                      {b.goal.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 display text-xl md:text-2xl">Variety: it isn&rsquo;t a top-five pick for any single goal, but it still counts towards your daily fruit.</p>
            )}
          </div>
          {severe.length > 0 ? (
            <aside className="rounded-2xl bg-alert-tint border border-alert/25 px-6 py-5" aria-labelledby="warn-h">
              <h3 id="warn-h" className="flex items-center gap-2 text-sm font-bold text-alert">
                <Icon name="warn" className="text-base" /> Important safety warning
              </h3>
              {severe.map((p) => (
                <p key={p.t} className="mt-2">
                  {p.t}
                  <Cite ids={p.r} cites={cites} />
                </p>
              ))}
            </aside>
          ) : (
            <div className="rounded-2xl bg-parchment px-6 py-5">
              <p className="text-sm font-semibold text-ink-2">Worth knowing</p>
              <p className="mt-2 text-lg">{quick.watch ?? "Nothing notable for most people."}</p>
              {f.precautions.length > 0 && (
                <a href="#safety" className="link mt-2 inline-block text-sm font-semibold">
                  All safety notes ({f.precautions.length})
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      <div className="mt-10">
        <Tabs tabs={tabs}>
          {/* Overview */}
          <div className="mx-auto max-w-[80rem] px-5 md:px-10 py-10 md:py-14 grid gap-14">
            <section aria-labelledby="why-h" className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 id="why-h" className="display text-3xl md:text-4xl">Why eat {f.name.toLowerCase()}?</h2>
                <p className="mt-3 text-ink-2">Worked out from the nutrient data and graded evidence, not marketing.</p>
              </div>
              <ul className="lg:col-span-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
                {reasons.map((r, ri) => (
                  <li key={r.text} data-reveal="rise" style={{ "--i": ri } as React.CSSProperties} className="border-t border-rule pt-4 flex gap-4">
                    <span className="fruit-tint-strong grid h-10 w-10 flex-none place-items-center rounded-full text-xl text-ink">
                      <Icon name={r.icon} />
                    </span>
                    <span className="leading-relaxed">{r.text}</span>
                  </li>
                ))}
                {reasons.length === 0 && <li className="text-ink-2">No single nutrient stands out per serving; it adds variety and water to your day.</li>}
              </ul>
            </section>

            <section aria-labelledby="comp-h" className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 id="comp-h" className="display text-3xl md:text-4xl">What 100 g is made of</h2>
                <p className="mt-3 text-ink-2">One hundred squares, one gram each. Most fruit is mostly water; the rest is sugar, fibre and a little protein and fat.</p>
              </div>
              <div className="lg:col-span-8 border-t-2 border-sage pt-6">
                <Waffle nutrients={n} name={f.name} />
              </div>
            </section>

            <section aria-labelledby="kcal-h" className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 id="kcal-h" className="display text-3xl md:text-4xl">What 100 calories looks like</h2>
                <p className="mt-3 text-ink-2">How many grams of food give you 100 kcal. More grams means a bigger, slower portion for the same energy.</p>
              </div>
              <div className="lg:col-span-8 border-t-2 border-sage pt-6">
                <KcalBars items={kcalItems} caption={`Grams per 100 kcal: ${f.name} against other fruits and two common snacks (USDA data).`} />
              </div>
            </section>
          </div>

          {/* Nutrition */}
          <div className="mx-auto max-w-[80rem] px-5 md:px-10 py-10 md:py-14 grid gap-10">
            <div>
              <h2 className="display text-3xl md:text-4xl">Nutrition facts</h2>
              <p className="mt-2 text-sm text-ink-2 max-w-3xl">
                Source: {f.source.label}
                {f.source.id && <> ({f.source.id})</>}
                <Cite ids={[f.source.ref]} cites={cites} />. Edible part, raw.{f.source.note && <> {f.source.note}</>}
              </p>
            </div>
            <NutrientPanel fruit={f} />
            <section aria-labelledby="gi-h" className="panel p-6 md:p-8 grid gap-6 md:grid-cols-12 items-center">
              <div className="md:col-span-5">
                <h3 id="gi-h" className="display text-2xl md:text-3xl">Blood sugar</h3>
                <p className="mt-2 text-ink-2">
                  {f.gi != null ? <>GI is an approximate mean from international testing; ripeness and variety change it.<Cite ids={["atkinson2008"]} cites={cites} /></> : <>We have no reliable glycaemic index value for {f.name.toLowerCase()}, so we don&rsquo;t show one.</>}{" "}
                  <Link href="/learn/glycemic-index" className="link">How to read GI and GL</Link>
                </p>
              </div>
              <dl className="md:col-span-7 grid grid-cols-3 gap-3">
                <div className="card p-4">
                  <dt className="text-sm font-semibold text-ink-2">Glycaemic index</dt>
                  <dd className="mt-1 text-3xl font-bold tnum">{f.gi ?? "n/a"}</dd>
                  {f.gi != null && <dd className="text-sm text-ink-2">{giBand(f.gi)}</dd>}
                </div>
                <div className="card p-4">
                  <dt className="text-sm font-semibold text-ink-2">Glycaemic load</dt>
                  <dd className="mt-1 text-3xl font-bold tnum">{gl != null ? fmt(gl, 0) : "n/a"}</dd>
                  {gl != null && <dd className="text-sm text-ink-2">{glBand(gl)}, per serving</dd>}
                </div>
                <div className="card p-4">
                  <dt className="text-sm font-semibold text-ink-2">Carbohydrate</dt>
                  <dd className="mt-1 text-3xl font-bold tnum">{fmt(scale(n.carbs, g), 0)} <span className="text-base font-medium text-ink-2">g</span></dd>
                  <dd className="text-sm text-ink-2">per serving</dd>
                </div>
              </dl>
            </section>
          </div>

          {/* Evidence */}
          <div className="mx-auto max-w-[80rem] px-5 md:px-10 py-10 md:py-14 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="display text-3xl md:text-4xl">What the evidence says</h2>
              <p className="mt-3 text-ink-2">Every claim is graded from A (well established) to D (not supported). <Link href="/about#grades" className="link">How we grade</Link></p>
              <ul className="mt-6 grid gap-2 text-sm">
                {(["A", "B", "C", "D"] as const).map((gr) => (
                  <li key={gr} className="flex items-center gap-3"><GradeMark grade={gr} /> <span className="text-ink-2">{GRADE_INFO[gr].name}</span></li>
                ))}
              </ul>
              {goals.length > 0 && (
                <div className="mt-8">
                  <p className="font-semibold">Where it ranks</p>
                  <ul className="mt-2 grid gap-1">
                    {goals.map(({ goal, rank }) => (
                      <li key={goal.id} className="flex justify-between gap-4 text-sm border-b border-rule py-2">
                        <span>{goal.title}</span>
                        <span className="font-semibold tnum">#{rank} of {fruits.length}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <ul className="lg:col-span-8 grid gap-4 content-start">
              {f.claims.map((c) => (
                <li key={c.t} className="card p-5 md:p-6 flex gap-4">
                  <GradeMark grade={c.g} />
                  <div>
                    <p className="text-[1.05rem] leading-relaxed">
                      {c.t}
                      <Cite ids={c.r} cites={cites} />
                    </p>
                    <p className="mt-1 text-sm text-ink-2">
                      {GRADE_INFO[c.g].name}.{c.r.length === 0 && " This summarises the lack of good human studies."}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Season */}
          <div className="mx-auto max-w-[80rem] px-5 md:px-10 py-10 md:py-14">
            <h2 className="display text-3xl md:text-4xl">When it&rsquo;s in season</h2>
            <p className="mt-3 text-ink-2 measure">
              Typical local harvest months by region, from general growing calendars. Variety, latitude and weather shift them, and imports fill the gaps. {f.seasonNote}
            </p>
            <div className="mt-8 card p-4 md:p-6">
              <SeasonCalendar fruit={f} />
            </div>
          </div>

          {/* Safety */}
          <div className="mx-auto max-w-[80rem] px-5 md:px-10 py-10 md:py-14 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="display text-3xl md:text-4xl">Before you eat</h2>
              <p className="mt-3 text-ink-2">
                Any food can cause an allergic reaction. If you are pregnant, have kidney disease or take regular medication, check diet changes with a health professional.
              </p>
              <Link href="/learn/safety" className="link mt-4 inline-block">Read the fruit safety guide</Link>
            </div>
            <ul className="lg:col-span-8 grid gap-4 content-start">
              {f.precautions.map((p) => (
                <li key={p.t} className={`rounded-[1.25rem] p-5 md:p-6 flex gap-4 ${p.severe ? "bg-alert-tint border border-alert/25" : "card"}`}>
                  <Icon name={p.severe ? "warn" : "info"} className={`text-xl mt-0.5 ${p.severe ? "text-alert" : "text-forest-2"}`} />
                  <p className="leading-relaxed">
                    {p.t}
                    <Cite ids={p.r} cites={cites} />
                  </p>
                </li>
              ))}
              {f.precautions.length === 0 && <li className="card p-6 text-ink-2">No specific precautions are recorded for {f.name.toLowerCase()} beyond general food-allergy awareness.</li>}
            </ul>
          </div>
        </Tabs>
      </div>

      {/* Sources + related */}
      <div className="mx-auto max-w-[80rem] px-5 md:px-10 mt-6 border-t border-rule pt-10">
        <details className="group">
          <summary className="cursor-pointer list-none inline-flex items-center gap-2 font-semibold">
            Sources for this page ({cites.order.length})
            <span className="text-forest-2 text-sm group-open:hidden">Show</span>
          </summary>
          <div className="mt-4 max-w-4xl">
            <ReferenceList cites={cites} title="" />
          </div>
        </details>
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-[80rem] px-5 md:px-10 mt-14" aria-labelledby="rel-h">
          <h2 id="rel-h" className="display text-3xl">More {categoryLabels[f.category].toLowerCase()}</h2>
          <ul className="mt-8 grid gap-x-6 gap-y-10 grid-cols-2 md:grid-cols-4">
            {related.map((r, ri) => (
              <li key={r.slug} data-reveal="roll" style={{ "--fruit": r.color, "--i": ri } as React.CSSProperties}>
                <Link href={`/fruits/${r.slug}`} className="group block text-center">
                  <Slice img={r.image} color={r.color} vt={r.slug} sizes="(min-width: 768px) 14rem, 40vw" className="mx-auto w-[75%] transition-transform duration-500 group-hover:rotate-[8deg]" />
                  <div className="mt-3">
                    <p className="display text-xl group-hover:text-forest-2">{r.name}</p>
                    <p className="text-sm text-ink-2 tnum">{fmt(r.nutrients.energy)} kcal per 100 g</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
