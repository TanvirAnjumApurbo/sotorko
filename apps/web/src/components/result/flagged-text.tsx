import { Fragment } from "react";
import type { Flag } from "@/data/demos";
import { cn } from "@/lib/cn";
import type { Lang } from "@/lib/i18n";
import { bnDigits } from "@/lib/format";

type Seg = { text: string; flag?: number };

/** Split a message into plain runs and the runs a rule fired on (each phrase once, in text order). */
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

/** The message with the words that fired each rule marked in verdict red, numbered like the flag list.
 *  `shown` lets a loop reveal the marks one by one (undefined: all shown). */
export function FlaggedText({ text, flags, lang, shown, className }: { text: string; flags: Flag[]; lang: Lang; shown?: number; className?: string }) {
  const segs = segment(text, flags);
  return (
    <p className={cn("flagged", className)}>
      {segs.map((s, k) =>
        s.flag === undefined ? (
          <Fragment key={k}>{s.text}</Fragment>
        ) : (
          <span key={k} className={cn("mark", shown !== undefined && s.flag >= shown && "is-off")} data-flag={s.flag + 1}>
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
