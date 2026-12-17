"use client";

import { useEffect, useRef } from "react";

/**
 * Renders a number (e.g. "46", "2.9", "94%") and counts up to it the first time it
 * scrolls into view. The real value is always in the HTML; the count only runs
 * when motion is allowed and the number starts off screen.
 */
export function CountUp({ value, className = "" }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^(\D*)([\d,]*\.?\d+)(.*)$/);
    if (!el || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, pre, numStr, post] = m;
    const target = parseFloat(numStr.replace(/,/g, ""));
    const decimals = (numStr.split(".")[1] ?? "").length;
    const r = el.getBoundingClientRect();
    // Already visible when it mounts: leave the number alone rather than flash it to zero.
    if (r.top < window.innerHeight && r.bottom > 0) return;

    let raf = 0;
    const run = () => {
      const start = performance.now();
      const dur = 900;
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${pre}${(target * eased).toFixed(decimals)}${post}`;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    el.textContent = `${pre}${(0).toFixed(decimals)}${post}`;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
