export type NutrientKey =
  | "energy" | "water" | "protein" | "fat" | "satFat" | "carbs" | "fibre" | "sugars"
  | "calcium" | "iron" | "magnesium" | "phosphorus" | "potassium" | "sodium" | "zinc"
  | "vitC" | "folate" | "vitA" | "vitE" | "vitK" | "vitB6" | "betaCarotene";

/** Values per 100 g edible portion. `null` means the source does not report it. */
export type Nutrients = Record<NutrientKey, number | null>;

export type Grade = "A" | "B" | "C" | "D";

export interface Claim {
  t: string;
  g: Grade;
  r: string[];
  goal?: string;
}

export interface Precaution {
  t: string;
  r: string[];
  severe?: boolean;
}

export interface Serving {
  label: string;
  g: number;
  basis: string;
  estimated?: boolean;
  derived?: boolean;
}

export interface ImageCredit {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  artist: string;
  license: string;
  licenseUrl: string;
  page: string;
  position?: string;
  /** Shot on white: multiplied into the paper colour. */
  blend?: boolean;
}

export interface DataSource {
  ref: string;
  label: string;
  id?: string;
  url?: string;
  note?: string;
}

export type Category = "pome" | "citrus" | "tropical" | "berry" | "stone" | "melon" | "other";

export interface Fruit {
  slug: string;
  name: string;
  scientificName: string;
  category: Category;
  nativeTo: string;
  aka: { name: string; where: string }[];
  intro: string;
  serving: Serving;
  portions: { label: string; g: number }[];
  gi: number | null;
  claims: Claim[];
  precautions: Precaution[];
  seasons: Partial<Record<RegionCode, number[]>>;
  seasonNote: string;
  /** Signature colour of the flesh, used for tinted panels. */
  color: string;
  nutrients: Nutrients;
  source: DataSource;
  image: ImageCredit;
}

export type RegionCode = "IN" | "US" | "CA" | "UK" | "EU" | "AU";

export interface Snack {
  id: string;
  name: string;
  aka?: string;
  serving: { label: string; g: number };
  liquid?: boolean;
  note?: string;
  dataNote?: string;
  alternatives?: string[];
  nutrients: Nutrients;
  source: DataSource;
  image: ImageCredit | null;
}

export interface Reference {
  text: string;
  url: string;
}
