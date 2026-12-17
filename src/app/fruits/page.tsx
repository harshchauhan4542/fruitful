import type { Metadata } from "next";
import { Suspense } from "react";
import { Library } from "@/components/Library";
import { HeaderDecor } from "@/components/ui/Decor";
import { fruits } from "@/lib/data";

export const metadata: Metadata = {
  title: "The fruit library",
  description: `Search ${fruits.length} fruits from around the world by name, regional name, type, nutrient and season. Sourced nutrition data for every fruit.`,
};

export default function FruitsPage() {
  return (
    <div className="relative isolate mx-auto max-w-[80rem] px-5 md:px-10 pt-10 md:pt-14">
      <HeaderDecor />
      <header className="mb-8 max-w-3xl">
        <h1 className="display text-[clamp(2.4rem,5vw,4rem)]">The fruit library</h1>
        <p className="mt-3 text-lg text-ink-2">
          {fruits.length} fruits eaten around the world, from apples and blueberries to amla, jamun and chikoo. Tap any fruit for its full profile.
        </p>
      </header>
      <Suspense fallback={<div className="h-40 rounded-[1.25rem] bg-parchment" aria-busy="true" />}>
        <Library />
      </Suspense>
    </div>
  );
}
