"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/icons";
import { useI18n } from "@/components/providers";
import { ReportForm } from "@/components/result/sheets";
import { getDemo, type Demo } from "@/data/demos";
import { href } from "@/lib/i18n";
import { useSearchParam } from "@/lib/use-client";

/** /report: the same form as the sheet, with the sent state on the page. ?demo=<id> prefills it. */
export function ReportPageForm() {
  const { lang, t } = useI18n();
  const demoId = useSearchParam("demo");
  const [cleared, setCleared] = useState(false);
  const [round, setRound] = useState(0);
  const [sent, setSent] = useState(false);
  // ?demo=<id> prefills the form once the page runs in the browser; "report another" clears it
  const demo: Demo | undefined = !cleared && demoId ? getDemo(demoId) : undefined;

  if (sent)
    return (
      <div className="report-sent" role="status">
        <span className="report-sent__icon">
          <CheckIcon className="size-6" />
        </span>
        <h2 className="t-h3">{t.report.sent}</h2>
        <p className="muted">{t.report.sentLine}</p>
        <div className="report-sent__actions">
          <button
            type="button"
            className="btn btn--ink"
            onClick={() => {
              setSent(false);
              setCleared(true);
              setRound((r) => r + 1);
            }}
          >
            {t.report.another}
          </button>
          <a className="btn btn--secondary" href={href(lang, "check/")}>
            {t.nav.cta}
          </a>
        </div>
      </div>
    );

  return <ReportForm key={`${demo?.id ?? "blank"}-${round}`} demo={demo} onSent={() => setSent(true)} />;
}
