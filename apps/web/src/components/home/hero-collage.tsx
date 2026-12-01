"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Logo } from "@/components/brand/logo";
import { PauseGlyph, PlayGlyph } from "@/components/icons";
import { useI18n } from "@/components/providers";
import { FlaggedText, flagPlaces } from "@/components/result/flagged-text";
import { VerdictBadge } from "@/components/result/verdict";
import type { Demo } from "@/data/demos";
import { bnDigits } from "@/lib/format";
import { useMediaQuery, useMounted } from "@/lib/use-client";

/** the CSS animations of the reading pass (globals.css, "the hero's picture"); a replay restarts them */
const PASS = new Set(["hero-scan", "hero-scan-out", "hero-mark", "hero-mark-n", "hero-flag", "hero-score", "hero-verdict"]);
/** a replay skips most of the page-load lead-in, so the line starts reading at once */
const LEAD = 560;

const isPass = (a: Animation): a is CSSAnimation => a instanceof CSSAnimation && PASS.has(a.animationName);

/** The hero's picture: the scam SMS in a messages window on the lit frame, and Sotorko's verdict card
 *  standing off its lower-left corner. On load (CSS, before any script runs) a gold line reads down the
 *  message, each flagged phrase is marked as the line passes it, the card rises and its score counts up.
 *  A mouse tilts the picture a few degrees toward itself on a critically damped spring (the card floats
 *  in front, so the layers part); coming back onto the picture replays the reading, and so does scrolling
 *  back up to the hero after leaving it. The frame's light drifts slowly; the disc pauses it. Reduced
 *  motion gets the finished picture. */
