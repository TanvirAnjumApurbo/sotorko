import { VerdictIcon } from "@/components/icons";
import type { Verdict } from "@/data/demos";
import { cn } from "@/lib/cn";
import type { Dict } from "@/lib/i18n";

export const TONE: Record<Verdict, { text: string; bg: string; fill: string }> = {
  safe: { text: "text-safe", bg: "bg-safe-bg", fill: "bg-safe" },
  suspicious: { text: "text-warn", bg: "bg-warn-bg", fill: "bg-warn" },
  scam: { text: "text-scam", bg: "bg-scam-bg", fill: "bg-scam" },
};

/** Verdict in words and icon, never colour alone. */
export function VerdictBadge({ verdict, t, label, size = "md", className }: { verdict: Verdict; t: Dict; label?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const tone = TONE[verdict];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full font-medium whitespace-nowrap",
        tone.bg,
        tone.text,
        size === "sm" && "px-2.5 py-1 text-[13px]",
        size === "md" && "px-3 py-1.5 text-[14px]",
        size === "lg" && "px-0 py-0 bg-transparent text-[clamp(20px,1.2vw+15px,26px)] font-display",
        className,
      )}
    >
      <VerdictIcon verdict={verdict} className={cn("flex-none", size === "lg" ? "size-[1.05em]" : "size-[1.15em]")} style={{ ["--bg" as string]: size === "lg" ? "var(--surface)" : undefined }} />
      {label ?? t.common.verdict[verdict]}
    </span>
  );
}
