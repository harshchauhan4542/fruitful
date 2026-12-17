import Link from "next/link";
import { fruits } from "@/lib/data";
import { fmt } from "@/lib/nutrition";
import { Slice } from "@/components/ui/Slice";

/**
 * A slow, endless belt of every fruit in the library. It pauses on hover or focus,
 * and becomes a plain scrollable row when the visitor prefers reduced motion.
 */
export function FruitConveyor() {
  const row = (copy: boolean) =>
    fruits.map((f) => (
      <li key={`${copy ? "b" : "a"}-${f.slug}`} className="flex-none w-36 md:w-40">
        <Link
          href={`/fruits/${f.slug}`}
          className="group block text-center"
          tabIndex={copy ? -1 : undefined}
          aria-hidden={copy || undefined}
        >
          <Slice img={f.image} color={f.color} sizes="10rem" className="mx-auto w-28 md:w-32 transition-transform duration-500 group-hover:rotate-[24deg]" />
          <span className="mt-3 block display text-lg leading-tight group-hover:text-forest-2">{f.name}</span>
          <span className="block text-xs text-ink-2 tnum">{fmt(f.nutrients.energy)} kcal per 100 g</span>
        </Link>
      </li>
    ));

  return (
    <section aria-labelledby="conveyor-h" className="conveyor relative py-4">
      <h2 id="conveyor-h" className="sr-only">
        All {fruits.length} fruits in the library
      </h2>
      <div className="conveyor-viewport overflow-x-auto no-scrollbar">
        <ul className="conveyor-track flex w-max gap-4 px-5 md:px-10">
          {row(false)}
          {row(true)}
        </ul>
      </div>
    </section>
  );
}
