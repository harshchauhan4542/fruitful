/**
 * Transparent, rule-based recommendation engine.
 * Every goal is a documented formula over the nutrient data, so each recommendation can be
 * explained in one sentence. No hidden weights, no personal data.
 */
import { availableCarbs, fmt, gramsPer100kcal, pctDV, scale } from "./nutrition";
import type { Claim, Fruit } from "./types";

export type GoalId = "fibre" | "digestion" | "vitamin-c" | "hydration" | "heart" | "filling" | "low-sugar" | "energy";

export interface Goal {
  id: GoalId;
  title: string;
  short: string;
  question: string;
  /** Plain-language description of the rule, shown to users. */
  rule: string;
  nutrients: string;
  caveat: string;
  refs: string[];
  /** Practical, non-medical tips shown with the answer. */
  tips: string[];
}

export const GOALS: Goal[] = [
  {
    id: "fibre",
    title: "Eat more fibre",
    short: "Fibre",
    question: "Which fruits add the most fibre to my day?",
    rule: "Ranked by grams of fibre in one practical serving. Labels follow US FDA thresholds: a serving with 20% or more of the 28 g Daily Value is “high in fibre”, 10–19% is a “good source”.",
    nutrients: "Dietary fibre",
    caveat: "Most adults eat well below the 25–30 g a day linked with better health. Increase fibre gradually and drink enough fluid.",
    refs: ["reynolds2019", "efsa-fibre", "fda-dv"],
    tips: ["Eat the skin where it is edible. A medium apple has roughly twice the fibre with its skin on.","Whole fruit beats juice: a glass of apple juice keeps almost none of the fibre.","Add fibre gradually over a few weeks and drink enough fluid."],
  },
  {
    id: "digestion",
    title: "Support digestive regularity",
    short: "Regularity",
    question: "Which fruits may help keep things moving?",
    rule: "Fruits with randomised-trial evidence (grade B or better) for constipation come first, then the rest by fibre per serving. Fruits that are high in FODMAPs are flagged, because they can cause bloating in people with IBS.",
    nutrients: "Dietary fibre, water, trial evidence",
    caveat: "Persistent constipation, or a change in bowel habit, should be checked by a doctor.",
    refs: ["efsa-fibre", "gearry2023", "monash"],
    tips: ["In the trials, people ate two green kiwifruit a day for four weeks.","Drink enough fluid alongside extra fibre.","See a doctor if constipation lasts, or your bowel habits change."],
  },
  {
    id: "vitamin-c",
    title: "Get more vitamin C",
    short: "Vitamin C",
    question: "Which fruits give me the most vitamin C?",
    rule: "Ranked by milligrams of vitamin C in one practical serving, shown against the 90 mg US Daily Value.",
    nutrients: "Vitamin C (ascorbic acid)",
    caveat: "Vitamin C is easy to get from fruit and vegetables. Large supplement doses do not prevent colds in most people.",
    refs: ["ods-vitc", "hemila2013", "fda-dv"],
    tips: ["Eat it raw and fresh: cooking and long storage destroy vitamin C.","One serving of any of the top three covers a full day of vitamin C.","Mixing fruit into meals also helps your body absorb iron from plant foods."],
  },
  {
    id: "hydration",
    title: "Support hydration",
    short: "Hydration",
    question: "Which fruits are the most water-rich?",
    rule: "Ranked by water content per 100 g. Fruits with at least 85% water are listed as water-rich.",
    nutrients: "Water, potassium",
    caveat: "Fruit contributes to fluid intake but does not replace drinking water, especially in heat or during exercise.",
    refs: ["usda-fdc"],
    tips: ["Fruit adds to your fluid intake, but keep drinking water too.","Chill melon or citrus for hot days; it is an easy way to eat more water.","Fruit also brings potassium, which you lose in sweat."],
  },
  {
    id: "heart",
    title: "Explore heart-healthy nutrition",
    short: "Heart",
    question: "Which fruits are richest in nutrients linked to heart health?",
    rule: "Ranked by the sum of potassium and fibre per serving, each expressed as a percentage of its Daily Value. Both nutrients are associated with healthier blood pressure and cholesterol in the research.",
    nutrients: "Potassium, dietary fibre, low sodium",
    caveat: "No single fruit treats or prevents heart disease. People with kidney disease may need to limit potassium.",
    refs: ["aune2017", "who-potassium", "reynolds2019"],
    tips: ["Swap a salty snack for fruit: you gain potassium and lose sodium.","Aim for at least 400 g of fruit and vegetables a day, about five portions.","People with kidney disease should check potassium limits with their care team."],
  },
  {
    id: "filling",
    title: "Find filling snacks",
    short: "Filling",
    question: "Which fruits fill me up for the fewest calories?",
    rule: "Ranked by grams of fibre plus protein per 100 kcal. Fibre and protein both slow eating and add bulk; the grams of fruit you get per 100 kcal is shown as a guide to volume.",
    nutrients: "Fibre, protein, energy density",
    caveat: "Satiety varies from person to person. This is a nutritional proxy, not a measured fullness score.",
    refs: ["usda-fdc"],
    tips: ["Whole fruit fills you more than juice or smoothies made from the same fruit.","Pair fruit with yogurt or a few nuts: the added protein helps you stay full.","Water-rich fruit gives you a large portion for few calories."],
  },
  {
    id: "low-sugar",
    title: "Keep sugar low",
    short: "Low sugar",
    question: "Which fruits have the least sugar per serving?",
    rule: "Ranked by grams of natural sugar in one practical serving, lowest first.",
    nutrients: "Natural sugars, fibre",
    caveat: "Sugar inside whole fruit is not ‘free sugar’ in WHO guidance; juice and dried fruit are where sugar adds up. If you have diabetes, follow your care team’s advice.",
    refs: ["who-sugars", "usda-fdc"],
    tips: ["Choose whole fruit over juice: the fibre slows how fast the sugar is absorbed.", "Dried fruit concentrates sugar; keep portions small.", "Spread fruit through the day rather than eating it all at once."],
  },
  {
    id: "energy",
    title: "Get quick energy for exercise",
    short: "Energy",
    question: "Which fruits give the most carbohydrate per serving?",
    rule: "Ranked by grams of available carbohydrate (total carbohydrate minus fibre) in one practical serving.",
    nutrients: "Carbohydrate, potassium",
    caveat: "Energy needs depend on how long and how hard you exercise. Higher-carbohydrate fruit is also higher in calories.",
    refs: ["usda-fdc"],
    tips: ["Bananas and dates are easy to carry and quick to eat.", "Dried fruit packs the most carbohydrate into each bite.", "Have water with it, especially in the heat."],
  },
];

