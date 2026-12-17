import type { Fruit, RegionCode } from "./types";

export interface Region {
  code: RegionCode;
  name: string;
  hemisphere: "north" | "south";
  currency: string;
  currencySymbol: string;
  units: "metric" | "imperial";
  /** How fruit seasons in this region are described. */
  note: string;
}

export const REGIONS: Region[] = [
  { code: "IN", name: "India", hemisphere: "north", currency: "INR", currencySymbol: "₹", units: "metric", note: "Seasons refer mainly to the plains of north and central India; hill and southern harvests can differ." },
  { code: "US", name: "United States", hemisphere: "north", currency: "USD", currencySymbol: "$", units: "imperial", note: "Seasons refer to the main US growing states; California and Florida extend many of them." },
  { code: "CA", name: "Canada", hemisphere: "north", currency: "CAD", currencySymbol: "C$", units: "metric", note: "Seasons refer to Canadian harvests, mainly Ontario, Quebec and British Columbia." },
  { code: "UK", name: "United Kingdom", hemisphere: "north", currency: "GBP", currencySymbol: "£", units: "metric", note: "Seasons refer to British-grown fruit, including glasshouse crops." },
  { code: "EU", name: "Europe", hemisphere: "north", currency: "EUR", currencySymbol: "€", units: "metric", note: "Seasons refer mainly to Mediterranean producers such as Spain, Italy and Greece." },
  { code: "AU", name: "Australia", hemisphere: "south", currency: "AUD", currencySymbol: "A$", units: "metric", note: "Southern hemisphere: seasons run roughly six months apart from Europe and North America." },
];

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));

export function getRegion(code: string | null | undefined): Region {
  return REGIONS.find((r) => r.code === code) ?? REGIONS[0];
}

export function climateSeason(month: number, hemisphere: "north" | "south"): string {
  const north = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"];
  const idx = hemisphere === "north" ? month - 1 : (month + 5) % 12;
  return north[idx];
}

export type SeasonStatus = "in" | "starting" | "ending" | "out" | "year-round" | "imported" | "unknown";

/** Where a fruit stands in a region in a given month (1–12), from the typical harvest window. */
export function seasonStatus(fruit: Fruit, region: RegionCode, month: number): SeasonStatus {
  const window = fruit.seasons[region];
  if (!window) return Object.keys(fruit.seasons).length === 0 ? "unknown" : "imported";
  if (window.length === 12) return "year-round";
  if (!window.includes(month)) return "out";
  if (window.length >= 3 && window[0] === month) return "starting";
  if (window.length >= 3 && window[window.length - 1] === month) return "ending";
  return "in";
}

export function isLocalNow(fruit: Fruit, region: RegionCode, month: number) {
  const s = seasonStatus(fruit, region, month);
  return s === "in" || s === "starting" || s === "ending";
}

export function describeWindow(months: number[] | undefined): string {
  if (!months || months.length === 0) return "Not grown locally";
  if (months.length === 12) return "Year-round";
  return `${MONTHS[months[0] - 1]} to ${MONTHS[months[months.length - 1] - 1]}`;
}
