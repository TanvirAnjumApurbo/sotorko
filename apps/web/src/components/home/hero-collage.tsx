"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { PauseGlyph, PlayGlyph } from "@/components/icons";
import { useI18n } from "@/components/providers";
import { FlaggedText } from "@/components/result/flagged-text";
import { VerdictBadge } from "@/components/result/verdict";
import type { Demo } from "@/data/demos";
import { cn } from "@/lib/cn";
import { bnDigits } from "@/lib/format";
import { useMediaQuery, useMounted } from "@/lib/use-client";

const HOLD = 1800; // the finished card rests first
const FIRST = 2000; // then the flags land one by one
const STEP = 700;

/** The hero's picture: the scam SMS in a messages window on the lit frame, and Sotorko's verdict card
 *  over its lower-left corner. One loop: finished first, then the
 *  three flags arrive 0.7 s apart and draw their marks in the message. Still on phones and under
 *  reduced motion; restarts when the pointer enters; a pause disc in the corner. */
export function HeroCollage({ demo }: { demo: Demo }) {
  const { lang, t } = useI18n();
  const n = demo.flags.length;
  const [shown, setShown] = useState(n);
  // the static render and hydration show the finished picture; phones and reduced motion keep it
  const quiet = useMediaQuery("(prefers-reduced-motion: reduce), (max-width: 639px)");
  const still = !useMounted() || quiet;
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const started = useRef(0);

  useEffect(() => {
    if (still || paused) return;
    const timers: number[] = [];
    const cycle = () => {
      started.current = performance.now();
      timers.push(window.setTimeout(() => setShown(n), 0));
      timers.push(window.setTimeout(() => setShown(0), HOLD));
      for (let i = 1; i <= n; i++) timers.push(window.setTimeout(() => setShown(i), FIRST + (i - 1) * STEP));
      timers.push(window.setTimeout(cycle, FIRST + (n - 1) * STEP + 500));
    };
    cycle();
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [still, paused, n, round]);

  const restart = () => {
    if (still || paused) return;
    if (performance.now() - started.current > 800) setRound((r) => r + 1);
  };

  const count = still || paused ? n : shown;
  const digit = (i: number) => (lang === "bn" ? bnDigits(i) : String(i));

  return (
    <div className="hero-art" data-ui-pause-host data-enter-media onPointerEnter={restart}>
      <div className="hero-art__frame lit" role="img" aria-label={t.home.hero.artLabel}>
        <div className="hero-win scope-light" data-theme="light" data-ui="sms" aria-hidden="true">
          <div className="hero-win__bar">
            <span className="hero-win__dots">
              <i />
              <i />
              <i />
            </span>
            <span>{t.home.hero.window}</span>
          </div>
          <div className="hero-win__body">
            <div className="hero-win__who">
              <span className="hero-win__avatar">+</span>
              <span className="hero-win__num latin">{demo.sender}</span>
              <span className="hero-win__time">{demo.time?.[lang]}</span>
            </div>
            <div className="hero-win__bubble">
              <FlaggedText text={demo.text ?? ""} flags={demo.flags} lang={lang} shown={count} />
            </div>
            <div className="hero-win__phoneverdict">
              <VerdictBadge verdict={demo.verdict} t={t} size="sm" label={`${t.common.verdict[demo.verdict]}, ${digit(demo.score)}`} />
            </div>
          </div>
        </div>

        <div className="hero-card scope-light" data-theme="light" data-ui="verdict" aria-hidden="true">
          <div className="hero-card__top">
            <VerdictBadge verdict={demo.verdict} t={t} size="sm" />
            <span className="hero-card__score num">{digit(demo.score)}</span>
          </div>
          <ol className="hero-card__flags">
            {demo.flags.map((f, i) => (
              <li key={f.rule} className={cn(i >= count && "is-off")}>
                <b>{digit(i + 1)}</b>
                <span>{f.title[lang]}</span>
              </li>
            ))}
          </ol>
          <div className="hero-card__foot">
            <span>{t.common.demoResult}</span>
            <Logo lang={lang} title="" className="h-[15px] w-auto text-[#0b1530]" />
          </div>
        </div>
      </div>
      {!still && (
        <button type="button" className="loop-pause" aria-label={t.common.pauseMotion} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? <PlayGlyph /> : <PauseGlyph />}
        </button>
      )}
    </div>
  );
}
