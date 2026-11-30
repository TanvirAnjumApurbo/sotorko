"use client";

import { useEffect, useRef } from "react";
import type { Verdict } from "@/data/demos";
import { cn } from "@/lib/cn";
import type { Lang } from "@/lib/i18n";
import { TONE } from "./verdict";

/** The risk score counts up once from 0 when it first shows, then stands. Frames are written straight
 *  to the text node (no React render per frame) in the page's own numerals, so Bangla pages count in
 *  Bangla digits. The final figure is in the HTML for no-script and reduced motion. */
export function ScoreNumber({ score, lang, verdict, className, animate = true }: { score: number; lang: Lang; verdict: Verdict; className?: string; animate?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US");

  useEffect(() => {
    const el = ref.current;
    if (!el || !animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const f = new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US");
    const dur = 900;
    const start = performance.now();
    let raf = 0;
    const ease = (x: number) => 1 - Math.pow(1 - x, 3);
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = f.format(Math.round(score * ease(p)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    el.textContent = f.format(0);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = f.format(score);
    };
  }, [score, lang, animate]);

  return (
    <span ref={ref} className={cn("tnum score-num", TONE[verdict].text, className)} aria-label={fmt.format(score)}>
      {fmt.format(score)}
    </span>
  );
}

/** A thin track that fills to the score, in the verdict's colour, with the 35 and 70 thresholds marked. */
export function ScoreTrack({ score, verdict, className }: { score: number; verdict: Verdict; className?: string }) {
  return (
    <div className={cn("relative h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--ink)_10%,transparent)]", className)} aria-hidden="true">
      <div className={cn("score-fill absolute inset-y-0 left-0 rounded-full", TONE[verdict].fill)} style={{ width: `${Math.max(score, 3)}%` }} />
      <span className="absolute inset-y-0 w-px bg-[var(--bg)] opacity-70" style={{ left: "35%" }} />
      <span className="absolute inset-y-0 w-px bg-[var(--bg)] opacity-70" style={{ left: "70%" }} />
    </div>
  );
}
