"use client";

import { Tabs } from "@base-ui/react/tabs";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { TelegramMark } from "@/components/icons";
import { Words } from "@/components/motion/words";
import { useI18n } from "@/components/providers";
import { VerdictBadge } from "@/components/result/verdict";
import { getDemo } from "@/data/demos";
import { bnDigits, num } from "@/lib/format";
import { href } from "@/lib/i18n";
import { SITE, telegramUrl } from "@/lib/site";

/** Tabbed tour: one job at a time, in a frame that stays still. Click only. One gold indicator slides to
 *  the chosen tab; the screen rises from the lit frame as the section scrolls in. */
export function InputsTour() {
  const { lang, t } = useI18n();
  const s = t.home.inputs;
  const [tab, setTab] = useState(s.tabs[0]!.id);
  const linkFor = (id: string) => (id === "telegram" ? telegramUrl : href(lang, `check/?tab=${id}`));
  return (
    <Tabs.Root value={tab} onValueChange={(v) => setTab(String(v))} className="tour grid">
      <div className="span-5 tour__left">
        <div className="section-head" data-reveal>
          <h2 className="t-h2">
            <Words parts={[s.h2]} />
          </h2>
          <p className="rv-up">{s.p}</p>
        </div>
        <Tabs.List className="tour__tabs" aria-label={s.tabsLabel}>
          {s.tabs.map((tb) => (
            <Tabs.Tab key={tb.id} value={tb.id} className="tour__tab">
              {tb.label}
            </Tabs.Tab>
          ))}
          <Tabs.Indicator className="tour__ind" />
        </Tabs.List>
        {s.tabs.map((tb) => (
          <Tabs.Panel key={tb.id} value={tb.id} className="tour__panel">
            <p>{tb.text}</p>
            <a className="link tour__link" href={linkFor(tb.id)} {...(tb.id === "telegram" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {tb.link}
            </a>
          </Tabs.Panel>
        ))}
      </div>
      <div className="span-6 cs-7 tour__frame-col">
        <div className="tour__frame lit">
          <div className="tour__stage" data-theme="light" data-ui="screen">
            {tab === "number" && numberScreen()}
            {tab === "link" && linkScreen()}
            {tab === "screenshot" && shotScreen()}
            {tab === "telegram" && telegramScreen()}
          </div>
        </div>
      </div>
    </Tabs.Root>
  );

  function numberScreen() {
    const d = getDemo("num-confirmed")!;
    const n = d.number!;
    const max = Math.max(...n.daily, 1);
    return (
      <div className="screen">
        <div className="screen__head">
          <span className="t-label muted">{t.common.kinds.number}</span>
          <span className="t-label muted">{t.common.demoResult}</span>
        </div>
        <p className="screen__big latin">{n.masked}</p>
        <div className="screen__chips">
          <VerdictBadge verdict="scam" t={t} size="sm" label={t.common.numberStatus.confirmed} />
          <span className="chip screen__chip-plain">{t.result.number.confirmedBy}</span>
        </div>
        <dl className="screen__kv">
          <dt>{t.result.number.reports}</dt>
          <dd>{lang === "bn" ? `${num(n.reports, lang)} বার` : `${n.reports} times`}</dd>
          <dt>{t.result.number.top}</dt>
          <dd>{t.report.categories[n.top[0]!]}</dd>
          <dt>{t.result.number.firstSeen}</dt>
          <dd>{n.firstSeen[lang]}</dd>
        </dl>
        <div className="screen__bars" aria-hidden="true">
          {n.daily.map((v, i) => (
            <i key={i} style={{ height: `${Math.max(6, (v / max) * 100)}%` }} />
          ))}
        </div>
        <p className="screen__advice">{d.actions[lang][0]}</p>
      </div>
    );
  }

  function linkScreen() {
    const d = getDemo("link-lookalike")!;
    const l = d.link!;
    return (
      <div className="screen">
        <div className="screen__head">
          <span className="t-label muted">{t.common.kinds.link}</span>
          <span className="t-label muted">{t.common.demoResult}</span>
        </div>
        <VerdictBadge verdict="scam" t={t} size="sm" label={`${t.common.verdict.scam}, ${lang === "bn" ? bnDigits(d.score) : d.score}`} />
        <p className="screen__url latin">
          <span className="is-bad">{l.scheme}</span>://<span className="is-bad">bkash</span>-offer.<span className="is-bad">xyz</span>
          <span className="muted">{l.path}</span>
        </p>
        <ol className="screen__flags">
          {d.flags.map((f, i) => (
            <li key={i}>
              <b className="num">{lang === "bn" ? bnDigits(i + 1) : i + 1}</b>
              <span>
                {f.title[lang]}
                {f.note && <small className="latin">{f.note[lang]}</small>}
              </span>
            </li>
          ))}
        </ol>
        <p className="screen__advice">{t.result.link.never}</p>
      </div>
    );
  }

  function shotScreen() {
    const d = getDemo("ss-nagad-bonus")!;
    return (
      <div className="screen screen--shot">
        <div className="screen__head">
          <span className="t-label muted">{t.common.kinds.screenshot}</span>
          <span className="t-label muted">{t.common.demoResult}</span>
        </div>
        <div className="screen__shotrow">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.image!.src} alt={d.image!.alt[lang]} width={d.image!.width} height={d.image!.height} className="screen__shot" loading="lazy" />
          <div className="screen__ocr">
            <span className="t-label muted">{t.checker.screenshot.ocrLabel}</span>
            <p className="latin">{d.text}</p>
            <VerdictBadge verdict="scam" t={t} size="sm" label={`${t.common.verdict.scam}, ${lang === "bn" ? bnDigits(d.score) : d.score}`} />
          </div>
        </div>
      </div>
    );
  }

  function telegramScreen() {
    const d = getDemo("otp-scam")!;
    return (
      <div className="screen screen--tg">
        <div className="tg">
          <div className="tg__bar">
            <span className="tg__avatar">
              <Logo lang="bn" title="" className="h-[10px] w-auto text-[#f3eee2]" />
            </span>
            <span className="tg__name">
              {s.chatBot}
              <small className="latin">@{SITE.telegramBot}</small>
            </span>
            <TelegramMark className="ml-auto size-6" />
          </div>
          <div className="tg__chat">
            <div className="tg__msg tg__msg--me">
              <small>{s.chatForwarded}</small>
              {d.text!.slice(0, 74)}…
            </div>
            <div className="tg__msg tg__msg--bot">
              <VerdictBadge verdict="scam" t={t} size="sm" label={`${t.common.verdict.scam}, ${lang === "bn" ? bnDigits(d.score) : d.score}`} />
              <ol>
                {d.flags.map((f, i) => (
                  <li key={i}>{f.title[lang]}</li>
                ))}
              </ol>
              <b>{d.actions[lang][0]}</b>
            </div>
            <div className="tg__keys">
              <span>{t.result.report}</span>
              <span>{t.result.wrong}</span>
            </div>
          </div>
        </div>
        <div className="tg__qr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/telegram-qr.png" alt={s.qrLabel} width={420} height={450} loading="lazy" />
          <p className="t-small">{s.qrLabel}</p>
          <p className="t-label muted">{s.botStatus}</p>
        </div>
      </div>
    );
  }
}

