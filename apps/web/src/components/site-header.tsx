"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Arrow, ChevronIcon, CloseIcon, MenuIcon, MoonIcon, SunIcon } from "@/components/icons";
import { MegaScene, type PreviewId } from "@/components/previews/mega-scene";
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

/** The panel under a menu word: its links, and a card whose picture follows the link under the pointer
 *  or the keyboard focus. */
function MegaPanel({ id, which, open, instant }: { id: string; which: MegaKey; open: boolean; instant: boolean }) {
  const { lang, t } = useI18n();
  const m = t.nav.mega[which];
  const to = (h: string) => (h.startsWith("#") ? `/${lang}/${h}` : href(lang, h));
  const topics = m.cols.flatMap((c) => c.links).map((l) => l.preview as PreviewId);
  const first = topics[0]!;
  const [topic, setTopic] = useState<PreviewId>(first);
  const [used, setUsed] = useState(false); // the pictures are drawn from the first opening on
  // every opening starts on the first link; while closing, the picture stays as it was
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setTopic(first);
      setUsed(true);
    }
  }
  // the picture changes once the pointer rests on a link, so crossing other links on the way to the card keeps it
  const rest = useRef<number | undefined>(undefined);
  const cancel = () => window.clearTimeout(rest.current);
  const aim = (next: PreviewId) => {
    cancel();
    rest.current = window.setTimeout(() => setTopic(next), 70);
  };
  useEffect(() => () => window.clearTimeout(rest.current), []);
  const card = t.nav.previews[topic];
  return (
    <div id={id} className={cn("mega", open && "is-open", instant && "is-instant")} aria-hidden={!open} inert={!open}>
      <div className="wrap grid">
        {m.cols.map((col) => (
          <div key={col.title} className="span-3 mega__col">
            <p className="t-label muted">{col.title}</p>
            <ul>
              {col.links.map((l) => (
                <li key={l.label}>
                  <a
                    href={to(l.href)}
                    className={cn("mega__link", topic === l.preview && "is-active")}
                    onMouseMove={() => aim(l.preview as PreviewId)}
                    onMouseLeave={cancel}
                    onFocus={() => {
                      cancel();
                      setTopic(l.preview as PreviewId);
                    }}
                  >
                    <span>{l.label}</span>
                    <small>{l.line}</small>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <a href={to(card.href)} className="mega__card card-link">
          <div className="mega__panel lit" aria-hidden="true">
            {used &&
              topics.map((s) => (
                <div key={s} className={cn("mega__scene", s === topic && "is-on")}>
                  <MegaScene id={s} t={t} lang={lang} />
                </div>
              ))}
          </div>
          <span key={topic} className="mega__text">
            <span className="t-label muted">{card.tag}</span>
            <span className="mega__title">{card.title}</span>
            <small className="muted">{card.line}</small>
          </span>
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
