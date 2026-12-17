import type { MetadataRoute } from "next";
import { articles } from "@/content/articles";
import { fruits } from "@/lib/data";

import { SITE_URL as BASE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/fruits", "/goals", "/snacks", "/compare", "/seasonal", "/learn", "/about", "/credits", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${BASE}${p}` })),
    ...fruits.map((f) => ({ url: `${BASE}/fruits/${f.slug}` })),
    ...articles.map((a) => ({ url: `${BASE}/learn/${a.slug}` })),
  ];
}