export interface Recommendation {
  fruit: Fruit;
  score: number;
  /** Headline metric for display, e.g. "8.0 g fibre per cup". */
  metric: string;
  tier: string | null;
  reasons: string[];
  evidence: Claim[];
  flags: string[];
}

export interface RecommendResult {
  ranked: Recommendation[];
  missing: Fruit[];
}

export function isHighFodmap(f: Fruit): boolean {
  return f.precautions.some((p) => p.r.includes("monash") && /high in FODMAPs/i.test(p.t));
}

function flagsFor(f: Fruit, goal: GoalId): string[] {
  const flags: string[] = [];
  for (const p of f.precautions) if (p.severe) flags.push(p.t.split(".")[0] + ".");
  if ((goal === "digestion" || goal === "fibre") && isHighFodmap(f)) flags.push("High in FODMAPs at a typical serve; may not suit people with IBS.");
  if (goal === "heart" && (f.nutrients.potassium ?? 0) > 300) flags.push("Higher in potassium; people with kidney disease may need to limit it.");
  if (f.serving.estimated) flags.push("Serving weight is an estimate.");
  return flags;
}

function tierByDV(pct: number): string | null {
  if (pct >= 20) return "High";
  if (pct >= 10) return "Good source";
  return null;
}

export function recommend(goal: GoalId, list: Fruit[]): RecommendResult {
  const ranked: Recommendation[] = [];
  const missing: Fruit[] = [];

  for (const f of list) {
    const n = f.nutrients;
    const g = f.serving.g;
    const per = f.serving.label;
    let rec: Omit<Recommendation, "fruit" | "flags" | "evidence"> | null = null;
    const evidence = f.claims.filter((c) => c.goal === goal || (goal === "heart" && /blood pressure|LDL|cholesterol/i.test(c.t)));

    switch (goal) {
      case "fibre": {
        const fib = scale(n.fibre, g);
        if (fib == null) break;
        const pct = pctDV("fibre", fib)!;
        rec = {
          score: fib,
          metric: `${fmt(fib, 1)} g fibre`,
          tier: tierByDV(pct),
          reasons: [`${per} provides ${fmt(fib, 1)} g of fibre, ${fmt(pct, 0)}% of the 28 g Daily Value.`, `${fmt(n.fibre, 1)} g per 100 g.`],
        };
        break;
      }
      case "digestion": {
        const fib = scale(n.fibre, g);
        if (fib == null) break;
        const trial = f.claims.some((c) => c.goal === "digestion" && (c.g === "A" || c.g === "B"));
        rec = {
          score: (trial ? 100 : 0) + fib,
          metric: `${fmt(fib, 1)} g fibre`,
          tier: trial ? "Trial evidence" : tierByDV(pctDV("fibre", fib)!),
          reasons: [
            `${per} provides ${fmt(fib, 1)} g of fibre and ${fmt(scale(n.water, g), 0)} g of water.`,
            ...(trial ? ["Randomised trials in people with constipation support this fruit, so it is ranked first."] : []),
          ],
        };
        break;
      }
      case "vitamin-c": {
        const c = scale(n.vitC, g);
        if (c == null) break;
        const pct = pctDV("vitC", c)!;
        rec = {
          score: c,
          metric: `${fmt(c, 0)} mg vitamin C`,
          tier: tierByDV(pct),
          reasons: [`${per} provides ${fmt(c, 0)} mg of vitamin C, ${fmt(pct, 0)}% of the 90 mg Daily Value.`],
        };
        break;
      }
      case "hydration": {
        if (n.water == null) break;
        rec = {
          score: n.water,
          metric: `${fmt(n.water, 1)}% water`,
          tier: n.water >= 85 ? "Water-rich" : null,
          reasons: [`${fmt(n.water, 1)} g of water in every 100 g; about ${fmt(scale(n.water, g), 0)} g in ${per.toLowerCase()}.`],
        };
        break;
      }
      case "heart": {
        const k = scale(n.potassium, g);
        const fib = scale(n.fibre, g);
        if (k == null || fib == null) break;
        const pk = pctDV("potassium", k)!;
        const pf = pctDV("fibre", fib)!;
        rec = {
          score: pk + pf,
          metric: `${fmt(k, 0)} mg potassium, ${fmt(fib, 1)} g fibre`,
          tier: null,
          reasons: [
            `${per}: ${fmt(k, 0)} mg potassium (${fmt(pk, 0)}% DV) and ${fmt(fib, 1)} g fibre (${fmt(pf, 0)}% DV).`,
            `Score ${fmt(pk + pf, 0)} = ${fmt(pk, 0)} + ${fmt(pf, 0)}. Sodium: ${fmt(scale(n.sodium, g), 0)} mg.`,
          ],
        };
        break;
      }
      case "filling": {
        const gp = gramsPer100kcal(n);
        if (gp == null || n.fibre == null || n.protein == null) break;
        const fib = scale(n.fibre, gp)!;
        const pro = scale(n.protein, gp)!;
        rec = {
          score: fib + pro,
          metric: `${fmt(gp, 0)} g per 100 kcal`,
          tier: null,
          reasons: [
            `100 kcal of ${f.name.toLowerCase()} is about ${fmt(gp, 0)} g of fruit.`,
            `It carries ${fmt(fib, 1)} g fibre and ${fmt(pro, 1)} g protein (score ${fmt(fib + pro, 1)}).`,
          ],
        };
        break;
      }
      case "low-sugar": {
        const sug = scale(n.sugars, g);
        if (sug == null) break;
        rec = {
          score: -sug,
          metric: `${fmt(sug, 1)} g sugar`,
          tier: sug < 5 ? "Under 5 g" : null,
          reasons: [`${per} has ${fmt(sug, 1)} g of natural sugar and ${fmt(scale(n.fibre, g), 1)} g of fibre.`],
        };
        break;
      }
      case "energy": {
        const c = availableCarbs(n);
        if (c == null) break;
        const cg = scale(c, g)!;
        rec = {
          score: cg,
          metric: `${fmt(cg, 0)} g carbohydrate`,
          tier: null,
          reasons: [`${per} gives ${fmt(cg, 0)} g of usable carbohydrate and ${fmt(scale(n.energy, g), 0)} kcal.`],
        };
        break;
      }
    }

    if (rec) ranked.push({ fruit: f, ...rec, evidence, flags: flagsFor(f, goal) });
    else missing.push(f);
  }

  ranked.sort((a, b) => b.score - a.score);
  return { ranked, missing };
}

export function getGoal(id: string | null | undefined): Goal {
  return GOALS.find((g) => g.id === id) ?? GOALS[0];
}
