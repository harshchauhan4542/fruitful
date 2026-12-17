import type { Metadata } from "next";
import { SavedView } from "@/components/SavedView";

export const metadata: Metadata = {
  title: "Saved",
  description: "Your favourite fruits, shopping list and recently viewed fruits. Stored only in your browser.",
  robots: { index: false },
};

export default function SavedPage() {
  return (
    <div className="mx-auto max-w-[80rem] px-5 md:px-10 pt-12">
      <header className="mb-14">
        <h1 className="display text-[clamp(2.4rem,6vw,4rem)] text-forest">Saved</h1>
        <p className="mt-3 text-[1.1rem] text-ink-2 measure">No account needed. Everything here is stored in this browser only and never sent anywhere.</p>
      </header>
      <SavedView />
    </div>
  );
}
