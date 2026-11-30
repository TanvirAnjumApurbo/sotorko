import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Arrow } from "@/components/icons";
import { bnDigits } from "@/lib/format";
import { getDict, href, isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return { title: { absolute: t.how.metaTitle }, description: t.how.metaDescription };
}

export default async function HowPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw as Lang;
  const t = getDict(lang);
  const h = t.how;
  const n = (v: number) => (lang === "bn" ? bnDigits(v) : String(v));
  return (
    <>
      <main id="top" className="page read-page">
        <div className="wrap">
          <header className="grid page-head">
            <h1 className="span-6 t-h1 read-h1">{h.h1}</h1>
            <p className="span-5 cs-8 t-lead page-head__lead">{h.lead}</p>
          </header>

          <ol className="pipeline">
            {h.steps.map((s, i) => (
              <li key={s.title} className="pipeline__step">
                <span className="pipeline__n num" aria-hidden="true">
                  {n(i + 1)}
                </span>
                <div className="pipeline__text">
                  <h2 className="t-card">{s.title}</h2>
                  <p>{s.body}</p>
                </div>
                <p className="pipeline__tech latin-mix">{s.tech}</p>
              </li>
            ))}
          </ol>

          <section className="grid read-sec" aria-labelledby="formula-h">
            <div className="span-5">
              <h2 id="formula-h" className="t-h3">
                {h.formulaTitle}
              </h2>
              <p className="read-sec__lead">{h.formulaNote}</p>
            </div>
            <div className="span-7 cs-6">
              <pre className="formula latin">
                <code>
                  {"risk  = 1 − (1 − p_scam)\n        × (1 − 0.6 × rules)\n        × (1 − 0.8 × reputation)\n        × (1 − 0.5 × similarity)\n\nscore = round(100 × risk)"}
                </code>
              </pre>
            </div>
          </section>

          <section className="grid read-sec" aria-labelledby="targets-h">
            <div className="span-5">
              <h2 id="targets-h" className="t-h3">
                {h.targetsTitle}
              </h2>
            </div>
            <dl className="span-7 cs-6 targets">
              {h.targets.map((x) => (
                <div key={x.k}>
                  <dt>{x.k}</dt>
                  <dd>{x.v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="grid read-sec" aria-labelledby="data-h">
            <div className="span-5">
              <h2 id="data-h" className="t-h3">
                {h.dataTitle}
              </h2>
            </div>
            <ul className="span-7 cs-6 data-list">
              {h.data.map((x) => (
                <li key={x.name}>
                  <span className="latin data-list__name">{x.name}</span>
                  <span className="muted">{x.line}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="honest" aria-labelledby="honest-h">
            <h2 id="honest-h" className="t-h3">
              {h.honestTitle}
            </h2>
            <p>{h.honest}</p>
            <a className="btn btn--ink" href={href(lang, "check/?demo=otp-scam")}>
              {h.cta}
              <Arrow />
            </a>
          </section>
        </div>
      </main>
      <Closing lang={lang} close={false} />
    </>
  );
}
