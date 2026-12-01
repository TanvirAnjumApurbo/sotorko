import { Logo } from "@/components/brand/logo";
import { Arrow } from "@/components/icons";
import { Words, wordCount } from "@/components/motion/words";
import { getDict, href, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

/** The closing call, centred: the last section of a page's main content. Its words rise once and the gold
 *  stop lands after the last of them (in Bangla the danda draws up), as in the logo film. */
export function CloseCta({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const stop = lang === "bn" ? "।" : ".";
  const parts = [t.home.close.h2];
  return (
    <section className="cta fit" aria-labelledby="cta-h">
      <div className="wrap">
        <div className="close-type" data-reveal style={{ ["--n" as string]: wordCount(parts) }}>
          <h2 id="cta-h" className="t-h2 close-type__h">
            <Words parts={parts} />
            <span className="close-type__stop" aria-hidden="true">
              {stop}
            </span>
          </h2>
          <p className="close-type__line rv-up">{t.home.close.line}</p>
          <a className="btn btn--primary btn--xl rv-up" href={href(lang, "check/")} style={{ ["--k" as string]: 1 }}>
            {t.nav.cta}
            <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}

/** The dark footer: the large wordmark on the left half, the links on the right, one line of small print. */
export function Closing({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <footer className="closing ground-dark" id="contact">
      <div className="wrap">
        <div className="foot">
          <div className="foot__grid">
            <div className="foot__brand">
              <a href={href(lang)} aria-label={t.nav.home} className="foot__logo">
                <Logo lang={lang} title="" className="foot__logo-mark" />
              </a>
              <p className="foot__tagline">{t.footer.tagline}</p>
            </div>
            <div className="foot__links">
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
                </ul>
              </div>
            </div>
          </div>

          <div className="foot__legal">
            <p>{t.footer.legal}</p>
            <p>{t.footer.demo}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