export function HeroCollage({ demo }: { demo: Demo }) {
  const { lang, t } = useI18n();
  const stage = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const lastRun = useRef(0);
  const quiet = useMediaQuery("(prefers-reduced-motion: reduce), (max-width: 639px)");
  const still = !useMounted() || quiet;
  const [paused, setPaused] = useState(false);

  const text = demo.text ?? "";
  const at = flagPlaces(text, demo.flags);
  const timing = { "--at-first": Math.min(...at), "--at-last": Math.max(...at) } as CSSProperties;
  const digit = (i: number) => (lang === "bn" ? bnDigits(i) : String(i));

  // tilt toward a mouse: rotate the stage, move the light with the pointer and the window a little against
  // it. Reads happen in the pointer handler, writes in the frame; nothing runs once the spring is at rest.
  useEffect(() => {
    const el = stage.current;
    const lt = light.current;
    const w = win.current;
    const host = el?.parentElement;
    const section = el?.closest("section");
    if (!el || !lt || !w || !host || !section) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // damping ratio 1, response 0.6 s: no overshoot, and a new target bends the motion from where it is
    const k = ((2 * Math.PI) / 0.6) ** 2;
    const c = 2 * Math.sqrt(k);
    let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, raf = 0, last = 0;
    const write = () => {
      el.style.transform = `rotateX(${(-y * 2.6).toFixed(3)}deg) rotateY(${(x * 3.6).toFixed(3)}deg)`;
      lt.style.transform = `translate3d(${(x * 36).toFixed(2)}px, ${(y * 28).toFixed(2)}px, 0)`;
      w.style.transform = `translate3d(${(-x * 7).toFixed(2)}px, ${(-y * 5).toFixed(2)}px, 0)`;
    };
    const step = (now: number) => {
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      vx += (-k * (x - tx) - c * vx) * dt;
      x += vx * dt;
      vy += (-k * (y - ty) - c * vy) * dt;
      y += vy * dt;
      const done = Math.abs(x - tx) + Math.abs(y - ty) < 5e-4 && Math.abs(vx) + Math.abs(vy) < 5e-3;
      if (done) {
        x = tx;
        y = ty;
        vx = vy = 0;
      }
      write();
      raf = done ? 0 : requestAnimationFrame(step);
    };
    const kick = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = host.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.75)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 0.75)));
      kick();
    };
    const leave = () => {
      tx = 0;
      ty = 0;
      kick();
    };
    section.addEventListener("pointermove", move, { passive: true });
    section.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      cancelAnimationFrame(raf);
      el.style.transform = "";
      lt.style.transform = "";
      w.style.transform = "";
    };
  }, []);

  // the pause disc's state, for the observer below (which is set up once)
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Off screen, the light stops drifting. Once the hero has left the screen entirely, its headline and its
  // reading pass are set back to their start (out of sight), and they play again when the reader scrolls
  // back up to it, unless the motion is paused. Coming back from below, the hero's foot shows first and
  // its headline last, so they wait until three quarters of it (or of the screen) is back.
  useEffect(() => {
    const el = stage.current;
    const hero = el?.closest("section");
    if (!el || !hero || !("IntersectionObserver" in window)) return;
    const entrance = () =>
      hero.getAnimations({ subtree: true }).filter((a): a is CSSAnimation => a instanceof CSSAnimation && (a.animationName === "wd-in" || PASS.has(a.animationName)));
    let reset = false;
    const io = new IntersectionObserver(
      (es) => {
        const e = es[es.length - 1]!;
        const vh = e.rootBounds?.height ?? window.innerHeight;
        if (!e.isIntersecting) {
          el.dataset.away = "";
          if (!pausedRef.current && !reset) {
            reset = true;
            entrance().forEach((a) => {
              a.pause();
              a.currentTime = 0;
            });
          }
          return;
        }
        delete el.dataset.away;
        if (reset && (e.intersectionRatio >= 0.75 || e.intersectionRect.height >= vh * 0.75)) {
          reset = false;
          entrance().forEach((a) => {
            if (a.playState === "paused") a.play();
          });
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  // coming back onto the picture reads the message again (not while it is reading, not twice in 2.5 s)
  const replay = (e: ReactPointerEvent) => {
    const el = stage.current;
    if (!el || still || paused || e.pointerType === "touch") return;
    const anims = el.getAnimations({ subtree: true }).filter(isPass);
    if (!anims.length || anims.some((a) => a.playState === "running") || performance.now() - lastRun.current < 2500) return;
    lastRun.current = performance.now();
    for (const a of anims) {
      a.currentTime = LEAD;
      a.play();
    }
  };

  // pausing finishes a reading in progress and holds the light where it is
  const togglePause = () => {
    if (!paused) stage.current?.getAnimations({ subtree: true }).filter(isPass).forEach((a) => a.finish());
    setPaused(!paused);
  };

  return (
    <>
      <div ref={stage} className={paused ? "hero-art is-paused" : "hero-art"} data-enter-media style={timing} onPointerEnter={replay}>
        <div className="hero-art__frame lit" role="img" aria-label={t.home.hero.artLabel}>
          <div ref={light} className="hero-light" aria-hidden="true" />
          <div ref={win} className="hero-win scope-light" data-theme="light" data-ui="sms" aria-hidden="true">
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
                <FlaggedText text={text} flags={demo.flags} lang={lang} at={at} />
                <span className="hero-scan" />
              </div>
              <div className="hero-win__phoneverdict">
                <VerdictBadge verdict={demo.verdict} t={t} size="sm" label={`${t.common.verdict[demo.verdict]}, ${digit(demo.score)}`} />
              </div>
            </div>
          </div>
        </div>

        <div className="hero-float">
          <div className="hero-card scope-light" data-theme="light" data-ui="verdict" aria-hidden="true">
            <div className="hero-card__top">
              <VerdictBadge verdict={demo.verdict} t={t} size="sm" />
              <span className="hero-card__score num" style={{ "--to": demo.score } as CSSProperties}>
                <span className="hero-card__score-n">{digit(demo.score)}</span>
              </span>
            </div>
            <ol className="hero-card__flags">
              {demo.flags.map((f, i) => (
                <li key={f.rule} style={{ "--at": at[i] } as CSSProperties}>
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
      </div>
      {!still && (
        <button type="button" className="loop-pause" aria-label={t.common.pauseMotion} aria-pressed={paused} onClick={togglePause}>
          {paused ? <PlayGlyph /> : <PauseGlyph />}
        </button>
      )}
    </>
  );
}
