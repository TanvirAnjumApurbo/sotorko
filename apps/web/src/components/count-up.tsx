"use client";

import { useEffect, useRef } from "react";
import type { Lang } from "@/lib/i18n";

/** A figure that counts up once when it mounts, written to the DOM per frame (no React render per
 *  frame), in the page's numerals. The final figure is in the HTML; reduced motion shows it at once. */
export function CountUp({ value, lang, className, duration = 1000 }: { value: number; lang: Lang; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US");
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const f = new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US");
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = f.format(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = f.format(value);
    };
  }, [value, lang, duration]);
  return (
    <span ref={ref} className={className}>
      {fmt.format(value)}
    </span>
  );
}
