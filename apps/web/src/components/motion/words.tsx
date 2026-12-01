import { Fragment, type CSSProperties } from "react";

export type WordPart = string | { text: string; className?: string };

/** A heading's words, each in its own mask (.wd) and numbered for the stagger (--w). The motion layer
 *  in globals.css moves them: English words rise from their baseline, Bangla words hang down from the
 *  matra, as in the logo film. Without script, under reduced motion and in print they stand as written.
 *  Parts are joined by one space; a part with a className keeps it (the muted half of a heading). */
export function Words({ parts, start = 0 }: { parts: WordPart[]; start?: number }) {
  let w = start;
  return (
    <>
      {parts.map((part, i) => {
        const { text, className } = typeof part === "string" ? { text: part, className: undefined } : part;
        const words = text.split(/\s+/).filter(Boolean);
        const run = words.map((word, j) => (
          <Fragment key={j}>
            <span className="wd">
              <span className="wd__i" style={{ "--w": w++ } as CSSProperties}>
                {word}
              </span>
            </span>
            {j < words.length - 1 ? " " : null}
          </Fragment>
        ));
        return (
          <Fragment key={i}>
            {i > 0 ? " " : null}
            {className ? <span className={className}>{run}</span> : run}
          </Fragment>
        );
      })}
    </>
  );
}

/** how many words Words() will draw for these parts (to continue a stagger after them) */
export function wordCount(parts: WordPart[]): number {
  return parts.reduce((n, p) => n + (typeof p === "string" ? p : p.text).split(/\s+/).filter(Boolean).length, 0);
}
