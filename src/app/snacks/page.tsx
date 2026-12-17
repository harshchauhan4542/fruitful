import type { Metadata } from "next";
import { Suspense } from "react";
import { HeaderDecor } from "@/components/ui/Decor";
import { SnackSwap } from "@/components/SnackSwap";

export const metadata: Metadata = {
  title: "Healthier snack swaps",
  description:
    "Compare chips, biscuits, cookies, chocolate, juice drinks and cola with guava, apples, bananas, oranges, nuts and roasted chana: calories, sugar, fibre, protein, fat and cost.",
};

export default function SnacksPage() {
  return (
    <div className="relative isolate mx-auto max-w-[80rem] px-5 md:px-10 pt-10 md:pt-14 pb-20">
      <HeaderDecor />
      <header className="mb-10 max-w-3xl">
        <h1 className="display text-[clamp(2.4rem,6vw,4rem)] text-forest">Healthier snack swaps</h1>
        <p className="mt-4 text-lg text-ink-2">
          Pick the packaged snack you reach for most. We&apos;ll show you fruit and whole-food alternatives, and exactly what you gain and give up with each.
        </p>
      </header>
      <Suspense fallback={<div className="h-64 rounded-[2rem] bg-mist" />}>
        <SnackSwap />
      </Suspense>
    </div>
  );
}
