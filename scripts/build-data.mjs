// Builds src/data/fruits.json and src/data/snacks.json from the source files in data-sources/.
// Run with: npm run build:data
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

const editorial = read("data-sources/editorial.json");
const usda = read("data-sources/usda-sr-legacy-extract.json");
const manual = read("data-sources/manual-nutrients.json");
const images = read("data-sources/images.json");
const snacksSrc = read("data-sources/snacks.json");

function months(range) {
  const [a, b] = range.split("-").map(Number);
  const out = [];
  for (let m = a; ; m = (m % 12) + 1) {
    out.push(m);
    if (m === b) break;
  }
  return out;
}

function usdaSource(key) {
  const u = usda[key];
  return {
    ref: "usda-fdc",
    label: `USDA FoodData Central, SR Legacy: ${u.description}`,
    id: `FDC ${u.fdcId}`,
    url: `https://fdc.nal.usda.gov/food-details/${u.fdcId}/nutrients`,
  };
}

function image(key) {
  const img = images[key];
  if (!img) throw new Error(`Missing image for ${key}`);
  return img;
}

const fruits = editorial.map((e) => {
  let nutrients, source, portions;
  if (e.usda) {
    const u = usda[e.usda];
    if (!u) throw new Error(`Missing USDA data for ${e.usda}`);
    nutrients = u.nutrients;
    source = usdaSource(e.usda);
    portions = u.portions.filter((p) => !/NLEA/i.test(p.label) || e.serving.g === p.g);
  } else {
    const m = manual[e.slug];
    nutrients = m.nutrients;
    source = { ref: m.source, label: m.sourceLabel, note: m.note };
    portions = [];
  }
  const seasons = Object.fromEntries(Object.entries(e.seasons).map(([r, s]) => [r, months(s)]));
  return {
    slug: e.slug,
    name: e.name,
    scientificName: e.scientificName,
    category: e.category,
    nativeTo: e.nativeTo,
    aka: e.aka,
    intro: e.intro,
    serving: e.serving,
    portions,
    gi: e.gi,
    claims: e.claims,
    precautions: e.precautions,
    seasons,
    seasonNote: e.seasonNote,
    color: e.color,
    nutrients,
    source,
    image: image(e.slug),
  };
});

const snacks = {
  snacks: snacksSrc.snacks.map((s) => ({
    ...s,
    nutrients: usda[s.usda].nutrients,
    source: usdaSource(s.usda),
    image: images[`snack-${s.id}`] ?? null,
  })),
  alternatives: snacksSrc.alternatives.map((a) => ({
    ...a,
    nutrients: usda[a.usda].nutrients,
    source: usdaSource(a.usda),
    image: images[`alt-${a.id}`] ?? null,
  })),
};

fs.writeFileSync(path.join(root, "src/data/fruits.json"), JSON.stringify(fruits, null, 1));
fs.writeFileSync(path.join(root, "src/data/snacks.json"), JSON.stringify(snacks, null, 1));
console.log(`Built ${fruits.length} fruits, ${snacks.snacks.length} snacks, ${snacks.alternatives.length} non-fruit alternatives.`);
