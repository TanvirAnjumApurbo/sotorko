import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { Closing } from "@/components/closing";
import { getDict, isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: { absolute: t.about.metaTitle }, description: t.about.metaDescription };
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw as Lang;
  const t = getDict(lang);
  const a = t.about;
  return (
    <>
      <main id="top" className="page read-page">
        <div className="wrap">
          <header className="grid page-head">
            <h1 className="span-7 t-h1 read-h1">{a.h1}</h1>
            <p className="span-4 cs-9 t-lead page-head__lead">{a.lead}</p>
          </header>

          <section className="grid read-sec about-name" aria-labelledby="name-h">
            <div className="span-5 about-name__mark">
              <Logo lang="bn" title="সতর্ক" className="h-auto w-full max-w-[300px]" />
              <Logo lang="en" title="sotorko." className="h-auto w-full max-w-[300px]" />
            </div>
            <div className="span-6 cs-7">
              <h2 id="name-h" className="t-h3">
                {a.nameTitle}
              </h2>
              <p className="read-sec__lead">{a.name}</p>
            </div>
          </section>

          <section className="grid read-sec" aria-labelledby="sdg-h">
            <div className="span-5">
              <span className="sdg-badge latin">SDG 8.10</span>
              <h2 id="sdg-h" className="t-h3">
                {a.sdgTitle}
              </h2>
            </div>
            <div className="span-7 cs-6 read-stack">
              <p>{a.sdg}</p>
              <p>{a.sdgHow}</p>
              <h3 className="t-label muted">{a.measureTitle}</h3>
              <ul className="dash-list">
                {a.measure.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="grid read-sec" aria-labelledby="team-h">
            <div className="span-5">
              <h2 id="team-h" className="t-h3">
                {a.teamTitle}
              </h2>
            </div>
            <div className="span-7 cs-6 read-stack">
              <p className="team-name latin">Hollow Vale</p>
              <p>{a.team}</p>
            </div>
          </section>

          <section className="grid read-sec" aria-labelledby="open-h">
            <div className="span-5">
              <h2 id="open-h" className="t-h3">
                {a.openTitle}
              </h2>
            </div>
            <ul className="span-7 cs-6 dash-list">
              {a.open.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </section>

          <section className="grid read-sec" id="sources" aria-labelledby="src-h">
            <div className="span-5">
              <h2 id="src-h" className="t-h3">
                {a.sourcesTitle}
              </h2>
            </div>
            <ol className="span-7 cs-6 sources">
              {t.sources.map((s) => (
                <li key={s.id}>
                  <a className="link" href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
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
