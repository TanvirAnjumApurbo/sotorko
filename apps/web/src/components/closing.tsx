import { Logo } from "@/components/brand/logo";
import { Arrow } from "@/components/icons";
import { getDict, href, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

/** The closing section: row 1 the closing line with the main action as a full-width button, row 2 the
 *  dark footer. */
export function Closing({ lang, close = true }: { lang: Lang; close?: boolean }) {
  const t = getDict(lang);
  const stop = lang === "bn" ? "।" : ".";
  return (
    <footer className={close ? "closing ground-dark" : "closing closing--short ground-dark"} id="contact">
      <div className="wrap">
        {close ? (
          <div className="close-type">
            <h2 className="t-h2 close-type__h">
              {t.home.close.h2}
              <span className="close-type__stop" aria-hidden="true">
                {stop}
              </span>
            </h2>
            <p className="close-type__line">{t.home.close.line}</p>
            <a className="btn btn--primary btn--xl" href={href(lang, "check/")}>
              {t.nav.cta}
              <Arrow />
            </a>
          </div>
        ) : (
          <span />
        )}

        <div className="foot">
          <div className="foot__grid">
            <div className="foot__brand">
              <a href={href(lang)} aria-label={t.nav.home} className="foot__logo">
                <Logo lang={lang} title="" className="h-[40px] w-auto max-sm:h-[30px]" />
              </a>
              <p className="t-small muted">{t.footer.tagline}</p>
            </div>
            {t.footer.cols.map((col) => (
              <div key={col.title} className="foot__col">
                <h3 className="t-label">{col.title}</h3>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a className="foot__link" href={href(lang, l.href)}>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="foot__col">
              <h3 className="t-label">{t.footer.help}</h3>
              <ul>
                <li>
                  <a className="foot__link" href={`tel:${SITE.helplines.bangladeshBank}`}>
                    {t.common.helpline.bb} <span className="num">{lang === "bn" ? "১৬২৩৬" : SITE.helplines.bangladeshBank}</span>
                  </a>
                </li>
                <li>
                  <a className="foot__link" href={`tel:${SITE.helplines.emergency}`}>
                    {t.common.helpline.emergency} <span className="num">{lang === "bn" ? "৯৯৯" : SITE.helplines.emergency}</span>
                  </a>
                </li>
                <li className="muted t-small foot__provider">{t.common.helpline.provider}</li>
              </ul>
            </div>
          </div>

          <div className="foot__legal">
            <p>{t.footer.legal}</p>
            <p>{t.footer.demo}</p>
            <details className="foot__sources">
              <summary>{t.footer.sources}</summary>
              <ol>
                {t.sources.map((s) => (
                  <li key={s.id} id={`src-${s.id}`}>
                    <a className="foot__link" href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
            <p>{t.footer.ai}</p>
            <p>{t.footer.trademarks}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
