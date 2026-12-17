import type { Metadata } from "next";
import { Credit, Photo } from "@/components/Photo";
import { SeasonalView } from "@/components/SeasonalView";
import imagesJson from "../../../data-sources/images.json";
import { HeaderDecor } from "@/components/ui/Decor";
import type { ImageCredit } from "@/lib/types";

const market = (imagesJson as Record<string, ImageCredit>).market;

export const metadata: Metadata = {
  title: "What's in season",
  description: "Fruit in season in India, the US, Canada, the UK, Europe and Australia, month by month, with northern and southern hemisphere seasons.",
};

export default function SeasonalPage() {
  return (
      <div className="relative isolate mx-auto max-w-[80rem] px-5 md:px-10 pt-10 md:pt-14 pb-20">
      <HeaderDecor />
      <header className="grid gap-8 lg:grid-cols-12 items-center mb-10">
        <div className="lg:col-span-6">
          <h1 className="display text-[clamp(2.4rem,6vw,4rem)] text-forest">What&rsquo;s in season</h1>
          <p className="mt-4 text-lg text-ink-2 measure">
            When it is midsummer in Sydney, it is midwinter in Delhi. Choose where you live and a month to see which fruits are being harvested near you.
          </p>
        </div>
        <figure className="lg:col-span-6">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] bg-parchment">
            <Photo img={market} sizes="(min-width:1024px) 40rem, 100vw" preload />
          </div>
          <Credit img={market} className="mt-2 text-right" />
        </figure>
      </header>
      <SeasonalView />
    </div>
  );
}
