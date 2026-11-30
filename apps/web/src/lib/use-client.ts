"use client";

import { useSyncExternalStore } from "react";

// Browser-only values, read without setState in an effect. Each gives its server value during the
// static render and hydration, then the browser's value, and media queries stay live.

const never = () => () => {};

/** true once the page runs in the browser */
export function useMounted() {
  return useSyncExternalStore(never, () => true, () => false);
}

/** whether a media query matches now (false on the server) */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** one query-string parameter of the page's address (null on the server) */
export function useSearchParam(name: string) {
  return useSyncExternalStore(
    never,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
}
