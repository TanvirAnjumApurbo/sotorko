"use client";

import { useState } from "react";
import { toast } from "sonner";
import { FlagIcon, ShareIcon } from "@/components/icons";
import { useI18n } from "@/components/providers";
import { getDemo } from "@/data/demos";
import { cn } from "@/lib/cn";
import { bnDigits } from "@/lib/format";
import { fill } from "@/lib/i18n";
import { FeedbackSheet, ReportSheet } from "./sheets";

/** Report as scam, This result is wrong, Share. On phones they sit in a bar
 *  at the thumb; on wider screens in the side column. */
export function ResultActions({ id, layout }: { id: string; layout: "side" | "bar" }) {
  const { lang, t } = useI18n();
  const demo = getDemo(id);
  const [report, setReport] = useState(false);
  const [wrong, setWrong] = useState(false);

  const share = async () => {
    if (!demo) return;
    const flag = demo.flags[0]?.title[lang] ? `${demo.flags[0].title[lang]}।` : "";
    const text = fill(t.result.shareText, {
      verdict: t.common.verdict[demo.verdict],
      score: lang === "bn" ? bnDigits(demo.score) : demo.score,
      flag: lang === "bn" ? flag : flag.replace("।", "."),
    });
    const url = window.location.href;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      toast.success(t.result.shareCopied, { description: t.result.shareHint });
    } catch {
      /* the person closed the share sheet */
    }
  };

  return (
    <>
      <div className={cn("result-actions", `result-actions--${layout}`)}>
        <button type="button" className="btn btn--ink" onClick={() => setReport(true)}>
          <FlagIcon className="size-[18px]" />
          {t.result.report}
        </button>
        <button type="button" className="btn btn--quiet" onClick={() => setWrong(true)}>
          {t.result.wrong}
        </button>
        <button type="button" className={cn("btn btn--quiet", layout === "bar" && "result-actions__share")} onClick={share} aria-label={layout === "bar" ? t.result.share : undefined}>
          <ShareIcon className="size-[18px]" />
          {layout === "side" && t.result.share}
        </button>
      </div>
      <ReportSheet demo={demo} open={report} onOpenChange={setReport} />
      <FeedbackSheet demo={demo} open={wrong} onOpenChange={setWrong} />
    </>
  );
}
