// Small product pictures on white cards: the home page's cards for banks and wallets, and the header panels.

import { VerdictIcon } from "@/components/icons";
import { WAVES } from "@/data/waves";
import type { Dict, Lang } from "@/lib/i18n";

export function WalletMini({ t }: { t: Dict }) {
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

export function WaveMini({ t, lang }: { t: Dict; lang: Lang }) {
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
      <span className="mini-wave__meta">{t.home.business.mini.growth}</span>
    </div>
  );
}

export function DeskMini({ t, lang }: { t: Dict; lang: Lang }) {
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
