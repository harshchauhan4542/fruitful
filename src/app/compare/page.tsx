import type { Metadata } from "next";
import { Suspense } from "react";
import { HeaderDecor } from "@/components/ui/Decor";
import { Compare } from "@/components/Compare";

export const metadata: Metadata = {
  title: "Compare fruits",
  description: "Compare two or three fruits side by side per 100 g, per serving, per 100 calories or per unit of your own currency.",
};

export default function ComparePage() {
  return (
    <div className="relative isolate mx-auto max-w-[80rem] px-5 md:px-10 pt-10 md:pt-14">
      <HeaderDecor />
      <header className="mb-10 max-w-3xl">
        <h1 className="display text-[clamp(2.4rem,5vw,4rem)]">Compare fruits</h1>
        <p className="mt-3 text-lg text-ink-2">
          Pick two or three fruits and see the differences that matter, by weight, by serving, by calorie or by what your money buys.
        </p>
      </header>
      <Suspense fallback={<div className="h-72 rounded-[1.5rem] bg-parchment" aria-busy="true" />}>
        <Compare />
      </Suspense>
    </div>
  );
}
