import Link from "next/link";
import { getFruit } from "@/lib/data";
import { Slice } from "@/components/ui/Slice";
import { Blob, Dot, Leaf } from "@/components/ui/Decor";

/** Where each slice sits in the pile: left/top in %, width in %, bob delay. */
const PILE: { slug: string; x: number; y: number; w: number; d: number }[] = [
  { slug: "watermelon", x: 6, y: 8, w: 34, d: 0 },
  { slug: "orange", x: 44, y: 0, w: 30, d: 1.2 },
  { slug: "kiwi", x: 70, y: 22, w: 26, d: 2.1 },
  { slug: "strawberry", x: 30, y: 36, w: 38, d: 0.6 },
  { slug: "mango", x: 2, y: 54, w: 30, d: 1.7 },
  { slug: "pomegranate", x: 64, y: 56, w: 32, d: 2.6 },
];

/** A playful pile of real fruit slices floating on a soft blob, for the home hero. */
export function FruitPile() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
      <Blob variant={0} className="absolute inset-[-6%] h-[112%] w-[112%] blob-breathe" />
      <Blob variant={2} color="rgba(95,208,138,0.08)" className="absolute -left-[8%] bottom-[-4%] h-[38%] w-[46%]" />
      <Leaf className="absolute left-[38%] top-[-4%] w-10 text-[#7da84a] -rotate-12 float-slow" />
      <Leaf className="absolute right-[-2%] top-[8%] w-8 text-sage rotate-45 float-slower" />
      <Leaf className="absolute left-[-3%] top-[40%] w-9 text-[#9cc26a] -rotate-[70deg] float-slower" />
      <Leaf className="absolute right-[30%] bottom-[-3%] w-8 text-[#f2b48a] rotate-[110deg] float-slow" />
      <Dot className="absolute left-[30%] top-[30%] h-2.5 w-2.5 bg-forest-2/60" />
      <Dot className="absolute right-[6%] top-[50%] h-3 w-3 bg-sun" />
      <Dot className="absolute left-[60%] bottom-[6%] h-2 w-2 bg-alert/50" />
      <Dot className="absolute left-[16%] top-[6%] h-2 w-2 bg-[#5a63b8]/50" />
      <ul>
        {PILE.map((p, i) => {
          const f = getFruit(p.slug);
          if (!f) return null;
          return (
            <li
              key={p.slug}
              className="pile-item absolute"
              style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, "--d": `${p.d}s`, "--i": i } as React.CSSProperties}
            >
              <Link href={`/fruits/${f.slug}`} className="group block" aria-label={f.name}>
                <Slice
                  img={f.image}
                  color={f.color}
                  sizes="(min-width:1024px) 13rem, 35vw"
                  eager
                  className="w-full transition-transform duration-500 group-hover:rotate-[20deg] group-hover:scale-105"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
