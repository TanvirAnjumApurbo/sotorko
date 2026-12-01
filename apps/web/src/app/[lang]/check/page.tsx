import type { Metadata } from "next";
import { Closing } from "@/components/closing";
import { Checker } from "@/components/checker/checker";
import { CheckIcon, ShieldIcon } from "@/components/icons";
import { getDict, href, isLang, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/share";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMetadata(lang, "check/", t.check.metaTitle, t.check.metaDescription);
}

export default async function CheckPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = raw as Lang;
  const t = getDict(lang);
  return (
    <>
      <main id="top" className="page">
        <div className="wrap grid check-layout">
          <div className="span-7">
            <h1 className="t-h2 check-layout__h1">{t.check.h1}</h1>
            <p className="t-lead muted check-layout__lead">{t.check.lead}</p>
            <div className="check-layout__tool">
              <Checker variant="page" />
            </div>
          </div>
          <aside className="span-4 cs-9 check-aside">
            <div className="check-aside__card">
              <h2 className="t-label muted">{t.check.youGet}</h2>
              <ul>
                {t.check.youGetItems.map((it) => (
                  <li key={it}>
                    <CheckIcon className="size-4 flex-none text-safe" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="check-aside__note">
              <ShieldIcon className="size-5 flex-none text-gold-text" />
              <p className="t-small">
                {t.check.privacy}{" "}
                <a className="link" href={href(lang, "privacy/")}>
                  {t.check.privacyLink}
                </a>
              </p>
            </div>
            <p className="t-small muted">{t.common.mayErr}</p>
          </aside>
        </div>
      </main>
      <Closing lang={lang} />
    </>
  );
}
