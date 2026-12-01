import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { ReportPageForm } from "@/components/report-page-form";
import { getDict, isLang, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/share";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMetadata(lang, "report/", t.report.metaTitle, t.report.metaDescription);
}

export default async function ReportPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw as Lang;
  const t = getDict(lang);
  return (
    <>
      <main id="top" className="page">
        <div className="wrap grid report-layout">
          <div className="span-5">
            <h1 className="t-h2">{t.report.h1}</h1>
            <p className="t-lead report-layout__lead">{t.report.lead}</p>
            <div className="report-after">
              <h2 className="t-label muted">{t.report.after}</h2>
              <ol>
                {t.report.afterSteps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          </div>
          <div className="span-6 cs-7">
            <div className="report-card">
              <p className="t-small muted report-card__privacy">{t.report.privacy}</p>
              <ReportPageForm />
            </div>
          </div>
        </div>
      </main>
      <Closing lang={lang} />
    </>
  );
}
