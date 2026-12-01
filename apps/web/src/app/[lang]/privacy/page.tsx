import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { ShieldIcon } from "@/components/icons";
import { getDict, isLang, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/share";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMetadata(lang, "privacy/", t.privacy.metaTitle, t.privacy.metaDescription);
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw as Lang;
  const t = getDict(lang);
  const p = t.privacy;
  return (
    <>
      <main id="top" className="page read-page">
        <div className="wrap">
          <header className="grid page-head">
            <h1 className="span-6 t-h1 read-h1">{p.h1}</h1>
            <div className="span-5 cs-8 page-head__lead">
              <p className="t-lead">{p.lead}</p>
              <p className="proto-note t-small">
                <ShieldIcon className="size-5 flex-none" />
                {p.prototype}
              </p>
            </div>
          </header>
          <div className="policy">
            {p.sections.map((s) => (
              <section key={s.title} className="grid policy__row" aria-labelledby={`p-${s.title}`}>
                <h2 id={`p-${s.title}`} className="span-4 t-card">
                  {s.title}
                </h2>
                <ul className="span-7 cs-6">
                  {s.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Closing lang={lang} />
    </>
  );
}
