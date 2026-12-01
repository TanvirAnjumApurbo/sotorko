import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Arrow, CheckIcon, MailIcon } from "@/components/icons";
import { getDict, href, isLang, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/share";
import { SITE } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMetadata(lang, "business/", t.business.metaTitle, t.business.metaDescription);
}

// Example request and response shown in the API section.
const REQUEST = `POST /v1/partner/check/transfer
X-API-Key: sk_live_••••••••3f9a

{
  "receiver": "01XXXXXXXXX",
  "amount": 5000,
  "reference": "refund"
}`;

const RESPONSE = `{
  "risk": "warn",
  "score": 78,
  "reasons": [
    {
      "id": "REP",
      "title_en": "Receiver was reported 12 times for wrong-send scams"
    }
  ],
  "recommended_action": "show_warning"
}`;

export default async function BusinessPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw as Lang;
  const t = getDict(lang);
  const b = t.business;
  const mail = `mailto:${SITE.partnerEmail}?subject=${encodeURIComponent("Sotorko pilot")}`;
  return (
    <>
      <main id="top" className="page biz-page">
        <div className="wrap">
          <section className="grid biz-hero" aria-labelledby="biz-h1">
            <div className="span-7">
              <h1 id="biz-h1" className="t-h1 biz-hero__h1">
                {b.h1}
              </h1>
              <p className="t-lead biz-hero__lead">{b.lead}</p>
              <div className="btn-row biz-hero__actions">
                <a className="btn btn--primary" href={mail}>
                  {b.primary}
                  <Arrow />
                </a>
                <a className="btn btn--secondary" href={href(lang, "wallet/")}>
                  {b.secondary}
                </a>
              </div>
            </div>
            <div className="span-4 cs-9 biz-hero__facts">
              <dl>
                {b.apiFacts.map((f) => (
                  <div key={f.k}>
                    <dt>{f.k}</dt>
                    <dd>{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="biz-sec" aria-labelledby="biz-products">
            <h2 id="biz-products" className="t-h2">
              {b.productsTitle}
            </h2>
            <div className="grid biz-products">
              {b.products.map((p, i) => (
                <article key={p.title} className="span-3 biz-product">
                  <span className="biz-product__n num">{lang === "bn" ? ["১", "২", "৩", "৪"][i] : i + 1}</span>
                  <h3 className="t-card">{p.title}</h3>
                  <p>{p.body}</p>
                  <span className="chip biz-product__status">{p.status}</span>
                </article>
              ))}
            </div>
          </section>

          <section className="biz-sec grid" aria-labelledby="biz-api">
            <div className="span-4">
              <h2 id="biz-api" className="t-h2">
                {b.apiTitle}
              </h2>
              <p className="biz-sec__lead">{b.apiLead}</p>
            </div>
            <div className="span-7 cs-6 code-pair">
              <figure className="code">
                <figcaption className="code__head">
                  <span>{b.request}</span>
                  <span className="latin">HTTP</span>
                </figcaption>
                <pre>
                  <code>{REQUEST}</code>
                </pre>
              </figure>
              <figure className="code">
                <figcaption className="code__head">
                  <span>{b.response}</span>
                  <span className="latin">200 OK</span>
                </figcaption>
                <pre>
                  <code>{RESPONSE}</code>
                </pre>
              </figure>
            </div>
          </section>

          <section className="biz-sec" aria-labelledby="biz-why">
            <h2 id="biz-why" className="t-h2">
              {b.whyTitle}
            </h2>
            <div className="grid biz-why">
              {b.why.map((w) => (
                <div key={w.title} className="span-4 biz-why__item">
                  <h3 className="t-card">{w.title}</h3>
                  <p>{w.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="biz-sec" aria-labelledby="biz-plans" id="plans">
            <div className="grid">
              <div className="span-5">
                <h2 id="biz-plans" className="t-h2">
                  {b.plansTitle}
                </h2>
              </div>
              <p className="span-6 cs-7 biz-sec__lead">{b.plansLead}</p>
            </div>
            <div className="grid biz-plans">
              {b.plans.map((p, i) => (
                <article key={p.name} className={`span-4 plan-card${i === 1 ? " plan-card--mid" : ""}`}>
                  <h3 className="plan-card__name">{p.name}</h3>
                  <p className="muted">{p.for}</p>
                  <p className="plan-card__price">{b.price}</p>
                  <ul>
                    {p.items.map((it) => (
                      <li key={it}>
                        <CheckIcon className="size-4 flex-none" />
                        {it}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="biz-pilot" id="pilot" aria-labelledby="biz-pilot-h">
            <div>
              <h2 id="biz-pilot-h" className="t-h2">
                {b.pilotTitle}
              </h2>
              <p className="biz-sec__lead">{b.pilotLead}</p>
            </div>
            <a className="btn btn--primary" href={mail}>
              <MailIcon className="size-5" />
              {b.contact}
            </a>
          </section>
        </div>
      </main>
      <Closing lang={lang} />
    </>
  );
}
