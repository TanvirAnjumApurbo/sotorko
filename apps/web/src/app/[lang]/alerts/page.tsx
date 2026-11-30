import type { Metadata } from "next";
import { WaveList } from "@/components/alerts/wave-list";
import { Closing } from "@/components/closing";
import { bnDigits } from "@/lib/format";
import { getDict, isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: { absolute: t.alerts.metaTitle }, description: t.alerts.metaDescription };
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
          <section className="how-waves" aria-labelledby="how-waves-h">
            <h2 id="how-waves-h" className="block__h">
              {t.alerts.howTitle}
            </h2>
            <ol>
              {t.alerts.how.map((s, i) => (
                <li key={s}>
                  <span className="num">{lang === "bn" ? bnDigits(i + 1) : i + 1}</span>
                  <p>{s}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </main>
      <Closing lang={lang} close={false} />
    </>
  );
}
