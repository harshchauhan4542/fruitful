import type { Metadata } from "next";
import { Suspense } from "react";
import { HeaderDecor } from "@/components/ui/Decor";
import { GoalFinder } from "@/components/GoalFinder";

export const metadata: Metadata = {
  title: "Find the right fruit for you",
  description:
    "Tell us what you want, from more fibre to quick energy or healthier blood pressure, and get the fruits that fit, ranked by transparent, published rules.",
};

export default function GoalsPage() {
  return (
    <div className="relative isolate mx-auto max-w-[80rem] px-5 md:px-10 pt-10 md:pt-14 pb-10">
      <HeaderDecor />
      <header className="mb-8 max-w-3xl">
        <h1 className="display text-[clamp(2.4rem,5vw,4rem)]">Find the right fruit for you</h1>
        <p className="mt-3 text-lg text-ink-2">
          Say what you want in your own words. We match it to a goal, rank all 30 fruits by a published rule, and adjust for anything you tell us about yourself.
        </p>
      </header>
      <Suspense fallback={<div className="h-80 rounded-[2rem] bg-mist" aria-busy="true" />}>
        <GoalFinder />
      </Suspense>
    </div>
  );
}
