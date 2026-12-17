import type { Metadata } from "next";
import Link from "next/link";
import imagesJson from "../../../data-sources/images.json";
import type { ImageCredit } from "@/lib/types";

const images = imagesJson as Record<string, ImageCredit>;

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Every photograph on Fruitful, with its author, source and licence.",
};

export default function CreditsPage() {
  const entries = Object.entries(images).sort((a, b) => a[0].localeCompare(b[0]));
  return (
    <div className="mx-auto max-w-[80rem] px-5 md:px-10 pt-12">
      <h1 className="display text-[clamp(2.4rem,6vw,4rem)] text-forest">Photo credits</h1>
      <p className="mt-4 text-[1.1rem] text-ink-2 measure">
        Every photograph on Fruitful is a real photograph from Wikimedia Commons, used under the licence its author chose. Images have been resized
        and compressed for the web; no other changes were made. Follow the links for full licence terms. Thank you to every photographer.
      </p>
      <div className="relative mt-12 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-[0.95rem]">
          <thead>
            <tr className="text-left text-sm text-ink-2 border-b border-sage">
              <th className="font-normal py-2 pr-4">Used for</th>
              <th className="font-normal py-2 pr-4">Original file</th>
              <th className="font-normal py-2 pr-4">Author</th>
              <th className="font-normal py-2">Licence</th>
            </tr>
          </thead>
          <tbody>
            {entries.map(([key, img]) => {
              const label = key.replace(/^alt-/, "").replace(/-/g, " ");
              const isFruit = !key.startsWith("alt-") && !["juice", "chips", "market"].includes(key);
              return (
                <tr key={key} className="border-b border-rule align-top">
                  <td className="py-3 pr-4 capitalize">{isFruit ? <Link href={`/fruits/${key}`} className="link">{label}</Link> : label}</td>
                  <td className="py-3 pr-4">
                    <a href={img.page} className="link break-all" target="_blank" rel="noopener noreferrer">
                      {img.title}
                    </a>
                  </td>
                  <td className="py-3 pr-4">{img.artist}</td>
                  <td className="py-3">
                    <a href={img.licenseUrl || img.page} className="link whitespace-nowrap" target="_blank" rel="noopener noreferrer license">
                      {img.license}
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
