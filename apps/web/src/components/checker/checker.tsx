"use client";

import { Tabs } from "@base-ui/react/tabs";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef } from "react";
import { Arrow, CheckIcon, ImageIcon, LinkIcon, MessageIcon, PasteIcon, PhoneIcon } from "@/components/icons";
import { useI18n } from "@/components/providers";
import { ScoreNumber, ScoreTrack } from "@/components/result/score";
import { VerdictBadge } from "@/components/result/verdict";
import { demosOf, type Demo, type Kind } from "@/data/demos";
import { cn } from "@/lib/cn";
import { bnDigits, num } from "@/lib/format";
import { href } from "@/lib/i18n";
import { demoById, useChecker } from "./use-checker";

const KINDS: Kind[] = ["message", "screenshot", "number", "link"];
const KIND_ICON = { message: MessageIcon, screenshot: ImageIcon, number: PhoneIcon, link: LinkIcon } as const;

type Variant = "frame" | "page";

export function Checker({ variant }: { variant: Variant }) {
  const { lang, t } = useI18n();
  const router = useRouter();
  const c = useChecker("message");
  const live = useRef<HTMLDivElement>(null);
  const firstRun = useRef(true);

  // /check?tab=number or ?demo=otp-scam (read once; a static page has no server to parse it)
  useEffect(() => {
    if (variant !== "page" || !firstRun.current) return;
    firstRun.current = false;
    const q = new URLSearchParams(window.location.search);
    const d = demoById(q.get("demo"));
    const tab = q.get("tab") as Kind | null;
    if (d) c.pick(d);
    else if (tab && KINDS.includes(tab)) c.switchKind(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  // the full page hands the finished check to the result page
  useEffect(() => {
    if (variant === "page" && c.phase === "done" && c.demo) {
      router.push(href(lang, `result/${c.demo.id}/`));
    }
  }, [variant, c.phase, c.demo, router, lang]);

  const demos = demosOf(c.kind);

  return (
    <Tabs.Root value={c.kind} onValueChange={(v) => c.switchKind(v as Kind)} className={cn("checker", `checker--${variant}`)}>
      {variant === "frame" ? (
        <div className="app" data-ui="app" data-ui-pause-host>
          <div className="app__bar">
            <span className="app__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="app__title">{t.home.try.app}</span>
            <KindTabs />
          </div>
          <div className="app__panes">
            <div className="app__pane app__pane--list">
              <p className="app__list-head t-label">{t.checker.demos}</p>
              <ul className="app__list" data-ui="list">
                {demos.map((d) => (
                  <li key={d.id}>
                    <DemoRow d={d} active={(c.demo?.id ?? c.shot?.id) === d.id} onPick={() => c.pick(d)} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="app__pane app__pane--open">
              <div className="app__work">
                <div className="app__input">
                  <Inputs c={c} variant={variant} />
                </div>
                <div className="app__result" ref={live} aria-live="polite">
                  <Outcome c={c} variant={variant} />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="check-page">
          <KindTabs />
          <div className="check-page__body">
            {c.phase === "checking" || c.phase === "done" ? (
              <div aria-live="polite">
                <Analysis c={c} variant={variant} />
              </div>
            ) : (
              <>
                <Inputs c={c} variant={variant} />
                <div aria-live="polite">{(c.phase === "own" || c.phase === "empty") && <Outcome c={c} variant={variant} />}</div>
              </>
            )}
          </div>
        </div>
      )}
    </Tabs.Root>
  );
}

type C = ReturnType<typeof useChecker>;

function KindTabs() {
  const { t } = useI18n();
  return (
    <Tabs.List className="kind-tabs" aria-label={t.checker.tabsLabel}>
      {KINDS.map((k) => {
        const Icon = KIND_ICON[k];
        return (
          <Tabs.Tab key={k} value={k} className="kind-tab">
            <Icon className="kind-tab__icon" />
            <span>{t.common.kinds[k]}</span>
          </Tabs.Tab>
        );
      })}
      <Tabs.Indicator className="kind-tabs__ind" />
    </Tabs.List>
  );
}

function DemoRow({ d, active, onPick }: { d: Demo; active: boolean; onPick: () => void }) {
  const { lang, t } = useI18n();
  const preview = d.kind === "message" || d.kind === "screenshot" ? d.text : d.input;
  return (
    <button type="button" className={cn("demo-row", active && "is-active")} onClick={onPick} aria-pressed={active}>
      <span className="demo-row__top">
        <span className="demo-row__who">{d.label[lang]}</span>
        <span className="demo-row__lang">{t.common.langs[d.script]}</span>
      </span>
      <span className={cn("demo-row__text", (d.kind === "number" || d.kind === "link") && "latin")}>{preview}</span>
    </button>
  );
}

function Inputs({ c, variant }: { c: C; variant: Variant }) {
  const { lang, t } = useI18n();
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const k = c.kind;

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) c.setValue("message", text.slice(0, 2000));
    } catch {
      /* no permission: the field is focused for a long-press paste */
    }
    area.current?.focus();
  };

  return (
    <div className="inputs">
      {k === "message" && (
        <div className="field-wrap">
          <label htmlFor={`${id}-msg`} className="t-label">
            {t.checker.message.label}
          </label>
          <textarea
            id={`${id}-msg`}
            ref={area}
            className="field field--area"
            rows={variant === "page" ? 6 : 4}
            maxLength={2000}
            placeholder={t.checker.message.placeholder}
            value={c.values.message}
            onChange={(e) => c.setValue("message", e.target.value)}
          />
          <div className="field-foot">
            <button type="button" className="chip-btn" onClick={paste}>
              <PasteIcon className="size-4" />
              {t.checker.message.paste}
            </button>
            <span className="t-label muted num">
              {num(c.values.message.length, lang)}/{lang === "bn" ? "২,০০০" : "2,000"}
            </span>
          </div>
        </div>
      )}

      {k === "number" && (
        <div className="field-wrap">
          <label htmlFor={`${id}-num`} className="t-label">
            {t.checker.number.label}
          </label>
          <input
            id={`${id}-num`}
            className="field field--line latin"
            inputMode="tel"
            autoComplete="off"
            placeholder={t.checker.number.placeholder}
            value={c.values.number}
            onChange={(e) => c.setValue("number", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && c.submit()}
            aria-describedby={`${id}-num-hint`}
          />
          <p id={`${id}-num-hint`} className="t-small muted">
            {t.checker.number.hint}
          </p>
        </div>
      )}

      {k === "link" && (
        <div className="field-wrap">
          <label htmlFor={`${id}-url`} className="t-label">
            {t.checker.link.label}
          </label>
          <input
            id={`${id}-url`}
            className="field field--line latin"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            placeholder={t.checker.link.placeholder}
            value={c.values.link}
            onChange={(e) => c.setValue("link", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && c.submit()}
            aria-describedby={`${id}-url-hint`}
          />
          <p id={`${id}-url-hint`} className="t-small muted">
            {t.checker.link.hint}
          </p>
        </div>
      )}

      {k === "screenshot" && <ScreenshotInput c={c} />}

      {k !== "screenshot" && (
        <div className={cn("demo-chips", variant === "frame" && "demo-chips--frame")}>
          <p className="t-label muted">
            {t.checker.demos} <span className="demo-chips__hint">{t.checker.demosHint}</span>
          </p>
          <div className="demo-chips__row">
            {demosOf(k).map((d) => (
              <button key={d.id} type="button" className={cn("chip-btn", c.demo?.id === d.id && "is-active")} onClick={() => c.pick(d)}>
                {d.label[lang]}
              </button>
            ))}
          </div>
        </div>
      )}

      {k !== "screenshot" && (
        <button type="button" className="btn btn--ink check-btn" onClick={c.submit} disabled={c.phase === "checking"}>
          {t.checker.submit}
          <Arrow />
        </button>
      )}
    </div>
  );
}

function ScreenshotInput({ c }: { c: C }) {
  const { lang, t } = useI18n();
  const id = useId();
  const shots = demosOf("screenshot");
  return (
    <div className="field-wrap">
      <span className="t-label">{t.checker.screenshot.label}</span>
      <div className="shots">
        {shots.map((d) => (
          <button key={d.id} type="button" className={cn("shot", c.shot?.id === d.id && "is-active")} onClick={() => c.pick(d)}>
            {d.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={d.image.src} width={d.image.width} height={d.image.height} alt={d.image.alt[lang]} loading="lazy" />
            )}
            <span className="shot__label">{d.label[lang]}</span>
          </button>
        ))}
        <label className="shot shot--own" htmlFor={`${id}-file`}>
          <ImageIcon className="size-6" />
          <span className="shot__label">{t.checker.screenshot.choose}</span>
          <input id={`${id}-file`} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.length && c.ownImage()} />
        </label>
      </div>
      <p className="t-small muted">{t.checker.screenshot.hint}</p>

      {c.phase === "reading" && (
        <div className="ocr-reading" role="status">
          <span className="gold-dot" aria-hidden="true" />
          {t.checker.screenshot.reading}
        </div>
      )}
      {(c.phase === "ocr" || ((c.phase === "checking" || c.phase === "done") && c.shot)) && (
        <div className="field-wrap ocr">
          <label htmlFor={`${id}-ocr`} className="t-label">
            {t.checker.screenshot.ocrLabel} <span className="muted">({t.checker.screenshot.ocrHint})</span>
          </label>
          <textarea
            id={`${id}-ocr`}
            className="field field--area latin ocr__text"
            rows={4}
            value={c.values.screenshot}
            onChange={(e) => c.setValue("screenshot", e.target.value)}
          />
          <button type="button" className="btn btn--ink check-btn" onClick={c.submit} disabled={c.phase === "checking"}>
            {t.checker.screenshot.submit}
            <Arrow />
          </button>
        </div>
      )}
    </div>
  );
}

/** The right-hand pane of the home app window, or the notices on the full page. */
function Outcome({ c, variant }: { c: C; variant: Variant }) {
  const { t } = useI18n();
  if (c.phase === "checking") return <Analysis c={c} variant={variant} />;
  if (c.phase === "done" && c.demo) return <CompactResult d={c.demo} onAgain={c.reset} />;
  if (c.phase === "own")
    return (
      <div className="notice notice--gold">
        <p className="notice__title">{t.checker.own.title}</p>
        <p className="t-small">{c.kind === "screenshot" ? t.checker.screenshot.own : t.checker.own.text}</p>
      </div>
    );
  if (c.phase === "empty")
    return (
      <p className="notice notice--plain t-small" role="alert">
        {t.checker.required[c.kind === "screenshot" ? "message" : c.kind]}
      </p>
    );
  if (variant === "frame")
    return (
      <div className="empty">
        <span className="gold-dot gold-dot--still" aria-hidden="true" />
        <p className="empty__title">{t.checker.empty.title}</p>
        <p className="t-small muted">{t.checker.empty.text}</p>
      </div>
    );
  return null;
}

/** The analysis: the real pipeline's steps tick off while the gold stop pulses. */
function Analysis({ c, variant }: { c: C; variant: Variant }) {
  const { t } = useI18n();
  const kind = c.demo?.kind ?? c.kind;
  const steps = kind === "number" ? t.checker.steps.number : kind === "link" ? t.checker.steps.link : t.checker.steps.message;
  const d = c.demo;
  return (
    <div className={cn("analysis", variant === "page" && "analysis--page")}>
      {variant === "page" && d && (d.text || d.input) && (
        <div className="analysis__msg">
          <p className={cn("analysis__text", (kind === "number" || kind === "link" || d.script !== "bangla") && "latin")}>{d.text ?? d.input}</p>
          <span className="analysis__scan" aria-hidden="true" />
        </div>
      )}
      <p className="analysis__title">
        <span className="gold-dot" aria-hidden="true" />
        {t.checker.checking}
      </p>
      <ol className="analysis__steps">
        {steps.map((s, i) => (
          <li key={s} className={cn(i < c.step ? "is-done" : i === c.step ? "is-now" : "is-next")}>
            <span className="analysis__mark" aria-hidden="true">
              {i < c.step ? <CheckIcon className="size-4" /> : i === c.step ? <span className="spin" /> : <span className="dot" />}
            </span>
            {s}
          </li>
        ))}
      </ol>
      {c.phase === "done" && variant === "page" && <span className="sr-only">{d ? t.common.verdict[d.verdict] : ""}</span>}
    </div>
  );
}

function CompactResult({ d, onAgain }: { d: Demo; onAgain: () => void }) {
  const { lang, t } = useI18n();
  return (
    <div className="compact">
      <div className="compact__head">
        <VerdictBadge verdict={d.verdict} t={t} />
        <span className="compact__demo t-label muted">{t.common.demoResult}</span>
      </div>
      <div className="compact__score">
        <ScoreNumber score={d.score} lang={lang} verdict={d.verdict} className="compact__num" />
        <span className="t-small muted">
          {t.common.of100} {t.common.score}
        </span>
      </div>
      <ScoreTrack score={d.score} verdict={d.verdict} />
      {d.flags.length > 0 ? (
        <ol className="compact__flags">
          {d.flags.slice(0, 3).map((f, i) => (
            <li key={f.rule + i}>
              <b className="num">{lang === "bn" ? bnDigits(i + 1) : i + 1}</b>
              {f.title[lang]}
            </li>
          ))}
        </ol>
      ) : (
        <p className="compact__none t-small">{t.result.noFlags}</p>
      )}
      <p className="compact__exp">{d.explanation[lang]}</p>
      <div className="compact__actions">
        <a className="btn btn--ink" href={href(lang, `result/${d.id}/`)}>
          {t.checker.fullResult}
          <Arrow />
        </a>
        <button type="button" className="btn btn--secondary" onClick={onAgain}>
          {t.checker.another}
        </button>
      </div>
    </div>
  );
}

