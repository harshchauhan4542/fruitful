import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Citations, ReferenceList, collectCites } from "@/components/Evidence";
import { Credit, Photo } from "@/components/Photo";
import { articles, getArticle } from "@/content/articles";
import imagesJson from "../../../../data-sources/images.json";
import type { ImageCredit } from "@/lib/types";

const images = imagesJson as Record<string, ImageCredit>;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  return a ? { title: a.title, description: a.dek } : {};
}

export default async function ArticlePage({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const cites = new Citations();
  const body = a.Body({ cites });
  collectCites(body, cites);
  const idx = articles.indexOf(a);
  const next = articles[(idx + 1) % articles.length];

  return (
    <article className="mx-auto max-w-[80rem] px-5 md:px-10 pt-12">
      <header className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-2">
            <Link href="/learn" className="link">Learn</Link>
          </nav>
          <h1 className="display text-[clamp(2.8rem,6vw,5.4rem)] mt-4 text-forest">{a.title}</h1>
          <p className="mt-5 text-[1.3rem] leading-snug text-ink-2 measure font-display italic">{a.dek}</p>
          <p className="mt-4 text-sm text-ink-2">{a.minutes} minute read</p>
        </div>
      </header>
      {a.image && (
        <figure className="mt-10">
          <div className="relative aspect-[21/9] overflow-hidden bg-parchment">
            <Photo img={images[a.image]} sizes="100vw" preload />
          </div>
          <Credit img={images[a.image]} className="mt-2" />
        </figure>
      )}
      <div className="mt-12 grid gap-12 lg:grid-cols-12 [&>*]:min-w-0">
        <div className="lg:col-span-7 lg:col-start-2 prose-mag text-[1.1rem]">{body}</div>
        <aside className="lg:col-span-3 lg:col-start-10 text-sm text-ink-2 space-y-3 self-start lg:sticky lg:top-24">
          <p className="font-semibold text-ink">About this article</p>
          <p>Numbers come from USDA FoodData Central and the other sources listed below. Health statements are graded on our evidence scale.</p>
          <Link href="/about#grades" className="link block">How we grade evidence</Link>
        </aside>
      </div>
      <div className="mt-16 grid lg:grid-cols-12">
        <div className="lg:col-span-7 lg:col-start-2">
          <ReferenceList cites={cites} title="Sources" />
          <Link href={`/learn/${next.slug}`} className="group mt-16 block border-t border-sage pt-6">
            <span className="text-sm text-ink-2">Next article</span>
            <span className="display block text-4xl mt-1 group-hover:text-forest">{next.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
