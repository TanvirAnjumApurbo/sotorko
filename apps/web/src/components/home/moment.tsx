"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";

type MomentEl = HTMLElement & { __moment?: { destroy?: () => void }; __momentP?: Promise<unknown> };
type Loader = { mount: (el: HTMLElement) => Promise<unknown> };

const LOADER = "/assets/moments/moments.js";

/** Hosts one of the animation modules in public/assets/moments. Their loader mounts it after hydration;
 *  mounting is idempotent, so a client-side visit back to the page mounts the fresh element and the old
 *  one is destroyed on the way out. */
export function Moment({
  id,
  opts,
  as = "div",
  className,
  label,
  children,
}: {
  id: "marquee-row" | "liquid-type";
  opts?: Record<string, unknown>;
  as?: "div" | "span";
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const ref = useRef<MomentEl>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let gone = false;
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ LOADER)
      .then((m: Loader) => {
        if (!gone) return m.mount(el);
      })
      .catch(() => el.classList.add("mo-safe"));
    return () => {
      gone = true;
      try {
        el.__moment?.destroy?.();
      } catch {
        /* already gone */
      }
      delete el.__moment;
      delete el.__momentP;
      el.removeAttribute("data-moment-mounted");
    };
  }, []);
  const host = {
    className,
    "data-moment": id,
    "data-moment-opts": opts ? JSON.stringify(opts) : undefined,
    "aria-label": label,
    role: label ? "group" : undefined,
  };
  return as === "span" ? (
    <span ref={ref as RefObject<HTMLSpanElement | null>} {...host}>
      {children}
    </span>
  ) : (
    <div ref={ref as RefObject<HTMLDivElement | null>} {...host}>
      {children}
    </div>
  );
}
