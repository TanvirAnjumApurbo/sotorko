"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const HOLD_MS = 2000;

/** Press and hold to confirm: a fill sweeps across the button,
 *  linear over 2 s because it shows time passing; let go early and it snaps back in 200 ms. Works with
 *  a pointer and with Space or Enter held down. */
export function HoldButton({ children, hint, onConfirm, className }: { children: ReactNode; hint: string; onConfirm: () => void; className?: string }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const done = useRef(false);

  const start = () => {
    if (holding) return;
    done.current = false;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      done.current = true;
      setHolding(false);
      if ("vibrate" in navigator) navigator.vibrate?.(12);
      onConfirm();
    }, HOLD_MS);
  };
  const stop = () => {
    window.clearTimeout(timer.current);
    setHolding(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className={cn("hold", holding && "is-holding", className)}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop();
      }}
      onContextMenu={(e) => e.preventDefault()}
      aria-describedby={undefined}
    >
      <span className="hold__fill" aria-hidden="true" />
      <span className="hold__label">
        {children}
        <small>{hint}</small>
      </span>
    </button>
  );
}
