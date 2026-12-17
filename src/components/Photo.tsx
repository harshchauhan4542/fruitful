import Image from "next/image";
import type { ImageCredit } from "@/lib/types";

/** Short plain-text credit, e.g. "Photo: Jane Doe, CC BY-SA 4.0". */
export function creditLine(img: ImageCredit) {
  return `Photo: ${img.artist || "Unknown author"}, ${img.license}`;
}

export function Photo({
  img,
  sizes,
  className = "",
  preload = false,
  eager = false,
  fill = true,
  blend,
}: {
  img: ImageCredit;
  sizes: string;
  className?: string;
  preload?: boolean;
  /** Load immediately (above the fold) without a preload hint. */
  eager?: boolean;
  fill?: boolean;
  /** Multiply white-background studio shots into the paper colour. */
  blend?: boolean;
}) {
  const onPaper = blend ?? img.blend ?? false;
  return (
    <Image
      src={img.src}
      alt={img.alt}
      {...(fill ? { fill: true } : { width: img.width, height: img.height })}
      sizes={sizes}
      preload={preload}
      loading={eager && !preload ? "eager" : undefined}
      quality={75}
      className={`object-cover ${onPaper ? "on-paper" : ""} ${className}`}
      style={img.position ? { objectPosition: img.position } : undefined}
    />
  );
}

export function Credit({ img, className = "" }: { img: ImageCredit; className?: string }) {
  return (
    <p className={`text-[0.72rem] leading-snug text-ink-2 ${className}`}>
      Photo:{" "}
      <a className="link" href={img.page} target="_blank" rel="noopener noreferrer">
        {img.artist || "Unknown author"}
      </a>
      , via Wikimedia Commons,{" "}
      <a className="link" href={img.licenseUrl || img.page} target="_blank" rel="noopener noreferrer license">
        {img.license}
      </a>
    </p>
  );
}
