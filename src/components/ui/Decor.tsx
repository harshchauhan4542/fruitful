/**
 * Soft organic shapes, leaves and dots: the friendly, hand-made backdrop.
 * Purely decorative (aria-hidden) and always behind the content.
 */

const LEAF = "M2 30C2 13 14 2 32 2c0 18-11 30-30 28zM2 30L20 13";

export function Leaf({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 34 34" className={`leaf ${className}`} style={style} aria-hidden fill="currentColor">
      <path d={LEAF} />
      <path d="M2 30L20 13" fill="none" stroke="var(--paper)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

export function Dot({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden className={`dot block rounded-full ${className}`} style={style} />;
}

/** A large soft blob. `variant` picks one of three hand-drawn outlines. */
export function Blob({ variant = 0, className = "", color = "var(--mist)" }: { variant?: 0 | 1 | 2; className?: string; color?: string }) {
  const d = [
    "M421 63c62 41 93 129 70 208-23 80-99 151-187 164C215 448 115 404 66 330 17 256 18 152 72 87 126 22 233-6 312 4c40 5 77 25 109 59z",
    "M386 52c70 30 116 108 100 186-16 79-93 158-181 186-88 28-186 5-231-60C29 299 37 196 90 123 143 50 241 5 318 14c24 3 47 15 68 38z",
    "M407 98c47 62 52 158 4 226s-150 107-240 92C81 401 13 332 6 249-1 166 53 69 135 31 217-7 327-6 407 98z",
  ][variant];
  return (
    <svg viewBox="0 0 500 450" className={className} aria-hidden preserveAspectRatio="none">
      <path d={d} fill={color} />
    </svg>
  );
}

/** A page-header backdrop: blobs off the top-right corner with a few leaves and dots. */
export function HeaderDecor() {
  return (
    <div aria-hidden className="pointer-events-none absolute top-0 bottom-0 left-0 right-[calc(50%-50vw)] -z-10 overflow-hidden">
      <Blob variant={1} className="absolute -right-24 -top-28 w-[34rem] max-w-[90vw] h-[26rem] opacity-90" />
      <Blob variant={2} color="rgba(95,208,138,0.08)" className="absolute right-40 -top-16 w-60 h-52 hidden md:block" />
      <Leaf className="absolute right-[18%] top-10 w-9 text-sage rotate-12 float-slow" />
      <Leaf className="absolute right-[6%] top-48 w-7 text-[#f2b48a] -rotate-45 float-slower" />
      <Dot className="absolute right-[30%] top-24 h-2 w-2 bg-forest-2/50" />
      <Dot className="absolute right-[12%] top-6 h-2.5 w-2.5 bg-sun" />
      <Dot className="absolute right-[24%] top-56 h-1.5 w-1.5 bg-alert/50" />
    </div>
  );
}
