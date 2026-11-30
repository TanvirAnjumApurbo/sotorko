"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Arrow, ChevronIcon, CloseIcon, MenuIcon, MoonIcon, SunIcon, VerdictIcon } from "@/components/icons";
import { useI18n } from "@/components/providers";
import { cn } from "@/lib/cn";
import { href, otherLang } from "@/lib/i18n";
import { useMounted } from "@/lib/use-client";

type MegaKey = "check" | "business";

export function SiteHeader() {
  const { lang, t } = useI18n();
  const pathname = usePathname() ?? `/${lang}/`;
  const isHome = pathname === `/${lang}` || pathname === `/${lang}/`;
  const [open, setOpen] = useState<MegaKey | null>(null);
  const [swap, setSwap] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [expanded, setExpanded] = useState<MegaKey | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const chevrons = useRef<Record<MegaKey, HTMLButtonElement | null>>({ check: null, business: null });

  const items: { key: string; label: string; to: string; mega?: MegaKey; current: boolean }[] = [
    { key: "check", label: t.nav.check, to: isHome ? "#try" : href(lang, "check/"), mega: "check", current: pathname.includes("/check") || pathname.includes("/result") },
    { key: "business", label: t.nav.business, to: isHome ? "#business" : href(lang, "business/"), mega: "business", current: /\/(business|wallet|dashboard)/.test(pathname) },
    { key: "alerts", label: t.nav.alerts, to: href(lang, "alerts/"), current: pathname.includes("/alerts") },
    { key: "technology", label: t.nav.technology, to: isHome ? "#technology" : href(lang, "how-it-works/"), current: pathname.includes("/how-it-works") },
    { key: "faq", label: t.nav.faq, to: isHome ? "#faq" : `/${lang}/#faq`, current: false },
  ];

  const langHref = pathname.replace(/^\/(bn|en)(?=\/|$)/, `/${otherLang(lang)}`) || `/${otherLang(lang)}/`;

  // hover intent: a panel opens after 150ms on the word and swaps at once when one is already open
  const enter = useCallback((key: MegaKey) => {
    window.clearTimeout(timer.current);
    if (open) {
      setSwap(open !== key);
      setOpen(key);
    } else {
      timer.current = window.setTimeout(() => {
        setSwap(false);
        setOpen(key);
      }, 150);
    }
  }, [open]);
  const leave = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(null), 120);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Escape closes the panel (focus back on its chevron) or the sheet
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (open) {
        chevrons.current[open]?.focus();
        setOpen(null);
      }
      if (sheet) setSheet(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, sheet]);

  // close everything on navigation: state reset while rendering, the React way to follow a changed input
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(null);
    setSheet(false);
  }
  // lock the page under the phone sheet
  useEffect(() => {
    document.documentElement.style.overflow = sheet ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [sheet]);

  return (
    <header className="nav" onMouseLeave={leave}>
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          {t.nav.skip}
        </a>
        <Link href={href(lang)} className="nav__logo" aria-label={t.nav.home}>
          <Logo lang={lang} title="" className="h-[26px] w-auto max-sm:h-[22px]" />
        </Link>

        <nav aria-label={t.nav.primary} className="nav__links max-lg:hidden">
          <ul>
            {items.map((it) => (
              <li key={it.key} onMouseEnter={() => (it.mega ? enter(it.mega) : leave())}>
                <a href={it.to} className="nav__link" aria-current={it.current ? "page" : undefined}>
                  {it.label}
                </a>
                {it.mega && (
                  <>
                    <button
                      ref={(el) => {
                        chevrons.current[it.mega!] = el;
                      }}
                      type="button"
                      className="nav__chev"
                      aria-expanded={open === it.mega}
                      aria-controls={`mega-${it.mega}`}
                      aria-label={it.label}
                      onClick={() => {
                        setSwap(open !== null && open !== it.mega);
                        setOpen((o) => (o === it.mega ? null : it.mega!));
                      }}
                    >
                      <ChevronIcon />
                    </button>
                    <MegaPanel id={`mega-${it.mega}`} which={it.mega} open={open === it.mega} instant={swap} />
                  </>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__actions">
          <a href={langHref} className="nav__icon nav__lang" lang={otherLang(lang)} aria-label={t.nav.langAria} hrefLang={otherLang(lang)}>
            {t.nav.langShort}
          </a>
          <ThemeToggle className="max-sm:hidden" />
          <a href={href(lang, "check/")} className="btn btn--primary nav__cta max-sm:hidden">
            {t.nav.cta}
            <Arrow />
          </a>
          <button
            type="button"
            className="nav__icon nav__toggle lg:hidden"
            aria-expanded={sheet}
            aria-controls="nav-sheet"
            aria-label={sheet ? t.nav.menuClose : t.nav.menuOpen}
            onClick={() => setSheet((s) => !s)}
          >
            {sheet ? <CloseIcon className="size-[22px]" /> : <MenuIcon className="size-[22px]" />}
          </button>
        </div>
      </div>

      <div id="nav-sheet" className={cn("nav__sheet lg:hidden", sheet && "is-open")} hidden={!sheet}>
        <div className="wrap">
          <ul className="sheet__rows">
            {items.map((it) => (
              <li key={it.key}>
                <div className="sheet__row">
                  <a href={it.to} onClick={() => setSheet(false)} aria-current={it.current ? "page" : undefined}>
                    {it.label}
                  </a>
                  {it.mega && (
                    <button
                      type="button"
                      className="nav__icon"
                      aria-expanded={expanded === it.mega}
                      aria-label={it.label}
                      onClick={() => setExpanded((e) => (e === it.mega ? null : it.mega!))}
                    >
                      <ChevronIcon className={cn("size-3 transition-transform duration-200", expanded === it.mega && "rotate-180")} />
                    </button>
                  )}
                </div>
                {it.mega && expanded === it.mega && (
                  <ul className="sheet__sub">
                    {t.nav.mega[it.mega].cols.flatMap((c) => c.links).map((l) => (
                      <li key={l.label}>
                        <a href={l.href.startsWith("#") ? `/${lang}/${l.href}` : href(lang, l.href)} onClick={() => setSheet(false)}>
                          <span>{l.label}</span>
                          <small>{l.line}</small>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <div className="sheet__prefs">
            <span className="t-label muted">{t.nav.themeLabel}</span>
            <ThemeToggle withLabel />
          </div>
          <a href={href(lang, "check/")} className="btn btn--primary btn--wide" onClick={() => setSheet(false)}>
            {t.nav.cta}
            <Arrow />
          </a>
        </div>
      </div>
    </header>
  );
}

function MegaPanel({ id, which, open, instant }: { id: string; which: MegaKey; open: boolean; instant: boolean }) {
  const { lang, t } = useI18n();
  const m = t.nav.mega[which];
  const to = (h: string) => (h.startsWith("#") ? `/${lang}/${h}` : href(lang, h));
  return (
    <div id={id} className={cn("mega", open && "is-open", instant && "is-instant")} aria-hidden={!open} inert={!open}>
      <div className="wrap grid">
        {m.cols.map((col) => (
          <div key={col.title} className="span-3 mega__col">
            <p className="t-label muted">{col.title}</p>
            <ul>
              {col.links.map((l) => (
                <li key={l.label}>
                  <a href={to(l.href)} className="mega__link">
                    <span>{l.label}</span>
                    <small>{l.line}</small>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <a href={to(m.card.href)} className="span-3 mega__card card-link" style={{ gridColumnStart: 10 }}>
          <div className="mega__panel lit" aria-hidden="true">
            {which === "check" ? (
              <div className="mega__mini">
                <span className="mega__chip">
                  <VerdictIcon verdict="scam" className="size-3.5" />
                  {t.common.verdict.scam}
                </span>
                <span className="mega__score num">{lang === "bn" ? "৯২" : "92"}</span>
              </div>
            ) : (
              <div className="mega__mini mega__mini--wallet">
                <span className="mega__warn">{t.wallet.app.warnTitle}</span>
                <span className="mega__bar" />
              </div>
            )}
          </div>
          <span className="t-label muted">{m.card.tag}</span>
          <span className="mega__title">{m.card.title}</span>
          <small className="muted">{m.card.line}</small>
        </a>
      </div>
    </div>
  );
}

export function ThemeToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const { t } = useI18n();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const dark = mounted && resolvedTheme === "dark";
  const label = mounted ? (dark ? t.nav.themeToLight : t.nav.themeToDark) : t.nav.themeLabel;
  return (
    <button
      type="button"
      className={cn("nav__icon theme-toggle", withLabel && "theme-toggle--wide", className)}
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={label}
      title={withLabel ? undefined : label}
    >
      <MoonIcon className="theme-toggle__moon size-[19px]" />
      <SunIcon className="theme-toggle__sun size-[19px]" />
      {withLabel && <span>{label}</span>}
    </button>
  );
}
