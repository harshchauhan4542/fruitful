import type { Metadata } from "next";
import Link from "next/link";
import { GRADE_INFO, GradeMark } from "@/components/Evidence";
import { fruits, references } from "@/lib/data";
import { GOALS } from "@/lib/recommend";
import type { Grade } from "@/lib/types";

export const metadata: Metadata = {
  title: "How we work",
  description: "Where Fruitful's nutrition data comes from, how we grade evidence, how recommendations are calculated, and what we don't know.",
};

const SOURCES = ["usda-fdc", "nvif", "ifct2017", "fda-dv", "who-healthy-diet", "who-sugars", "atkinson2008", "monash"];

export default function AboutPage() {
  const usdaCount = fruits.filter((f) => f.source.ref === "usda-fdc").length;
  return (
    <div className="mx-auto max-w-[80rem] px-5 md:px-10 pt-12">
      <header className="grid gap-6 lg:grid-cols-12 items-end">
        <h1 className="lg:col-span-7 display text-[clamp(2.4rem,6vw,4rem)] text-forest">How we work</h1>
        <p className="lg:col-span-5 text-[1.1rem] text-ink-2 measure">
          Fruitful is an independent educational project. It is free, has no advertising and no sponsors, and needs no account.
        </p>
      </header>

      <div className="mt-16 grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-7 prose-mag text-[1.08rem]">
          <h2>Where the numbers come from</h2>
          <p>
            {usdaCount} of our {fruits.length} fruits use values from USDA FoodData Central, SR Legacy (2018), the most complete openly
            available food composition database. Each fruit page names the exact USDA entry and its FDC ID, so you can check it.
          </p>
          <p>
            Amla is not in the USDA database. Its values come from the ICMR-National Institute of Nutrition&rsquo;s{" "}
            <em>Nutritive Value of Indian Foods</em>. We note where that source reports crude fibre rather than dietary fibre, and where values
            vary widely between samples.
          </p>
          <p>
            Where a source does not report a nutrient, we show &ldquo;Not reported&rdquo;. We never fill gaps with estimates from other
            fruits. Serving sizes come from USDA portion weights; where we derive one (for example, ten lychees from a single-fruit weight) or
            estimate one (amla), the page says so.
          </p>
          <p>
            Indian (IFCT 2017), British (McCance and Widdowson&rsquo;s) and Australian (AUSNUT) food composition tables are valuable sources that
            we plan to show alongside USDA values for regional varieties as the database grows. Today, every value on the site comes from the
            source named on its page.
          </p>

          <h2 id="grades">How we grade evidence</h2>
          <p>Every health statement on a fruit page carries one of four grades.</p>
          <dl className="not-prose my-8 grid gap-3 sm:grid-cols-2">
            {(Object.keys(GRADE_INFO) as Grade[]).map((g) => (
              <div key={g} className="card grid grid-cols-[auto_1fr] items-start gap-4 p-4">
                <GradeMark grade={g} />
                <div>
                  <dt className="font-semibold">{GRADE_INFO[g].name}</dt>
                  <dd className="text-ink-2">{GRADE_INFO[g].description}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p>
            Composition facts (how much vitamin C is in 100 g, for example) are grade A because they are measured values. Claims about health
            outcomes need human studies, and we grade them by the strength of those studies. A grade D statement usually describes a popular
            belief so that we can say clearly that it is not supported.
          </p>

          <h2>How recommendations work</h2>
          <p>
            The goal finder uses simple, published rules rather than a black box. Each goal ranks fruit by nutrients per practical serving
            or per 100 kcal, and the page shows the numbers behind every position:
          </p>
          <ul>
            {GOALS.map((g) => (
              <li key={g.id}>
                <strong>{g.title}.</strong> {g.rule}
              </li>
            ))}
          </ul>
          <p>Daily Values are the US FDA reference amounts. Other countries use slightly different reference values.</p>

          <h2>Seasons and prices</h2>
          <p>
            Season calendars are an editorial summary of typical local harvest months for six regions, compiled from general growing calendars.
            They are indicative, not a dataset. We do not publish prices, because we have not found reliable, current price data that works
            across countries. Where cost matters (snack swaps, comparisons), you can enter your own local prices; they stay in your browser.
          </p>

          <h2>What Fruitful is not</h2>
          <p>
            Fruitful is not medical advice. Fruit doesn&rsquo;t cure or treat disease and is not a substitute for medicines. If you have a medical
            condition, are pregnant or take medication, talk to a qualified professional. Our <Link href="/learn/safety">safety guide</Link>{" "}
            lists the documented exceptions where some fruits need care.
          </p>

          <h2>Privacy</h2>
          <p>
            There are no accounts, cookies for tracking, or analytics. Favourites, shopping lists, recently viewed fruits, region and any prices
            you enter are saved in your browser&rsquo;s local storage and never leave your device. Sharing to WhatsApp happens only when you
            press the button.
          </p>
        </div>

        <aside className="lg:col-span-4 lg:col-start-9">
          <div className="lg:sticky lg:top-24 bg-parchment p-6">
            <h2 className="display text-2xl">Key sources</h2>
            <ul className="mt-4 grid gap-3 text-sm">
              {SOURCES.map((id) => (
                <li key={id}>
                  <a className="link" href={references[id].url} target="_blank" rel="noopener noreferrer">
                    {references[id].text}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm">
              <Link href="/credits" className="link">Photo credits and licences</Link>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
