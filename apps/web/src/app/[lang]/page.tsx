import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Checker } from "@/components/checker/checker";
import { HeroCollage } from "@/components/home/hero-collage";
import { InputsTour } from "@/components/home/inputs-tour";
import { Moment } from "@/components/home/moment";
import { PipelineDiagram } from "@/components/home/pipeline-diagram";
import { Arrow, CheckIcon, VerdictIcon } from "@/components/icons";
import { getDemo } from "@/data/demos";
import { WAVES } from "@/data/waves";
import { getDict, href, isLang, type Lang } from "@/lib/i18n";
import { bnDigits } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return {
    title: { absolute: t.meta.title },
    description: t.meta.description,
    other: { "page-type": "software", "site-kind": "software" },
  };
}

/* Home page. One section per screen; #business is the one contrasting band. Animation modules: marquee-row
   (the phrases scammers write, last row of #scams) and liquid-type (the problem figure, #problem). */
export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw as Lang;
  const t = getDict(lang);
  const h = t.home;
  const hero = getDemo("otp-scam")!;
  const n = (v: number) => (lang === "bn" ? bnDigits(v) : String(v));

  return (
    <>
      <main id="top">
        {/* 1 · hero (collage) */}
        <section className="hero hero--collage topglow" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text grid hero__grid">
              <div className="hero__text span-5">
                <h1 id="hero-h" className="hero__h1">
                  <span className="h1-mask">
                    <span>{h.hero.h1}</span>
                  </span>
                </h1>
                <p className="hero__lead" data-enter-up style={{ ["--i" as string]: 0 }}>
                  {h.hero.lead}
                </p>
                <div className="btn-row" data-enter-up style={{ ["--i" as string]: 1 }}>
                  <a className="btn btn--primary" href={href(lang, "check/")}>
                    {t.nav.cta}
                    <Arrow />
                  </a>
                  <a className="btn btn--secondary" href="#technology">
                    {h.hero.secondary}
                  </a>
                </div>
                <p className="hero__proof" data-enter-up style={{ ["--i" as string]: 2 }}>
                  {h.hero.proof}
                </p>
              </div>
              <div className="hero__art span-6 cs-7">
                <HeroCollage demo={hero} />
              </div>
            </div>
          </div>
        </section>

        {/* 2 · the product big: the checker itself */}
        <section id="try" aria-labelledby="try-h">
          <div className="wrap">
            <div className="grid head-row">
              <h2 id="try-h" className="t-h2 span-5">
                {h.try.h2}
              </h2>
              <div className="span-6 cs-7 head-row__side">
                <p>{h.try.p}</p>
                <a className="link" href={href(lang, "check/")}>
                  {h.try.link}
                </a>
              </div>
            </div>
            <div className="fill try__frame frame">
              <Checker variant="frame" />
            </div>
          </div>
        </section>

        {/* 3 · the problem, one figure set huge (liquid-type moment) */}
        <section id="problem" className="statement" aria-labelledby="problem-h">
          <div className="wrap grid">
            <h2 id="problem-h" className="statement__h">
              <Moment id="liquid-type" as="span" className="mo-lt__type statement__big" opts={{ strength: 1 }}>
                {h.problem.big}
              </Moment>
            </h2>
            <p className="statement__line">
              {h.problem.line}
              <a href="#src-1" className="fn" aria-label={`${t.footer.sources} 1`}>
                {n(1)}
              </a>
            </p>
            <div className="statement__side">
              <p className="statement__facts">
                {h.problem.facts.map((f, i) => (
                  <span key={i}>
                    {f.text}
                    <a href={`#src-${f.src}`} className="fn" aria-label={`${t.footer.sources} ${f.src}`}>
                      {n(f.src)}
                    </a>{" "}
                  </span>
                ))}
              </p>
              <p className="statement__close">{h.problem.close}</p>
            </div>
          </div>
        </section>

        {/* 4 · what it catches: four cards, then the phrases scammers write (marquee-row moment) */}
        <section id="scams" className="g2" aria-labelledby="scams-h">
          <div className="wrap">
            <div className="group">
              <h2 id="scams-h" className="t-h2 scams__h">
                {h.scams.h2} <span className="muted">{h.scams.h2muted}</span>
              </h2>
              <div className="grid scams__row">
                {h.scams.cards.slice(0, 2).map((c) => (
                  <ScamCard key={c.title} c={c} lang={lang} />
                ))}
              </div>
            </div>
            <div className="group">
              <div className="grid scams__row">
                {h.scams.cards.slice(2).map((c) => (
                  <ScamCard key={c.title} c={c} lang={lang} />
                ))}
              </div>
              <Moment id="marquee-row" opts={{ speed: 34, gap: 40 }} className="scams__marquee" label={h.scams.marqueeLabel}>
                <ul className="mo-mq__track">
                  {h.scams.marquee.map((m) => (
                    <li key={m}>“{m}”</li>
                  ))}
                </ul>
              </Moment>
            </div>
          </div>
        </section>

        {/* 5 · numbers, links, screenshots, Telegram (tabs) */}
        <section id="inputs" aria-labelledby="inputs-h">
          <div className="wrap">
            <InputsTour />
          </div>
        </section>

        {/* 6 · how it decides (diagram card with pulses) */}
        <section id="technology" aria-labelledby="tech-h">
          <div className="wrap">
            <div className="grid head-row">
              <h2 id="tech-h" className="t-h2 span-5">
                {h.tech.h2}
              </h2>
              <div className="span-6 cs-7 head-row__side">
                <p>{h.tech.p}</p>
                <a className="link" href={href(lang, "how-it-works/")}>
                  {h.tech.link}
                </a>
              </div>
            </div>
            <div className="fill tech__frame">
              <PipelineDiagram />
            </div>
          </div>
        </section>

        {/* 7 · for banks and wallets: the page's one contrasting band */}
        <section id="business" className="ground-inverse" aria-labelledby="biz-h">
          <div className="wrap">
            <div className="grid head-row">
              <h2 id="biz-h" className="t-h2 span-5">
                {h.business.h2}
              </h2>
              <div className="span-6 cs-7 head-row__side">
                <p>{h.business.p}</p>
                <a className="link" href={href(lang, "business/")}>
                  {h.business.link}
                </a>
              </div>
            </div>
            <div className="grid biz__cards fill">
              {h.business.cards.map((c, i) => (
                <a key={c.title} href={href(lang, c.href)} className="biz-card card card-link span-4">
                  <div className="biz-card__panel" aria-hidden="true">
                    {i === 0 && <WalletMini t={t} />}
                    {i === 1 && <WaveMini lang={lang} />}
                    {i === 2 && <DeskMini t={t} lang={lang} />}
                  </div>
                  <div className="biz-card__text">
                    <h3 className="t-card">{c.title}</h3>
                    <p>{c.body}</p>
                    <span className="biz-card__more">
                      {c.link}
                      <Arrow />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 8 · questions (the calm section): every answer open */}
        <section id="faq" aria-labelledby="faq-h">
          <div className="wrap grid faq">
            <div className="span-5 faq__left">
              <h2 id="faq-h" className="t-h2">
                {h.faq.h2}
              </h2>
              <p>{h.faq.p}</p>
              <a className="link" href={href(lang, "privacy/")}>
                {h.faq.link}
              </a>
              <KeepCard t={t} />
            </div>
            <div className="span-6 cs-7 faq__list">
              {h.faq.items.map((it) => (
                <div key={it.q} className="faq__item">
                  <h3>{it.q}</h3>
                  <p>{it.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Closing lang={lang} />
    </>
  );
}

function ScamCard({ c, lang }: { c: { title: string; body: string; sms: string; mark: string; latin: boolean; from: string }; lang: Lang }) {
  const t = getDict(lang);
  const at = c.sms.indexOf(c.mark);
  return (
    <article className="scam-card span-6 t-span-6">
      <div className="scam-card__text">
        <h3 className="t-card">{c.title}</h3>
        <p>{c.body}</p>
      </div>
      <div className="scam-card__panel lit" aria-hidden="true">
        <div className="scam-card__sms" data-theme="light">
          <span className="scam-card__from">
            <span className="scam-card__avatar">+</span>
            <span className="latin">{c.from}</span>
          </span>
          <p className={`flagged${c.latin ? " latin" : ""}`}>
            {c.sms.slice(0, at)}
            <span className="mark">{c.mark}</span>
            {c.sms.slice(at + c.mark.length)}
          </p>
          <span className="scam-card__verdict">
            <VerdictIcon verdict="scam" className="size-4" />
            {t.common.verdict.scam}
          </span>
        </div>
      </div>
    </article>
  );
}

/* what a checked message looks like once it is stored: the privacy answers, drawn */
function KeepCard({ t }: { t: ReturnType<typeof getDict> }) {
  const k = t.home.faq.keep;
  return (
    <div className="keep lit" role="img" aria-label={k.alt}>
      <div className="keep__card" data-theme="light" data-ui="record">
        <div className="keep__top">
          <span>{k.label}</span>
          <span className="keep__tag">{k.tag}</span>
        </div>
        <p className="keep__text">
          {k.text.map((part, i) =>
            i % 2 ? (
              <span key={i} className="keep__mask latin">
                {part}
              </span>
            ) : (
              <span key={i}>{part}</span>
            ),
          )}
        </p>
        <ul className="keep__chips">
          {k.chips.map((c) => (
            <li key={c}>
              <CheckIcon className="size-3.5" />
              {c}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function WalletMini({ t }: { t: ReturnType<typeof getDict> }) {
  return (
    <div className="mini-phone" data-theme="light" data-ui="wallet">
      <span className="mini-phone__brand">DemoWallet</span>
      <span className="mini-phone__warn">
        <VerdictIcon verdict="suspicious" className="size-5" />
        {t.wallet.app.warnTitle}
      </span>
      <span className="mini-phone__line">{t.home.business.mini.reported}</span>
      <span className="mini-phone__btn">{t.wallet.app.cancel}</span>
      <span className="mini-phone__btn mini-phone__btn--ghost">{t.wallet.app.hold}</span>
    </div>
  );
}

function WaveMini({ lang }: { lang: Lang }) {
  const w = WAVES[0]!;
  const max = Math.max(...w.daily);
  const pts = w.daily.map((v, i) => `${(i / (w.daily.length - 1)) * 100},${100 - (v / max) * 86}`).join(" ");
  return (
    <div className="mini-wave" data-theme="light" data-ui="wave">
      <span className="mini-wave__title">{w.title[lang]}</span>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="mini-wave__chart">
        <polygon points={`0,100 ${pts} 100,100`} className="mini-wave__area" />
        <polyline points={pts} className="mini-wave__line" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="mini-wave__meta">{getDict(lang).home.business.mini.growth}</span>
    </div>
  );
}

function DeskMini({ t, lang }: { t: ReturnType<typeof getDict>; lang: Lang }) {
  const rows = [
    ["018••-•••-245", lang === "bn" ? "১২" : "12", t.dashboard.statuses.confirmed],
    ["017••-•••-678", lang === "bn" ? "৪" : "4", t.dashboard.statuses.suspected],
    ["019••-•••-031", lang === "bn" ? "২" : "2", t.dashboard.statuses.pending],
  ];
  return (
    <div className="mini-desk" data-theme="light" data-ui="desk">
      <span className="mini-desk__title">{t.dashboard.top}</span>
      {rows.map((r) => (
        <span key={r[0]} className="mini-desk__row">
          <span className="latin">{r[0]}</span>
          <span className="num">{r[1]}</span>
          <span>{r[2]}</span>
        </span>
      ))}
    </div>
  );
}
