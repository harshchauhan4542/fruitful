import Link from "next/link";
import type { ReactNode } from "react";
import { Citations, Cite } from "@/components/Evidence";
import { fruits, getFruit, snacks } from "@/lib/data";
import { fmt, glycaemicLoad, scale } from "@/lib/nutrition";
import { recommend } from "@/lib/recommend";

export interface Article {
  slug: string;
  title: string;
  dek: string;
  image?: string;
  minutes: number;
  Body: (props: { cites: Citations }) => ReactNode;
}

const F = (s: string) => getFruit(s)!;
const per = (slug: string, key: keyof ReturnType<typeof F>["nutrients"], g?: number) => {
  const f = F(slug);
  return scale(f.nutrients[key], g ?? f.serving.g);
};

function Figure({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <figure className="my-10 not-prose">
      {children}
      <figcaption className="mt-3 text-sm text-ink-2">{caption}</figcaption>
    </figure>
  );
}

function Callout({ children }: { children: ReactNode }) {
  return <aside className="my-8 border-l-4 border-forest bg-mist/60 px-6 py-5">{children}</aside>;
}

export const articles: Article[] = [
  {
    slug: "whole-fruit-vs-juice",
    title: "Whole fruit versus fruit juice",
    dek: "Juice keeps the sugar and loses most of the fibre. Here is what changes when fruit goes into a glass.",
    image: "juice",
    minutes: 5,
    Body: ({ cites }) => {
      const juice = snacks.find((s) => s.id === "apple-juice")!;
      const jg = juice.serving.g;
      const rows = [
        { name: "1 medium apple (182 g)", kcal: per("apple", "energy"), sugar: per("apple", "sugars"), fibre: per("apple", "fibre") },
        { name: "1 glass 100% apple juice (240 ml)", kcal: scale(juice.nutrients.energy, jg), sugar: scale(juice.nutrients.sugars, jg), fibre: scale(juice.nutrients.fibre, jg) },
      ];
      return (
        <>
          <p>
            Juice is made from fruit, so it is easy to assume it does the same job. Nutritionally it is a different food. Pressing removes
            the cell walls that hold the fibre, and what is left is mostly water and sugar that your body absorbs quickly.
          </p>
          <Figure caption="USDA FoodData Central, SR Legacy. The juice is unsweetened, with vitamin C added during processing.">
            <table className="w-full tnum text-[0.95rem]">
              <thead>
                <tr className="text-left text-sm text-ink-2 border-b border-sage">
                  <th className="font-normal py-2"></th>
                  <th className="font-normal py-2 text-right">Calories</th>
                  <th className="font-normal py-2 text-right">Sugars</th>
                  <th className="font-normal py-2 text-right">Fibre</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.name} className="border-b border-rule">
                    <th scope="row" className="text-left font-normal py-3">{r.name}</th>
                    <td className="text-right">{fmt(r.kcal, 0)} kcal</td>
                    <td className="text-right">{fmt(r.sugar, 0)} g</td>
                    <td className="text-right font-semibold">{fmt(r.fibre, 1)} g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Figure>
          <h2>Juice counts as free sugar</h2>
          <p>
            The World Health Organization advises keeping &ldquo;free sugars&rdquo; below 10% of daily energy, and ideally below 5%. Its
            definition of free sugars includes the sugars in fruit juices and concentrates, but not the sugars inside whole fresh fruit.
            <Cite ids={["who-sugars"]} cites={cites} /> The NHS suggests no more than 150 ml of juice or smoothie a day, and counts it as one
            of your 5 A Day at most, however much you drink.
            <Cite ids={["nhs-5aday"]} cites={cites} />
          </p>
          <h2>The research points the same way</h2>
          <p>
            In three large US cohorts of health professionals, followed for up to 24 years, people who ate more whole fruit, particularly blueberries, grapes and
            apples, had a lower risk of type 2 diabetes. People who drank more fruit juice had a higher risk.
            <Cite ids={["muraki2013"]} cites={cites} /> These are observational findings, so they show association rather than proof, but they
            are consistent with what we know about fibre and how fast sugar is absorbed.
          </p>
          <Callout>
            <p>
              <strong>In practice:</strong> eat the fruit and drink water. If you enjoy juice, treat a small glass as a drink with breakfast
              rather than as a serving of fruit. And check the label: &ldquo;juice drink&rdquo; or &ldquo;nectar&rdquo; usually means added
              sugar too.
            </p>
          </Callout>
          <p>
            Our <Link href="/snacks">snack swaps</Link> compare packaged juice drinks with whole oranges, guavas and watermelon.
          </p>
        </>
      );
    },
  },
  {
    slug: "natural-vs-added-sugar",
    title: "Natural sugar versus added sugar",
    dek: "Sugar is sugar chemically. What surrounds it, and how much you eat, makes the difference.",
    minutes: 4,
    Body: ({ cites }) => (
      <>
        <p>
          The sugars in fruit, mainly fructose, glucose and sucrose, are the same molecules found in table sugar and syrups. So why do
          health guidelines treat whole fruit differently from a biscuit?
        </p>
        <h2>It is about the package</h2>
        <p>
          In whole fruit, sugar comes with water, fibre and an intact cell structure, which makes it bulky and slows how fast you eat and
          absorb it. A medium pear has {fmt(per("pear", "sugars"), 0)} g of sugar, alongside {fmt(per("pear", "fibre"), 1)} g of fibre and{" "}
          {fmt(per("pear", "water"), 0)} g of water.
          <Cite ids={["usda-fdc"]} cites={cites} /> It is hard to eat four pears in a few minutes. It is easy to drink the same sugar in a soft
          drink.
        </p>
        <h2>What the guidelines say</h2>
        <ul>
          <li>
            The WHO recommends keeping free sugars (added sugars plus those in honey, syrups and juices) below 10% of energy, and ideally
            below 5%, about 25 g a day for an adult. Sugars in whole fresh fruit are not counted.
            <Cite ids={["who-sugars"]} cites={cites} />
          </li>
          <li>
            The NHS advises adults to have no more than 30 g of free sugars a day.
            <Cite ids={["nhs-sugar"]} cites={cites} />
          </li>
        </ul>
        <h2>Where fruit sugar does matter</h2>
        <p>
          Dried fruit is concentrated: Medjool dates contain {fmt(F("dates").nutrients.sugars, 0)} g of sugar per 100 g, against{" "}
          {fmt(F("strawberry").nutrients.sugars, 1)} g in strawberries.
          <Cite ids={["usda-fdc"]} cites={cites} /> Portions of dried fruit and sweet tropical fruit are worth watching if you are managing
          blood sugar or calories, but there is no need to avoid them. People with diabetes should follow advice from their own care team.
        </p>
        <Callout>
          <p>On a label, &ldquo;no added sugar&rdquo; doesn&rsquo;t mean low sugar. Fruit juice concentrate is often used as a sweetener.</p>
        </Callout>
      </>
    ),
  },
  {
    slug: "fibre",
    title: "Why dietary fibre matters",
    dek: "Most of us eat too little of it. Fruit is one of the easiest ways to eat more.",
    minutes: 5,
    Body: ({ cites }) => {
      const top = recommend("fibre", fruits).ranked.slice(0, 6);
      return (
        <>
          <p>
            Fibre is the part of plant food that our own enzymes can&rsquo;t digest. It adds bulk, holds water in the gut and feeds the
            bacteria in the large intestine, which ferment it into compounds that support the gut lining.
          </p>
          <h2>How much do we need?</h2>
          <p>
            The European Food Safety Authority considers 25 g a day adequate for normal bowel function in adults.
            <Cite ids={["efsa-fibre"]} cites={cites} /> The US Daily Value is 28 g.
            <Cite ids={["fda-dv"]} cites={cites} /> A major set of systematic reviews for the WHO found that people eating 25–29 g a day had
            15–30% lower rates of death from all causes, heart disease, stroke, type 2 diabetes and bowel cancer than those eating the least,
            with further benefit above that.
            <Cite ids={["reynolds2019"]} cites={cites} />
          </p>
          <h2>The fruit with the most fibre per serving</h2>
          <Figure caption="Fibre per practical serving, from our rule-based ranking. USDA FoodData Central.">
            <ol className="grid gap-2">
              {top.map((r, i) => (
                <li key={r.fruit.slug} className="grid grid-cols-[1.5rem_1fr] gap-x-3 gap-y-1 sm:grid-cols-[1.5rem_9rem_1fr_auto] sm:gap-3 items-center text-[0.95rem]">
                  <span className="text-ink-2 tnum">{i + 1}</span>
                  <Link href={`/fruits/${r.fruit.slug}`} className="link">{r.fruit.name}</Link>
                  <span className="col-start-2 sm:col-start-auto h-2.5 bg-mist rounded-r-[4px]">
                    <span className="block h-full bg-[var(--c-fibre)] rounded-r-[4px]" style={{ width: `${(r.score / top[0].score) * 100}%` }} />
                  </span>
                  <span className="col-start-2 sm:col-start-auto tnum text-sm sm:whitespace-nowrap">{r.metric} <span className="text-ink-2">in {r.fruit.serving.label.toLowerCase()}</span></span>
                </li>
              ))}
            </ol>
          </Figure>
          <h2>Getting more without discomfort</h2>
          <ul>
            <li>Eat the skin where it is edible: apples, pears, plums and peaches.</li>
            <li>Choose whole fruit over juice.</li>
            <li>Increase fibre gradually over a couple of weeks and drink enough fluid.</li>
            <li>
              If you have IBS, some high-fibre fruits are also high in FODMAPs. Raspberries and kiwifruit are usually better tolerated than
              pears and apples.
              <Cite ids={["monash"]} cites={cites} />
            </li>
          </ul>
          <p>
            See every fruit ranked on our <Link href="/goals?goal=fibre">fibre goal page</Link>.
          </p>
        </>
      );
    },
  },
  {
    slug: "glycemic-index",
    title: "Glycaemic index and glycaemic load",
    dek: "Two numbers that describe how a food affects blood sugar, and why the second one is usually more useful.",
    minutes: 5,
    Body: ({ cites }) => {
      const wm = F("watermelon");
      const wmGl = glycaemicLoad(wm.gi, wm.nutrients, wm.serving.g)!;
      const rows = fruits.filter((f) => f.gi != null).map((f) => ({ f, gl: glycaemicLoad(f.gi, f.nutrients, f.serving.g)! })).sort((a, b) => a.f.gi! - b.f.gi!);
      return (
        <>
          <p>
            The <strong>glycaemic index (GI)</strong> ranks carbohydrate foods by how much they raise blood glucose compared with pure glucose,
            which scores 100. It is measured in volunteers, usually with a portion containing 50 g of available carbohydrate.
          </p>
          <ul>
            <li>Low GI: 55 or less</li>
            <li>Medium GI: 56 to 69</li>
            <li>High GI: 70 or more</li>
          </ul>
          <h2>Why glycaemic load is more practical</h2>
          <p>
            GI ignores portion size. The <strong>glycaemic load (GL)</strong> fixes that: GL = GI × grams of available carbohydrate in your
            portion ÷ 100. A GL of 10 or less is low, 11 to 19 medium, and 20 or more high.
            <Cite ids={["atkinson2008"]} cites={cites} />
          </p>
          <p>
            Watermelon is the classic example. Its GI is high, around {wm.gi}, but a cup contains so little carbohydrate that its glycaemic load
            is about {fmt(wmGl, 0)}: low.
          </p>
          <Figure caption="Approximate GI values from the international tables, and GL calculated for one serving using USDA carbohydrate and fibre values.">
            <table className="w-full tnum text-[0.95rem]">
              <thead>
                <tr className="text-left text-sm text-ink-2 border-b border-sage">
                  <th className="font-normal py-2">Fruit</th>
                  <th className="font-normal py-2 text-right">GI</th>
                  <th className="font-normal py-2 text-right">GL per serving</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ f, gl }) => (
                  <tr key={f.slug} className="border-b border-rule">
                    <th scope="row" className="text-left font-normal py-2.5">
                      <Link href={`/fruits/${f.slug}`} className="link">{f.name}</Link>{" "}
                      <span className="text-ink-2 text-sm">({f.serving.label.toLowerCase()})</span>
                    </th>
                    <td className="text-right">{f.gi}</td>
                    <td className="text-right">{fmt(gl, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Figure>
          <h2>Limits worth knowing</h2>
          <ul>
            <li>GI values vary with ripeness, variety and testing laboratory. Treat them as approximate.</li>
            <li>Eating fruit with other foods, such as yoghurt or nuts, changes the response.</li>
            <li>Individual responses differ. GI is one tool, not a verdict on a food.</li>
          </ul>
          <p>
            We only show GI where we have a value from the international tables. For other fruits, we say so rather than guess.
          </p>
        </>
      );
    },
  },
  {
    slug: "serving-sizes",
    title: "What counts as a serving?",
    dek: "One banana, one cup, 80 g, 150 g: serving sizes differ by country. Here's how to make sense of them.",
    minutes: 4,
    Body: ({ cites }) => (
      <>
        <p>
          A &ldquo;serving&rdquo; is a convention, not a biological fact, and every country sets its own. That is why we show nutrients both
          per 100 g, for fair comparison, and per practical serving, for real life.
        </p>
        <ul>
          <li>
            <strong>WHO:</strong> at least 400 g of fruit and vegetables a day, roughly five portions.
            <Cite ids={["who-healthy-diet"]} cites={cites} />
          </li>
          <li>
            <strong>United Kingdom:</strong> one portion is 80 g of fresh fruit, or 30 g dried. Juice counts only once, up to 150 ml.
            <Cite ids={["nhs-5aday"]} cites={cites} />
          </li>
          <li>
            <strong>United States:</strong> about 2 cup-equivalents of fruit a day on a 2,000-calorie pattern.
            <Cite ids={["dga"]} cites={cites} />
          </li>
          <li>
            <strong>Australia:</strong> two serves of fruit a day for adults, where a serve is about 150 g, such as one medium apple.
            <Cite ids={["nhmrc"]} cites={cites} />
          </li>
        </ul>
        <h2>Our servings</h2>
        <p>
          For each fruit we use a practical portion from USDA FoodData Central, such as &ldquo;1 medium apple (182 g)&rdquo;. Where USDA gives
          only a per-fruit weight for small fruit, we multiply it (for example, ten lychees) and say so. For amla, no standard portion is
          published, so our serving is labelled as an estimate.
          <Cite ids={["usda-fdc"]} cites={cites} />
        </p>
        <Figure caption="Weight of one practical serving. USDA FoodData Central portions.">
          <ul className="grid sm:grid-cols-2 gap-x-10">
            {fruits.slice().sort((a, b) => b.serving.g - a.serving.g).map((f) => (
              <li key={f.slug} className="flex justify-between border-b border-rule py-2 text-[0.95rem]">
                <Link href={`/fruits/${f.slug}`} className="link">{f.serving.label}</Link>
                <span className="tnum text-ink-2">{f.serving.g} g{f.serving.estimated ? " (est.)" : ""}</span>
              </li>
            ))}
          </ul>
        </Figure>
      </>
    ),
  },
  {
    slug: "seasonal-eating",
    title: "Eating with the seasons",
    dek: "Seasonal fruit is often cheaper and tastier. Is it more nutritious? Sometimes, and frozen fruit is a fair alternative.",
    image: "market",
    minutes: 4,
    Body: ({ cites }) => (
      <>
        <p>
          Seasons don&rsquo;t mean the same thing everywhere. When it&rsquo;s strawberry season in Britain, it&rsquo;s winter in Melbourne. In
          much of India, the year is shaped by the monsoon rather than by four temperate seasons. That&rsquo;s why our{" "}
          <Link href="/seasonal">seasonal calendar</Link> asks for your region first.
        </p>
        <h2>The case for seasonal fruit</h2>
        <ul>
          <li>Fruit picked ripe and sold locally has had less time in storage and transport.</li>
          <li>It is usually cheaper when local supply peaks.</li>
          <li>It often tastes better, which makes it easier to eat more of it.</li>
        </ul>
        <h2>Is it more nutritious?</h2>
        <p>
          Not reliably. Some vitamins, especially vitamin C and folate, decline during storage, but how much depends on the fruit, temperature
          and time. A US study comparing fresh, fresh-stored and frozen produce found frozen was generally comparable to fresh, and sometimes
          better than fruit stored for several days in a fridge.
          <Cite ids={["li2017"]} cites={cites} />
        </p>
        <Callout>
          <p>
            <strong>Our seasonal data is indicative.</strong> It is an editorial summary of typical local harvest windows, not a dataset.
            Timing shifts with variety, latitude and weather. We don&rsquo;t publish prices, because we haven&rsquo;t found reliable,
            current, cross-country price data.
          </p>
        </Callout>
      </>
    ),
  },
  {
    slug: "myths",
    title: "Common fruit myths, graded",
    dek: "From “fruit is just sugar” to “an apple a day”. What the evidence actually supports.",
    minutes: 6,
    Body: ({ cites }) => (
      <>
        <h2>“The sugar in fruit is as bad as the sugar in soft drinks.”</h2>
        <p>
          <strong>Grade D.</strong> WHO guidance on sugar excludes the sugars in whole fresh fruit.
          <Cite ids={["who-sugars"]} cites={cites} /> Higher whole-fruit intake is associated with lower, not higher, type 2 diabetes risk.
          <Cite ids={["muraki2013"]} cites={cites} />
        </p>
        <h2>“An apple a day keeps the doctor away.”</h2>
        <p>
          <strong>Grade D.</strong> A study of more than 8,000 US adults found daily apple eaters were no less likely to visit a doctor once
          other factors were accounted for.
          <Cite ids={["davis2015"]} cites={cites} /> Apples are still a good source of fibre.
        </p>
        <h2>“Vitamin C from oranges stops you catching colds.”</h2>
        <p>
          <strong>Grade D.</strong> In the general population, regular vitamin C does not reduce how often people catch colds, though it may
          shorten them slightly.
          <Cite ids={["hemila2013"]} cites={cites} />
        </p>
        <h2>“Bananas are fattening.”</h2>
        <p>
          <strong>Grade D.</strong> A medium banana has about {fmt(per("banana", "energy"), 0)} kcal.
          <Cite ids={["usda-fdc"]} cites={cites} /> Weight change depends on overall diet, not on a single food.
        </p>
        <h2>“Fruit should never be eaten after a meal” or “only on an empty stomach.”</h2>
        <p>
          <strong>Grade D.</strong> We found no good evidence for either. Your digestive system handles mixed meals perfectly well.
        </p>
        <h2>“Fruit detoxes your body.”</h2>
        <p>
          <strong>Grade D.</strong> Your liver and kidneys clear waste products. No fruit or juice cleanse has been shown to improve on them.
        </p>
        <h2>“Higher fruit and vegetable intake is linked to lower heart disease risk.”</h2>
        <p>
          <strong>Grade B.</strong> Large meta-analyses of cohort studies show lower cardiovascular and all-cause mortality with higher intake,
          up to about 800 g a day.
          <Cite ids={["aune2017"]} cites={cites} /> This is an association from observational research.
        </p>
      </>
    ),
  },
  {
    slug: "safety",
    title: "Fruit safety: who needs to take care",
    dek: "Fruit is safe for nearly everyone. These are the documented exceptions.",
    minutes: 5,
    Body: ({ cites }) => (
      <>
        <h2>Starfruit and kidney disease</h2>
        <p>
          People with kidney disease or reduced kidney function should not eat starfruit (carambola) or drink its juice. It contains
          caramboxin, a neurotoxin, and oxalate; when the kidneys can&rsquo;t clear them, effects range from persistent hiccups to confusion,
          seizures and death.
          <Cite ids={["neto2003", "garciacairasco2013"]} cites={cites} />
        </p>
        <h2>Grapefruit and medicines</h2>
        <p>
          Grapefruit, pomelo and Seville oranges contain compounds that block an enzyme in the gut which breaks down many drugs, including
          some statins, blood-pressure medicines and immunosuppressants. Blood levels of the drug can rise sharply, and one glass of juice can be
          enough.
          <Cite ids={["bailey2013", "fda-grapefruit"]} cites={cites} /> Ask your pharmacist about each medicine you take.
        </p>
        <h2>Allergies</h2>
        <p>
          Kiwifruit, peach, banana and others can cause allergic reactions. People allergic to natural rubber latex may react to avocado,
          banana, kiwifruit and chestnut (the latex-fruit syndrome).
          <Cite ids={["wagner2002"]} cites={cites} /> Birch-pollen allergy can cause mouth itching with raw apples, pears and stone fruit.
        </p>
        <h2>FODMAPs and IBS</h2>
        <p>
          Some fruits are high in fermentable sugars (FODMAPs): excess fructose in apples, pears, mangoes and watermelon, and sorbitol in stone
          fruit. Others, such as kiwifruit, oranges, strawberries and blueberries, are usually low at a standard serve. The Monash University
          app gives tested serving sizes.
          <Cite ids={["monash"]} cites={cites} />
        </p>
        <h2>Pregnancy</h2>
        <p>
          Fruit is part of a healthy pregnancy diet. Wash fruit well, and avoid unpasteurised juices.
          <Cite ids={["nhs-pregnancy"]} cites={cites} /> Unripe or semi-ripe papaya contains latex which caused uterine contractions in an
          animal study, so many authorities advise avoiding it during pregnancy; ripe papaya did not have this effect.
          <Cite ids={["adebiyi2002"]} cites={cites} />
        </p>
        <h2>Kidney disease and potassium</h2>
        <p>
          People with advanced kidney disease may be advised to limit potassium. Bananas, avocados, jackfruit, guava and dried fruit are
          among the higher-potassium fruits.
          <Cite ids={["ods-potassium", "usda-fdc"]} cites={cites} />
        </p>
        <h2>Warfarin and vitamin K</h2>
        <p>
          People taking warfarin don&rsquo;t need to avoid vitamin K, but should keep their intake consistent. Kiwifruit, blueberries, grapes
          and avocado contain moderate amounts.
          <Cite ids={["ods-vitk"]} cites={cites} /> Large amounts of cranberry products may also interact with warfarin.
          <Cite ids={["nccih-cranberry"]} cites={cites} />
        </p>
        <h2>Lychee and undernourished children</h2>
        <p>
          In Muzaffarpur, India, outbreaks of acute encephalopathy in young children were linked to eating lychees, especially unripe ones,
          and skipping the evening meal. Children should eat lychees after a proper meal.
          <Cite ids={["shrivastava2017"]} cites={cites} />
        </p>
        <h2>Choking</h2>
        <p>Cut grapes, cherries and similar round fruit into quarters for young children, and remove stones and pits.</p>
        <Callout>
          <p>Fruit does not cure or treat disease and is not a substitute for medicines or professional advice.</p>
        </Callout>
      </>
    ),
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}
