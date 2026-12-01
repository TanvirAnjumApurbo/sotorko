import { Fragment, type CSSProperties } from "react";
import type { Flag } from "@/data/demos";
import { cn } from "@/lib/cn";
import type { Lang } from "@/lib/i18n";
import { bnDigits } from "@/lib/format";

type Seg = { text: string; flag?: number };

/** Split a message into plain runs and flagged runs (each phrase once, in text order). */
export function segment(text: string, flags: Flag[]): Seg[] {
  const hits = flags
    .map((f, i) => ({ i, at: f.phrase ? text.indexOf(f.phrase) : -1, len: f.phrase?.length ?? 0 }))
    .filter((h) => h.at >= 0)
    .sort((a, b) => a.at - b.at);
  const out: Seg[] = [];
  let pos = 0;
  for (const h of hits) {
    if (h.at < pos) continue; // overlapping phrase: keep the first
    if (h.at > pos) out.push({ text: text.slice(pos, h.at) });
    out.push({ text: text.slice(h.at, h.at + h.len), flag: h.i });
    pos = h.at + h.len;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}

/** Where each flag's words sit in the message, from 0 (its start) to 1 (its end): a reading pass that
 *  moves down the message reaches them in this order. A flag with no words in the message gets 1. */
export function flagPlaces(text: string, flags: Flag[]): number[] {
  const len = Math.max(1, text.length);
  return flags.map((f) => {
    const i = f.phrase ? text.indexOf(f.phrase) : -1;
    return i < 0 ? 1 : Math.min(1, (i + f.phrase!.length * 0.6) / len);
  });
}

/** The message with the words that fired each rule marked in verdict red, numbered like the flag list.
 *  `at` (from flagPlaces) gives each mark its place as --at, for a reading pass that marks them in turn. */
export function FlaggedText({ text, flags, lang, at, className }: { text: string; flags: Flag[]; lang: Lang; at?: number[]; className?: string }) {
  const segs = segment(text, flags);
  return (
    <p className={cn("flagged", className)}>
      {segs.map((s, k) =>
        s.flag === undefined ? (
          <Fragment key={k}>{s.text}</Fragment>
        ) : (
          <span key={k} className="mark" data-flag={s.flag + 1} style={at ? ({ "--at": at[s.flag] } as CSSProperties) : undefined}>
            {s.text}
            <sup className="mark__n" aria-hidden="true">
              {lang === "bn" ? bnDigits(s.flag + 1) : s.flag + 1}
            </sup>
          </span>
        ),
      )}
    </p>
  );
}
