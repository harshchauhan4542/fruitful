/**
 * Data-driven "why eat it" reasons and "best for" goals for a fruit.
 * Every sentence is generated from the nutrient data or an already-graded claim,
 * so nothing here is a new health claim.
 */
import { fruits } from "./data";
import { MICROS, NUTRIENTS, fmt, pctDV, scale } from "./nutrition";
import { GOALS, recommend, type Goal } from "./recommend";
import { INTENTS } from "./intents";
import type { Fruit, NutrientKey } from "./types";

/** Plain, well-established roles of nutrients (NIH Office of Dietary Supplements fact sheets). */
const ROLE: Partial<Record<NutrientKey, string>> = {
  vitC: "which your body uses to make collagen and to absorb iron from plant foods",
  vitK: "which your body needs for normal blood clotting",
  potassium: "which helps balance the effect of salt on blood pressure",
  folate: "which your body needs to make new cells",
  vitA: "which supports normal vision",
  vitE: "an antioxidant vitamin",
  vitB6: "which helps your body use energy from food",
  magnesium: "which supports normal muscle and nerve function",
};

export interface Reason {
  icon: "leaf" | "drop" | "sun" | "bolt" | "check";
  text: string;
}

export function topNutrient(f: Fruit) {
  const g = f.serving.g;
  return MICROS.map((k) => ({ k, pct: pctDV(k, scale(f.nutrients[k], g)) ?? 0 }))
    .sort((a, b) => b.pct - a.pct)[0];
}

export function whyEat(f: Fruit, max = 3): Reason[] {
  const out: Reason[] = [];
  const n = f.nutrients;
  const g = f.serving.g;
  const per = f.serving.label.toLowerCase();

  const top = topNutrient(f);
  if (top && top.pct >= 10) {
    const label = NUTRIENTS[top.k].label.replace(/^\w/, (c) => c.toLowerCase());
    out.push({ icon: "sun", text: `${cap(per)} gives you ${fmt(top.pct, 0)}% of a day’s ${label}${ROLE[top.k] ? `, ${ROLE[top.k]}` : ""}.` });
  }
  const fib = scale(n.fibre, g);
  if (fib != null && fib >= 2.8) {
    out.push({ icon: "leaf", text: `${fmt(fib, 1)} g of fibre per serving, ${fmt(pctDV("fibre", fib)!, 0)}% of the daily target, which most people fall short of.` });
  }
  if (n.water != null && n.water >= 85) {
    out.push({ icon: "drop", text: `It is ${fmt(n.water, 0)}% water, so it hydrates you as well as feeds you.` });
  }
  const kcal = scale(n.energy, g);
  if (kcal != null && kcal <= 60) {
    out.push({ icon: "check", text: `Only ${fmt(kcal, 0)} kcal for ${per}: a lot of food for very few calories.` });
  } else if (kcal != null && kcal >= 100) {
    out.push({ icon: "bolt", text: `${fmt(kcal, 0)} kcal per serving makes it a genuinely sustaining snack.` });
  }
  const claim = f.claims.find((c) => (c.g === "A" || c.g === "B") && !/per 100 g|contains \d/i.test(c.t));
  if (claim) out.push({ icon: "check", text: claim.t });
  return out.slice(0, max);
}

let rankCache: Map<string, { goal: Goal; rank: number }[]> | null = null;
/** Goals where this fruit ranks in the top three of all fruits. */
export function bestFor(f: Fruit, limit = 3): { goal: Goal; rank: number; intent: string }[] {
  if (!rankCache) {
    rankCache = new Map();
    for (const goal of GOALS) {
      recommend(goal.id, fruits).ranked.forEach((r, i) => {
        rankCache!.set(r.fruit.slug, [...(rankCache!.get(r.fruit.slug) ?? []), { goal, rank: i + 1 }]);
      });
    }
  }
  return (rankCache.get(f.slug) ?? [])
    .filter((x) => x.rank <= limit)
    .sort((a, b) => a.rank - b.rank)
    .map((x) => ({ ...x, intent: INTENTS.find((i) => i.goal === x.goal.id)!.id }));
}

/** A stable daily pick: the same fruit for everyone on the same local date. */
export function fruitForDay(date: Date): Fruit {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  // Step through the list by a stride coprime with its length, so similar fruits are not on consecutive days.
  const order = fruits.map((_, i) => (i * 7) % fruits.length);
  return fruits[order[day % fruits.length]];
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** First sentence of a longer text. */
export function firstSentence(t: string) {
  return t.split(/(?<=\.)\s/)[0];
}

/**
 * The five-second version of a fruit: what it is good for, and what to watch.
 * Built only from rankings and precautions that are already sourced.
 */
export function quickTake(f: Fruit) {
  const good = bestFor(f, 5).slice(0, 3);
  const severe = f.precautions.find((p) => p.severe);
  const watch = severe ?? f.precautions[0] ?? null;
  return {
    good,
    watch: watch ? firstSentence(watch.t) : null,
    severe: !!severe,
  };
}
