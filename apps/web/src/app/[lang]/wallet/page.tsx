import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { DemoWallet } from "@/components/wallet/demo-wallet";
import { bnDigits } from "@/lib/format";
import { getDict, href, isLang, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/share";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMetadata(lang, "wallet/", t.wallet.metaTitle, t.wallet.metaDescription);
}

export default async function WalletPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw as Lang;
  const t = getDict(lang);
  return (
    <>
      <main id="top" className="page wallet-page">
        <div className="wrap grid wallet-layout">
          <div className="span-5 wallet-copy">
            <h1 className="t-h2">{t.wallet.h1}</h1>
            <p className="t-lead">{t.wallet.lead}</p>
            <ol className="wallet-steps">
              {t.wallet.steps.map((s, i) => (
                <li key={s}>
                  <span className="wallet-steps__n num">{lang === "bn" ? bnDigits(i + 1) : i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="t-small muted">{t.wallet.fictional}</p>
            <a className="link t-small" href={href(lang, "business/")}>
              {t.home.business.link}
            </a>
          </div>
          <div className="span-6 cs-7 wallet-stage">
            <div className="phone">
              <div className="phone__screen">
                <DemoWallet />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Closing lang={lang} />
    </>
  );
}
