import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-rule bg-[var(--deep)] text-ink">
      <div className="mx-auto max-w-[80rem] px-5 md:px-10 py-16 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="display text-4xl">Fruitful</p>
          <p className="mt-4 max-w-md text-ink-2">
            Don&rsquo;t just tell people which fruits are healthy. Help them understand their food, find better alternatives and make informed choices every day.
          </p>
          <p className="mt-6 text-sm text-ink-2 max-w-md">
            Free, with no advertising, no accounts and no tracking. Your favourites and lists stay in this browser.
          </p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3 grid gap-2 content-start text-[0.95rem]">
          <Link className="hover:underline" href="/fruits">All fruits</Link>
          <Link className="hover:underline" href="/goals">Find my fruit</Link>
          <Link className="hover:underline" href="/snacks">Snack swaps</Link>
          <Link className="hover:underline" href="/compare">Compare fruits</Link>
          <Link className="hover:underline" href="/seasonal">In season</Link>
          <Link className="hover:underline" href="/learn">Learn</Link>
          <Link className="hover:underline" href="/about">How we work</Link>
          <Link className="hover:underline" href="/credits">Photo credits</Link>
          <Link className="hover:underline" href="/contact">Contact</Link>
        </nav>
        <div className="md:col-span-4 text-sm text-ink-2 space-y-3">
          <p className="font-semibold text-forest">Not medical advice</p>
          <p>
            Fruitful is an educational resource. Fruit is part of a healthy diet; it does not cure or treat disease, and it does not replace
            medicines or advice from a qualified health professional. If you have a medical condition, are pregnant or take regular medication,
            check changes to your diet with your doctor, pharmacist or dietitian.
          </p>
          <p>
            Nutrient data: USDA FoodData Central (SR Legacy) and ICMR-NIN. Photographs: Wikimedia Commons contributors, used under their stated
            licences.
          </p>
        </div>
      </div>
    </footer>
  );
}
