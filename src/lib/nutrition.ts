import type { NutrientKey, Nutrients } from "./types";

export interface NutrientMeta {
  key: NutrientKey;
  label: string;
  unit: "kcal" | "g" | "mg" | "µg";
  /** US FDA Daily Value for adults and children 4+ (21 CFR 101.9), when one exists. */
  dv?: number;
}

export const NUTRIENTS: Record<NutrientKey, NutrientMeta> = {
  energy: { key: "energy", label: "Energy", unit: "kcal" },
  water: { key: "water", label: "Water", unit: "g" },
  protein: { key: "protein", label: "Protein", unit: "g", dv: 50 },
  fat: { key: "fat", label: "Fat", unit: "g", dv: 78 },
  satFat: { key: "satFat", label: "Saturated fat", unit: "g", dv: 20 },
  carbs: { key: "carbs", label: "Carbohydrate", unit: "g", dv: 275 },
  fibre: { key: "fibre", label: "Fibre", unit: "g", dv: 28 },
  sugars: { key: "sugars", label: "Natural sugars", unit: "g" },
  calcium: { key: "calcium", label: "Calcium", unit: "mg", dv: 1300 },
  iron: { key: "iron", label: "Iron", unit: "mg", dv: 18 },
  magnesium: { key: "magnesium", label: "Magnesium", unit: "mg", dv: 420 },
  phosphorus: { key: "phosphorus", label: "Phosphorus", unit: "mg", dv: 1250 },
  potassium: { key: "potassium", label: "Potassium", unit: "mg", dv: 4700 },
  sodium: { key: "sodium", label: "Sodium", unit: "mg", dv: 2300 },
  zinc: { key: "zinc", label: "Zinc", unit: "mg", dv: 11 },
  vitC: { key: "vitC", label: "Vitamin C", unit: "mg", dv: 90 },
  folate: { key: "folate", label: "Folate", unit: "µg", dv: 400 },
  vitA: { key: "vitA", label: "Vitamin A", unit: "µg", dv: 900 },
  vitE: { key: "vitE", label: "Vitamin E", unit: "mg", dv: 15 },
  vitK: { key: "vitK", label: "Vitamin K", unit: "µg", dv: 120 },
  vitB6: { key: "vitB6", label: "Vitamin B6", unit: "mg", dv: 1.7 },
  betaCarotene: { key: "betaCarotene", label: "Beta-carotene", unit: "µg" },
};

export const MICROS: NutrientKey[] = [
  "vitC", "vitA", "folate", "vitK", "vitE", "vitB6",
  "potassium", "magnesium", "calcium", "iron", "phosphorus", "zinc",
];

/** Scale a per-100 g value to `grams`. Keeps null (not reported) as null. */
export function scale(v: number | null, grams: number): number | null {
  return v == null ? null : (v * grams) / 100;
}

export function scaleAll(n: Nutrients, grams: number): Nutrients {
  const out = {} as Nutrients;
  for (const k of Object.keys(n) as NutrientKey[]) out[k] = scale(n[k], grams);
  return out;
}

/** Grams of food that provide 100 kcal. */
export function gramsPer100kcal(n: Nutrients): number | null {
  return n.energy ? (100 / n.energy) * 100 : null;
}

export function pctDV(key: NutrientKey, amount: number | null): number | null {
  const dv = NUTRIENTS[key].dv;
  if (amount == null || !dv) return null;
  return (amount / dv) * 100;
}

export function fmt(v: number | null | undefined, digits?: number): string {
  if (v == null || Number.isNaN(v)) return "—";
  const d = digits ?? (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 0 : Math.abs(v) >= 1 ? 1 : 2);
  return v.toLocaleString("en-GB", { maximumFractionDigits: d, minimumFractionDigits: 0 });
}

export function fmtAmount(key: NutrientKey, v: number | null): string {
  if (v == null) return "Not reported";
  return `${fmt(v)} ${NUTRIENTS[key].unit}`;
}

/** Available carbohydrate (carbohydrate by difference minus fibre). */
export function availableCarbs(n: Nutrients): number | null {
  if (n.carbs == null) return null;
  return Math.max(0, n.carbs - (n.fibre ?? 0));
}

/** Glycaemic load for a portion = GI × available carbohydrate (g) / 100. */
export function glycaemicLoad(gi: number | null, n: Nutrients, grams: number): number | null {
  const ac = availableCarbs(n);
  if (gi == null || ac == null) return null;
  return (gi * ((ac * grams) / 100)) / 100;
}

export function giBand(gi: number): "low" | "medium" | "high" {
  return gi <= 55 ? "low" : gi < 70 ? "medium" : "high";
}

export function glBand(gl: number): "low" | "medium" | "high" {
  return gl <= 10 ? "low" : gl < 20 ? "medium" : "high";
}

/**
 * Splits 100 g of food into the parts shown in the 100-square grid. Water, sugars, fibre,
 * fat and protein come straight from the source; "other" is the remainder (starch and other
 * carbohydrate, minerals, organic acids). Sugars are counted inside carbohydrate.
 */
export function compositionOf100g(n: Nutrients) {
  const water = n.water ?? 0;
  const sugars = n.sugars ?? 0;
  const fibre = n.fibre ?? 0;
  const fat = n.fat ?? 0;
  const protein = n.protein ?? 0;
  const other = Math.max(0, 100 - water - sugars - fibre - fat - protein);
  return [
    { key: "water", label: "Water", g: water, color: "var(--c-water)", missing: n.water == null },
    { key: "sugars", label: "Natural sugars", g: sugars, color: "var(--c-sugar)", missing: n.sugars == null },
    { key: "fibre", label: "Fibre", g: fibre, color: "var(--c-fibre)", missing: n.fibre == null },
    { key: "fat", label: "Fat", g: fat, color: "var(--c-fat)", missing: n.fat == null },
    { key: "protein", label: "Protein", g: protein, color: "var(--c-protein)", missing: n.protein == null },
    { key: "other", label: "Starch, minerals & other", g: other, color: "var(--c-other)", missing: false },
  ];
}

/** Converts grams to the display unit. */
export function weight(g: number, units: "metric" | "imperial"): string {
  if (units === "imperial") {
    const oz = g / 28.3495;
    return `${oz >= 10 ? Math.round(oz) : oz.toFixed(1)} oz`;
  }
  return `${Math.round(g)} g`;
}
