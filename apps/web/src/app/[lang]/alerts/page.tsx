import type { Metadata } from "next";
import { WaveList } from "@/components/alerts/wave-list";
import { Closing } from "@/components/closing";
import { getDict, isLang, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/share";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMetadata(lang, "alerts/", t.alerts.metaTitle, t.alerts.metaDescription);
}

export default async function AlertsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw as Lang;
  const t = getDict(lang);
  return (
    <>
      <main id="top" className="page alerts-page">
        <div className="wrap">
          <div className="grid page-head">
            <div className="span-7">
              <span className="chip page-head__tag">{t.common.demoData}</span>
              <h1 className="t-h2">{t.alerts.h1}</h1>
            </div>
            <p className="span-5 cs-8 t-lead page-head__lead">{t.alerts.lead}</p>
          </div>
          <WaveList />
        </div>
      </main>
      <Closing lang={lang} />
    </>
  );
}
