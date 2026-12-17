/**
 * Plain-language "I want to…" intents and "about me" conditions for the goal finder.
 * Intents map everyday phrasing onto the documented goals in recommend.ts.
 * Conditions only remove or flag fruit using precautions that are already sourced in the data.
 */
import { isHighFodmap, type GoalId } from "./recommend";
import { scale } from "./nutrition";
import type { Fruit } from "./types";

export interface Intent {
  id: string;
  /** Completes the sentence "I want to …". */
  text: string;
  goal: GoalId;
  keywords: string[];
}

export const INTENTS: Intent[] = [
  { id: "more-fibre", text: "eat more fibre", goal: "fibre", keywords: ["fibre", "fiber", "roughage", "whole"] },
  { id: "gut", text: "look after my gut", goal: "fibre", keywords: ["gut", "microbiome", "digest", "stomach"] },
  { id: "regular", text: "go to the toilet more regularly", goal: "digestion", keywords: ["toilet", "regular", "bowel", "poop", "loo", "bathroom"] },
  { id: "constipation", text: "ease constipation", goal: "digestion", keywords: ["constipat", "bloat", "stool"] },
  { id: "vitamin-c", text: "get more vitamin C", goal: "vitamin-c", keywords: ["vitamin c", "vit c", "ascorbic", "vitamin"] },
  { id: "immune", text: "support my immune system", goal: "vitamin-c", keywords: ["immun", "cold", "flu", "sick", "defen"] },
  { id: "skin", text: "get the vitamin C my skin needs", goal: "vitamin-c", keywords: ["skin", "collagen", "glow"] },
  { id: "hydrate", text: "stay hydrated", goal: "hydration", keywords: ["hydrat", "water", "thirst", "dehydrat"] },
  { id: "hot-day", text: "cool down on a hot day", goal: "hydration", keywords: ["hot", "summer", "heat", "cool"] },
  { id: "heart", text: "look after my heart", goal: "heart", keywords: ["heart", "cardio", "cholesterol"] },
  { id: "blood-pressure", text: "eat for healthy blood pressure", goal: "heart", keywords: ["blood pressure", "pressure", "bp", "potassium", "salt", "sodium"] },
  { id: "full", text: "feel full on fewer calories", goal: "filling", keywords: ["full", "hungry", "hunger", "satiet", "calorie", "appetite"] },
  { id: "weight", text: "lose weight with smarter snacks", goal: "filling", keywords: ["weight", "lose", "diet", "slim", "fat loss", "snack"] },
  { id: "less-sugar", text: "eat fruit with less sugar", goal: "low-sugar", keywords: ["sugar", "sweet", "low sugar", "carb"] },
  { id: "blood-sugar", text: "keep an eye on my blood sugar", goal: "low-sugar", keywords: ["blood sugar", "glucose", "diabet", "insulin", "glycem", "glycaem"] },
  { id: "energy", text: "get quick energy before exercise", goal: "energy", keywords: ["energy", "workout", "exercise", "gym", "run", "sport", "tired", "boost"] },
  { id: "recover", text: "refuel after a long walk or run", goal: "energy", keywords: ["refuel", "recover", "after", "walk", "hike", "cycle"] },
];

export function matchIntents(query: string): Intent[] {
  const q = query.trim().toLowerCase();
  if (!q) return INTENTS;
  const scored = INTENTS.map((i) => {
    let s = 0;
    if (i.text.toLowerCase().includes(q)) s += 10;
    for (const k of i.keywords) if (q.includes(k) || k.startsWith(q)) s += k.length > 3 ? 4 : 2;
    for (const w of q.split(/\s+/)) if (w.length > 2 && i.text.toLowerCase().includes(w)) s += 1;
    return { i, s };
  });
  return scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.i);
}

export type ConditionId = "ibs" | "sugar" | "meds" | "kidney" | "pregnant" | "latex" | "kids" | "season";

export interface Condition {
  id: ConditionId;
  /** Completes "I …" / a short toggle label. */
  label: string;
  /** What we do with it, told to the user. */
  effect: string;
  refs: string[];
  /** Return "remove" to drop the fruit, a string to flag it, or null to leave it. */
  test: (f: Fruit) => "remove" | string | null;
}

const precaution = (f: Fruit, re: RegExp) => f.precautions.find((p) => re.test(p.t))?.t ?? null;
const firstSentence = (t: string) => t.split(/(?<=\.)\s/)[0];

export const CONDITIONS: Condition[] = [
  {
    id: "ibs",
    label: "have IBS or a sensitive gut",
    effect: "We hide fruit that is high in FODMAPs at a typical serving.",
    refs: ["monash"],
    test: (f) => (isHighFodmap(f) ? "remove" : null),
  },
  {
    id: "sugar",
    label: "am watching my sugar",
    effect: "We hide fruit with more than 12 g of natural sugar per serving.",
    refs: ["who-sugars"],
    test: (f) => {
      const s = scale(f.nutrients.sugars, f.serving.g);
      if (s == null) return "Sugar isn’t reported for this fruit, so we can’t check it against your limit.";
      return s > 12 ? "remove" : null;
    },
  },
  {
    id: "meds",
    label: "take regular medication",
    effect: "We hide grapefruit and flag fruit that can interact with some medicines.",
    refs: ["bailey2013", "fda-grapefruit"],
    test: (f) => {
      if (f.slug === "grapefruit") return "remove";
      const p = precaution(f, /medic|warfarin|medicine/i);
      return p ? firstSentence(p) : null;
    },
  },
  {
    id: "kidney",
    label: "have kidney disease",
    effect: "We hide starfruit, which is dangerous with kidney disease, and flag fruit higher in potassium.",
    refs: ["neto2003", "ods-potassium"],
    test: (f) => {
      if (f.slug === "starfruit") return "remove";
      const k = scale(f.nutrients.potassium, f.serving.g);
      return k != null && k > 300 ? `About ${Math.round(k)} mg potassium per serving; check your limit with your renal team.` : null;
    },
  },
  {
    id: "pregnant",
    label: "am pregnant",
    effect: "We flag fruit with specific pregnancy advice.",
    refs: ["nhs-pregnancy", "adebiyi2002"],
    test: (f) => {
      const p = precaution(f, /pregnan|uterine/i);
      return p ? firstSentence(p) : null;
    },
  },
  {
    id: "latex",
    label: "am allergic to latex",
    effect: "We hide fruit linked to latex-fruit syndrome.",
    refs: ["wagner2002"],
    test: (f) => (precaution(f, /latex/i) ? "remove" : null),
  },
  {
    id: "kids",
    label: "am choosing for a young child",
    effect: "We flag choking hazards and how to prepare them.",
    refs: [],
    test: (f) => {
      const p = precaution(f, /choking|young children|children/i);
      return p ? firstSentence(p) : null;
    },
  },
  {
    id: "season",
    label: "only want what’s in season",
    effect: "We show only fruit in its local harvest season in your region this month.",
    refs: [],
    test: () => null, // handled in the component, which knows the region and month
  },
];

export function getCondition(id: string): Condition | undefined {
  return CONDITIONS.find((c) => c.id === id);
}
