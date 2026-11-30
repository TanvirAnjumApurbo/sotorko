import { LOGO_BN, LOGO_EN } from "./logo-paths";

type Props = {
  lang: "bn" | "en";
  className?: string;
  /** Accessible name; pass "" when a visible label next to it already names it. */
  title?: string;
};

/** The Full Stop logo, inline so the letters follow the theme (currentColor) and the stop stays gold. */
export function Logo({ lang, className, title }: Props) {
  const L = lang === "bn" ? LOGO_BN : LOGO_EN;
  const label = title ?? (lang === "bn" ? "সতর্ক" : "Sotorko");
  return (
    <svg
      viewBox={L.viewBox}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <g transform={L.outer}>
        <g transform={L.inner}>
          <path d={L.letters} fill="currentColor" />
          {L.stop.kind === "path" ? (
            <path transform={L.stop.transform} d={L.stop.d} fill="var(--stop)" />
          ) : (
            <circle cx={L.stop.cx} cy={L.stop.cy} r={L.stop.r} fill="var(--stop)" />
          )}
        </g>
      </g>
    </svg>
  );
}
