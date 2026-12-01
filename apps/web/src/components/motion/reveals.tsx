"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Marks every [data-reveal] element .is-in each time it comes on screen, scrolling down or back up, and
 *  takes the mark away once the element has left the screen entirely, so its motion plays again the next
 *  time it comes in. Nothing is ever hidden while any part of it is on screen. What each one does is
 *  written in globals.css (the motion layer), only under html.rv, which the head script sets before the
 *  first paint: without script nothing is ever hidden. html.rv-ready says this controller is running; if it
 *  never does, the head script's html.rv-safe shows everything after 3 s.
 *  data-reveal="0.4" waits until that share of the element is on screen (a card whose picture is at its
 *  foot); a bare data-reveal comes in as its top passes the lower eighth of the screen. */
export function Reveals() {
  const pathname = usePathname();
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("rv-ready");
    const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    // in: far enough on screen (its own share, or the lower eighth cleared)
    const enters = new Map<number, IntersectionObserver>();
    const come = (entries: IntersectionObserverEntry[]) => {
      for (const e of entries) {
        const need = Number((e.target as HTMLElement).dataset.reveal) || 0;
        const vh = e.rootBounds?.height ?? window.innerHeight;
        // a share of the element, or the element filling that share of the screen (one taller than the screen)
        if (!e.isIntersecting || (need && e.intersectionRatio < need && e.intersectionRect.height < vh * need * 0.8)) continue;
        e.target.classList.add("is-in");
      }
    };
    // out: no part of it on screen any more, so it can play again
    const exit = new IntersectionObserver((entries) => {
      for (const e of entries) if (!e.isIntersecting) e.target.classList.remove("is-in");
    });
    for (const el of els) {
      const need = Math.min(0.9, Math.max(0, Number(el.dataset.reveal) || 0));
      let io = enters.get(need);
      if (!io) {
        io = need ? new IntersectionObserver(come, { threshold: [0, need / 2, need] }) : new IntersectionObserver(come, { rootMargin: "0px 0px -12% 0px" });
        enters.set(need, io);
      }
      io.observe(el);
      exit.observe(el);
    }
    return () => {
      enters.forEach((io) => io.disconnect());
      exit.disconnect();
    };
  }, [pathname]);
  return null;
}
