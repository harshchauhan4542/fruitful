import fruitsJson from "@/data/fruits.json";
import snacksJson from "@/data/snacks.json";
import refsJson from "@/data/references.json";
import type { Fruit, Reference, Snack } from "./types";

export const fruits = fruitsJson as unknown as Fruit[];
export const snacks = (snacksJson as unknown as { snacks: Snack[] }).snacks;
export const altFoods = (snacksJson as unknown as { alternatives: Snack[] }).alternatives;
export const references = refsJson as Record<string, Reference>;

const bySlug = new Map(fruits.map((f) => [f.slug, f]));

export function getFruit(slug: string): Fruit | undefined {
  return bySlug.get(slug);
}

export const categoryLabels: Record<Fruit["category"], string> = {
  pome: "Apples & pears",
  citrus: "Citrus",
  tropical: "Tropical",
  berry: "Berries & kiwifruit",
  stone: "Stone fruit",
  melon: "Melons",
  other: "Other fruit",
};

/** A fruit or a non-fruit alternative, normalised to a common shape for comparisons. */
export interface Food {
  id: string;
  name: string;
  serving: { label: string; g: number };
  nutrients: Fruit["nutrients"];
  image: Fruit["image"] | null;
  href?: string;
  dataNote?: string;
  color?: string;
  sourceLabel: string;
}

export function foodFromId(id: string): Food | undefined {
  const f = getFruit(id);
  if (f)
    return {
      id: f.slug,
      name: f.name,
      serving: f.serving,
      nutrients: f.nutrients,
      image: f.image,
      href: `/fruits/${f.slug}`,
      color: f.color,
      sourceLabel: f.source.label,
    };
  const a = altFoods.find((x) => x.id === id) ?? snacks.find((x) => x.id === id);
  if (a)
    return {
      id: a.id,
      name: a.name,
      serving: a.serving,
      nutrients: a.nutrients,
      image: a.image,
      dataNote: a.dataNote,
      sourceLabel: a.source.label,
    };
  return undefined;
}
