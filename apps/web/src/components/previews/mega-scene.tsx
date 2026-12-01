// The picture in a header panel: one per menu item, drawn from the same demo data as the pages it opens.

import { Logo } from "@/components/brand/logo";
import { Arrow, CheckIcon, TelegramMark, VerdictIcon } from "@/components/icons";
import { DeskMini, WalletMini, WaveMini } from "@/components/previews/minis";
import { segment } from "@/components/result/flagged-text";
import { VerdictBadge } from "@/components/result/verdict";
import { getDemo, type Demo } from "@/data/demos";
import { bnDigits, num } from "@/lib/format";
import { fill, type Dict, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export type PreviewId = keyof Dict["nav"]["previews"];

type Props = { t: Dict; lang: Lang };

export function MegaScene({ id, t, lang }: Props & { id: PreviewId }) {
  switch (id) {
    case "message":
      return <Message t={t} lang={lang} />;
    case "screenshot":
      return <Screenshot t={t} lang={lang} />;
    case "number":
      return <NumberRecord t={t} lang={lang} />;
    case "link":
      return <FakeLink t={t} lang={lang} />;
    case "website":
      return <Website t={t} lang={lang} />;
    case "telegram":
      return <Telegram t={t} lang={lang} />;
    case "alerts":
      return <WaveMini t={t} lang={lang} />;
    case "transfer":
      return <Transfer t={t} />;
    case "dashboard":
      return <DeskMini t={t} lang={lang} />;
    case "pilot":
      return <Pilot t={t} />;
    case "wallet":
      return <WalletMini t={t} />;
  }
}

/** The verdict in words and icon, with the score beside it. */
function Score({ demo, t, lang }: Props & { demo: Demo }) {
  return (
    <div className="pv__score">
      <VerdictBadge verdict={demo.verdict} t={t} size="sm" />
      <span className="pv__num num">{lang === "bn" ? bnDigits(demo.score) : demo.score}</span>
    </div>
  );
}

/** The same in one badge, where the card has no room for a large number. */
function ScoreBadge({ demo, t, lang }: Props & { demo: Demo }) {
  const score = lang === "bn" ? bnDigits(demo.score) : demo.score;
  return <VerdictBadge verdict={demo.verdict} t={t} size="sm" label={`${t.common.verdict[demo.verdict]}, ${score}`} className="justify-self-start" />;
}

function Message({ t, lang }: Props) {
  const d = getDemo("otp-scam")!;
  const first = d.text!.slice(0, d.text!.indexOf("।") + 1);
  return (
    <div className="pv" data-theme="light">
      <div className="pv__row">
        <span className="pv__avatar">+</span>
        <b className="latin">{d.sender}</b>
        <span className="pv__aside">{d.time![lang]}</span>
      </div>
      <p className="pv__bubble flagged">
        {segment(first, d.flags).map((s, i) => (
          <span key={i} className={s.flag === undefined ? undefined : "mark"}>
            {s.text}
          </span>
        ))}
      </p>
      <Score demo={d} t={t} lang={lang} />
    </div>
  );
}

function Screenshot({ t, lang }: Props) {
  const d = getDemo("ss-nagad-bonus")!;
  return (
    <div className="pv pv--shot" data-theme="light">
      <span className="pv__shot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.image!.src} alt="" width={d.image!.width} height={d.image!.height} />
      </span>
      <div className="pv__col">
        <span className="pv__label">{t.checker.screenshot.ocrLabel}</span>
        <p className="pv__bubble latin">{d.text}</p>
        <ScoreBadge demo={d} t={t} lang={lang} />
      </div>
    </div>
  );
}

function NumberRecord({ t, lang }: Props) {
  const n = getDemo("num-confirmed")!.number!;
  const max = Math.max(...n.daily, 1);
  return (
    <div className="pv" data-theme="light">
      <span className="pv__big latin">{n.masked}</span>
      <VerdictBadge verdict="scam" t={t} size="sm" label={t.common.numberStatus.confirmed} className="justify-self-start" />
      <div className="pv__bars">
        {n.daily.map((v, i) => (
          <i key={i} style={{ height: `${Math.max(8, (v / max) * 100)}%` }} />
        ))}
      </div>
      <span className="pv__meta">
        {t.result.number.reports}: <b>{fill(t.result.number.reportsValue, { n: num(n.reports, lang) })}</b>
      </span>
    </div>
  );
}

function FakeLink({ t, lang }: Props) {
  const d = getDemo("link-lookalike")!;
  const l = d.link!;
  return (
    <div className="pv" data-theme="light">
      <p className="pv__url latin">
        <b>{l.scheme}</b>://<b>bkash</b>-offer.<b>xyz</b>
        <span>{l.path}</span>
      </p>
      <span className="pv__meta">
        {t.result.link.official}: <b className="latin">{l.official}</b>
      </span>
      <ul className="pv__flags">
        {d.flags.slice(1).map((f, i) => (
          <li key={i}>{f.title[lang]}</li>
        ))}
      </ul>
      <Score demo={d} t={t} lang={lang} />
    </div>
  );
}

function Website({ t, lang }: Props) {
  return (
    <div className="pv pv--window" data-theme="light">
      <div className="pv__bar">
        <i />
        <i />
        <i />
        <Logo lang={lang} title="" className="ml-1.5 h-[13px] w-auto" />
      </div>
      <div className="pv__body">
        <span className="pv__field">{t.checker.message.placeholder}</span>
        <span className="pv__btn">
          {t.nav.cta}
          <Arrow />
        </span>
      </div>
    </div>
  );
}

function Telegram({ t, lang }: Props) {
  const d = getDemo("otp-scam")!;
  return (
    <div className="pv pv--window" data-theme="light">
      <div className="tg__bar">
        <span className="tg__avatar">
          <Logo lang="bn" title="" className="h-[10px] w-auto text-[#f3eee2]" />
        </span>
        <span className="tg__name">
          {t.home.inputs.chatBot}
          <small className="latin">@{SITE.telegramBot}</small>
        </span>
        <TelegramMark className="ml-auto size-6" />
      </div>
      <div className="tg__chat pv__chat">
        <span className="tg__msg tg__msg--me">
          <small>{t.home.inputs.chatForwarded}</small>
          {d.text!.slice(0, 40)}…
        </span>
        <span className="tg__msg tg__msg--bot">
          <ScoreBadge demo={d} t={t} lang={lang} />
        </span>
      </div>
    </div>
  );
}

function Transfer({ t }: { t: Dict }) {
  return (
    <div className="pv" data-theme="light">
      <b className="pv__title">{t.wallet.app.sendTitle}</b>
      <dl className="pv__kv">
        <dt>{t.wallet.app.to}</dt>
        <dd className="latin">018••-•••-245</dd>
        <dt>{t.wallet.app.amount}</dt>
        <dd>{t.nav.previewUi.transferAmount}</dd>
      </dl>
      <div className="pv__warn">
        <VerdictIcon verdict="suspicious" className="size-5 flex-none" />
        <span>
          <b>{t.nav.previewUi.transferAnswer}</b>
          <small>{t.home.business.mini.reported}</small>
        </span>
      </div>
    </div>
  );
}

function Pilot({ t }: { t: Dict }) {
  const plan = t.business.plans[0]!;
  return (
    <div className="pv" data-theme="light">
      <div className="pv__row">
        <b className="pv__title">{plan.name}</b>
        <span className="pv__aside">{t.business.price}</span>
      </div>
      <ul className="pv__checks">
        {plan.items.map((item) => (
          <li key={item}>
            <CheckIcon className="size-4 flex-none" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
