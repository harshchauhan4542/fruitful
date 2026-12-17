import type { Metadata } from "next";
import Link from "next/link";
import { Credit, Photo } from "@/components/Photo";
import { articles } from "@/content/articles";
import imagesJson from "../../../data-sources/images.json";
import { HeaderDecor } from "@/components/ui/Decor";
import type { ImageCredit } from "@/lib/types";

const images = imagesJson as Record<string, ImageCredit>;

export const metadata: Metadata = {
  title: "Learn: fruit and nutrition explained",
  description: "Whole fruit versus juice, natural and added sugar, fibre, glycaemic index, serving sizes, seasonal eating, myths and safety.",
};

export default function LearnIndex() {
  const withImg = articles.filter((a) => a.image);
  const rest = articles.filter((a) => !a.image);
  return (
    <div className="relative isolate mx-auto max-w-[80rem] px-5 md:px-10 pt-10 md:pt-14 pb-20">
      <HeaderDecor />
      <header className="grid gap-6 lg:grid-cols-12 items-end">
        <h1 className="lg:col-span-7 display text-[clamp(2.4rem,6vw,4rem)] text-forest">Understand your food</h1>
        <p className="lg:col-span-5 text-[1.1rem] text-ink-2 measure">
          Short explainers on the ideas behind the numbers. Each one is sourced and written for anyone, with no prior knowledge needed.
        </p>
      </header>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {withImg.map((a, i) => (
          <article key={a.slug} data-reveal="rise" style={{ "--i": i } as React.CSSProperties} className="card overflow-hidden">
            <Link href={`/learn/${a.slug}`} className="group block">
              <div className="relative aspect-[16/9] overflow-hidden bg-parchment">
                <Photo img={images[a.image!]} eager={i === 0} sizes="(min-width:768px) 45vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.02]" />
              </div>
              <div className="px-6 pt-5">
                <h2 className="display text-3xl group-hover:text-forest-2">{a.title}</h2>
                <p className="mt-2 text-ink-2 measure">{a.dek}</p>
                <p className="mt-3 text-sm font-semibold text-forest-2">{a.minutes} minute read</p>
              </div>
            </Link>
            <Credit img={images[a.image!]} className="px-6 pb-5 mt-2" />
          </article>
        ))}
      </div>

      <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((a, i) => (
          <li key={a.slug} data-reveal="rise" style={{ "--i": i % 3 } as React.CSSProperties}>
            <Link href={`/learn/${a.slug}`} className="group panel flex h-full flex-col p-6 transition-colors hover:bg-mist">
              <h2 className="display text-2xl group-hover:text-forest-2">{a.title}</h2>
              <p className="mt-2 text-ink-2">{a.dek}</p>
              <p className="mt-auto pt-4 text-sm font-semibold text-forest-2">{a.minutes} minute read</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
