import type { Metadata } from "next";
import { Fragment } from "react";
import { CloseCta, Closing } from "@/components/closing";
import { Checker } from "@/components/checker/checker";
import { HeroCollage } from "@/components/home/hero-collage";
import { InputsTour } from "@/components/home/inputs-tour";
import { Moment } from "@/components/home/moment";
import { Arrow, CheckIcon, VerdictIcon } from "@/components/icons";
import { Words, wordCount } from "@/components/motion/words";
import { DeskMini, WalletMini, WaveMini } from "@/components/previews/minis";
import { getDemo } from "@/data/demos";
import { cn } from "@/lib/cn";
import { getDict, href, isLang, type Lang } from "@/lib/i18n";
import { bnDigits } from "@/lib/format";
import { pageMetadata } from "@/lib/share";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return {
    ...pageMetadata(lang, "", t.meta.title, t.meta.description),
    other: { "page-type": "software", "site-kind": "software" },
  };
}

/* Home page. The hero and the checker keep to one screen on a wide layout (at most 920px, so nothing in
   them stretches on a tall screen); every other section is only as tall as its content, and each card is
   as tall as what it holds. #business is the one contrasting band. Animation modules: marquee-row
   (the phrases scammers write, last row of #scams) and liquid-type (the problem figure, #problem). The
   motion layer (globals.css): headings in <Words> rise out of their masks and [data-reveal] blocks come in
   each time they come on screen, either way (components/motion/reveals.tsx), and the product windows
   settle with the scroll. */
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
                  {h.hero.h1.map((part, i) => (
                    <Fragment key={part.text}>
                      <span className={cn("hero__h1-part", part.mark && "hero__h1-mark")}>
                        <Words parts={[part.text]} start={wordCount(h.hero.h1.slice(0, i).map((p) => p.text))} />
                      </span>{" "}
                    </Fragment>
                  ))}
                </h1>
                <p className="hero__lead" data-enter-up style={{ ["--i" as string]: 0 }}>
                  {h.hero.lead}
                </p>
                <div className="btn-row" data-enter-up style={{ ["--i" as string]: 1 }}>
                  <a className="btn btn--primary" href={href(lang, "check/")}>
                    {t.nav.cta}
                    <Arrow />
                  </a>
                  <a className="btn btn--secondary" href="#try">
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
            <div className="grid head-row" data-reveal>
              <h2 id="try-h" className="t-h2 span-5">
                <Words parts={[h.try.h2]} />
              </h2>
              <div className="span-6 cs-7 head-row__side rv-up">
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
        <section id="problem" className="statement fit" aria-labelledby="problem-h">
          <div className="wrap grid">
            <h2 id="problem-h" className="statement__h" data-reveal>
              <Moment id="liquid-type" as="span" className="mo-lt__type statement__big" opts={{ strength: 1 }}>
                <Words parts={[h.problem.big]} />
              </Moment>
            </h2>
            <p className="statement__line rv-up" data-reveal>
              {h.problem.line}
              <a href={href(lang, "about/#src-1")} className="fn" aria-label={`${t.footer.sources} 1`}>
                {n(1)}
              </a>
            </p>
            <div className="statement__side rv-up" data-reveal style={{ ["--k" as string]: 1 }}>
              <p className="statement__facts">
                {h.problem.facts.map((f, i) => (
                  <span key={i}>
                    {f.text}
                    <a href={href(lang, `about/#src-${f.src}`)} className="fn" aria-label={`${t.footer.sources} ${f.src}`}>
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
        <section id="scams" className="fit" aria-labelledby="scams-h">
          <div className="wrap">
            <div className="group">
              <h2 id="scams-h" className="t-h2 scams__h" data-reveal>
                <Words parts={[h.scams.h2, { text: h.scams.h2muted, className: "muted" }]} />
              </h2>
              <div className="grid scams__row">
                {h.scams.cards.slice(0, 2).map((c, i) => (
                  <ScamCard key={c.title} c={c} lang={lang} k={i} />
                ))}
              </div>
            </div>
            <div className="group">
              <div className="grid scams__row">
                {h.scams.cards.slice(2).map((c, i) => (
                  <ScamCard key={c.title} c={c} lang={lang} k={i} />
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
        <section id="inputs" className="fit" aria-labelledby="inputs-h">
          <div className="wrap">
            <InputsTour />
          </div>
        </section>

        {/* 6 · for banks and wallets: the page's one contrasting band */}
        <section id="business" className="ground-inverse fit" aria-labelledby="biz-h">
          <div className="wrap">
            <div className="grid head-row" data-reveal>
              <h2 id="biz-h" className="t-h2 span-5">
                <Words parts={[h.business.h2]} />
              </h2>
              <div className="span-6 cs-7 head-row__side rv-up">
                <p>{h.business.p}</p>
                <a className="link" href={href(lang, "business/")}>
                  {h.business.link}
                </a>
              </div>
            </div>
            <div className="grid biz__cards">
              {h.business.cards.map((c, i) => (
                <a key={c.title} href={href(lang, c.href)} className="biz-card card card-link span-4" style={{ ["--k" as string]: i }}>
                  <div className="biz-card__panel" aria-hidden="true" data-reveal="0.8">
                    {i === 0 && <WalletMini t={t} />}
                    {i === 1 && <WaveMini t={t} lang={lang} />}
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

        {/* 7 · questions (the calm section): every answer open */}
        <section id="faq" className="fit" aria-labelledby="faq-h">
          <div className="wrap grid faq">
            <div className="span-5 faq__left">
              <h2 id="faq-h" className="t-h2" data-reveal>
                <Words parts={[h.faq.h2]} />
              </h2>
              <p className="rv-up" data-reveal>
                {h.faq.p}
              </p>
              <a className="link rv-up" href={href(lang, "privacy/")} data-reveal style={{ ["--k" as string]: 1 }}>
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

        {/* 8 · the closing call */}
        <CloseCta lang={lang} />
      </main>
      <Closing lang={lang} />
    </>
  );
}

/* A card whose message rises from its lit panel once the message is on screen, then its scam words are
   marked and the verdict lands; the second card of a row follows the first (--k). */
function ScamCard({ c, lang, k }: { c: { title: string; body: string; sms: string; mark: string; latin: boolean; from: string }; lang: Lang; k: number }) {
  const t = getDict(lang);
  const at = c.sms.indexOf(c.mark);
  return (
    <article className="scam-card span-6 t-span-6" style={{ ["--k" as string]: k }}>
      <div className="scam-card__text">
        <h3 className="t-card">{c.title}</h3>
        <p>{c.body}</p>
      </div>
      <div className="scam-card__panel lit" aria-hidden="true">
        <div className="scam-card__sms" data-theme="light" data-reveal="0.4">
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
    <div className="keep lit" role="img" aria-label={k.alt} data-reveal="0.7">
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
