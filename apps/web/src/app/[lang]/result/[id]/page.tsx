import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Closing } from "@/components/closing";
import { Arrow, ShieldIcon, VerdictIcon } from "@/components/icons";
import { FlaggedText } from "@/components/result/flagged-text";
import { ResultActions } from "@/components/result/result-actions";
import { ScoreNumber, ScoreTrack } from "@/components/result/score";
import { TONE, VerdictBadge } from "@/components/result/verdict";
import { DEMOS, getDemo, type Demo } from "@/data/demos";
import { getWave } from "@/data/waves";
import { cn } from "@/lib/cn";
import { bnDigits, num } from "@/lib/format";
import { fill, getDict, href, isLang, type Dict, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export function generateStaticParams() {
  return DEMOS.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; id: string }> }): Promise<Metadata> {
  const { lang, id } = await params;
  const d = getDemo(id);
  if (!isLang(lang) || !d) return {};
  const t = getDict(lang);
  return {
    title: { absolute: fill(t.result.metaTitle, { title: d.label[lang] }) },
    description: `${t.common.verdict[d.verdict]}: ${d.explanation[lang]}`,
    robots: { index: false },
  };
}

export default async function ResultPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang: raw, id } = await params;
  const lang = raw as Lang;
  const d = getDemo(id);
  if (!d) notFound();
  const t = getDict(lang);
  const n = (v: number) => (lang === "bn" ? bnDigits(v) : String(v));
  const wave = getWave(d.wave);
  const headLabel = d.kind === "number" && d.number ? t.common.numberStatus[d.number.status] : undefined;

  return (
    <>
      <main id="top" className="page result-page">
        <div className="wrap">
          <nav className="crumbs t-small" aria-label={t.result.title}>
            <a className="link" href={href(lang, `check/?tab=${d.kind}`)}>
              {t.check.title}
            </a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t.result.title}</span>
          </nav>

          <div className="grid result-grid">
            <div className="span-7 result-main">
              {/* the verdict, in words and icon, then the score */}
              <section className={cn("verdict-panel", TONE[d.verdict].bg)} aria-labelledby="verdict-h">
                <div className="verdict-panel__top">
                  <h1 id="verdict-h" className={cn("verdict-panel__h", TONE[d.verdict].text)}>
                    <VerdictIcon verdict={d.verdict} className="verdict-panel__icon" />
                    {headLabel ?? t.common.verdict[d.verdict]}
                  </h1>
                  <span className="chip verdict-panel__demo">{t.common.demoResult}</span>
                </div>
                <div className="verdict-panel__score">
                  <ScoreNumber score={d.score} lang={lang} verdict={d.verdict} className="verdict-panel__num" />
                  <span className="t-small muted">
                    {t.common.of100} {t.common.score}
                  </span>
                </div>
                <ScoreTrack score={d.score} verdict={d.verdict} className="verdict-panel__track" />
                <p className="verdict-panel__exp">{d.explanation[lang]}</p>
                {d.ad && <p className="verdict-panel__note t-small">{t.result.ad}</p>}
              </section>

              {/* what was checked */}
              {(d.kind === "message" || d.kind === "screenshot") && d.text && (
                <section className="block" aria-labelledby="msg-h">
                  <h2 id="msg-h" className="block__h">
                    {d.kind === "screenshot" ? t.result.readText : t.result.yourMessage}
                  </h2>
                  <div className={cn("block__body", d.kind === "screenshot" && "block__body--shot")}>
                    {d.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={d.image.src} alt={d.image.alt[lang]} width={d.image.width} height={d.image.height} className="result-shot" />
                    )}
                    <div className="msg">
                      {d.sender && (
                        <p className="msg__from t-small">
                          <span className="latin">{d.sender}</span>
                          {d.time && <span className="muted">{d.time[lang]}</span>}
                        </p>
                      )}
                      <FlaggedText text={d.text} flags={d.flags} lang={lang} className={cn("msg__text", d.script !== "bangla" && "latin")} />
                    </div>
                  </div>
                </section>
              )}

              {d.kind === "number" && d.number && <NumberFacts d={d} t={t} lang={lang} />}
              {d.kind === "link" && d.link && <LinkParts d={d} t={t} />}

              {/* the red flags */}
              <section className="block" aria-labelledby="flags-h">
                <h2 id="flags-h" className="block__h">
                  {t.result.flags}
                </h2>
                {d.flags.length ? (
                  <ol className="flag-list">
                    {d.flags.map((f, i) => (
                      <li key={`${f.rule}-${i}`}>
                        <span className="flag-list__n num">{n(i + 1)}</span>
                        <span>
                          <span className="flag-list__title">{f.title[lang]}</span>
                          {f.phrase && <span className={cn("flag-list__quote", (d.script !== "bangla" || /[a-z]/i.test(f.phrase)) && "latin")}>“{f.phrase}”</span>}
                          {f.note && <span className="flag-list__note latin">{f.note[lang]}</span>}
                        </span>
                        <span className="flag-list__rule latin">{f.rule}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="flag-none">
                    <VerdictIcon verdict="safe" className="size-5 flex-none text-safe" />
                    {t.result.noFlags}
                  </p>
                )}
              </section>

              {/* how the score was reached */}
              {d.signals && (
                <details className="block why">
                  <summary className="block__h why__sum">{t.result.why}</summary>
                  <div className="why__body">
                    <dl className="signals">
                      {(["model", "rules", "reputation", "similarity"] as const).map((k) => (
                        <div key={k} className="signal">
                          <dt>{t.result.signals[k]}</dt>
                          <dd>
                            <span className="signal__bar" aria-hidden="true">
                              <i style={{ width: `${Math.round(d.signals![k] * 100)}%` }} />
                            </span>
                            <span className="num signal__v">{num(d.signals![k], lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <p className="why__formula latin">
                      risk = 1 − (1 − p<sub>scam</sub>)(1 − 0.6·rules)(1 − 0.8·reputation)(1 − 0.5·similarity) → {d.score}
                    </p>
                    {d.floor && <p className="t-small">{fill(t.result.floor, { rule: d.floor.rule, min: n(d.floor.min) })}</p>}
                    <p className="t-small muted">{t.result.whyNote}</p>
                    <p className="t-small muted">
                      {t.result.model}: <span className="latin">clf-xlmr-v1-int8 (planned)</span>
                    </p>
                  </div>
                </details>
              )}
            </div>

            <aside className="span-4 cs-9 result-side">
              <section className="block block--card" aria-labelledby="act-h">
                <h2 id="act-h" className="block__h">
                  {t.result.actions}
                </h2>
                <ol className="steps-list">
                  {d.actions[lang].map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ol>
              </section>

              {d.entities && d.entities.length > 0 && (
                <section className="block block--card" aria-labelledby="ent-h">
                  <h2 id="ent-h" className="block__h">
                    {t.result.entities}
                  </h2>
                  <ul className="entities">
                    {d.entities.map((e) => (
                      <li key={e.value}>
                        <span className="latin entities__v">{e.value}</span>
                        <span className={cn("chip", e.status === "confirmed" || e.status === "fake" ? "bg-scam-bg text-scam" : "bg-warn-bg text-warn")}>{entityLabel(e.status, t)}</span>
                        <span className="t-small muted entities__meta">{e.reports ? fill(t.result.reportsIn, { n: n(e.reports), days: n(e.days) }) : t.result.noReports}</span>
                      </li>
                    ))}
                  </ul>
                  {d.entities.some((e) => e.kind === "phone") && <p className="t-small muted">{t.result.number.masked}</p>}
                </section>
              )}

              {wave && (
                <a className="block block--card wave-link card-link" href={href(lang, `alerts/#${wave.id}`)}>
                  <span className="t-small">{fill(t.result.wave, { title: wave.title[lang] })}</span>
                  <span className="wave-link__go">
                    {t.result.waveLink}
                    <Arrow />
                  </span>
                </a>
              )}

              <div className="result-side__actions">
                <ResultActions id={d.id} layout="side" />
              </div>

              <section className="block block--card" aria-labelledby="help-h">
                <h2 id="help-h" className="block__h">
                  {t.common.helpline.title}
                </h2>
                <ul className="help-list">
                  <li>
                    <span>{t.common.helpline.provider}</span>
                    <small className="muted">{t.common.helpline.providerLine}</small>
                  </li>
                  <li>
                    <a className="link" href={`tel:${SITE.helplines.bangladeshBank}`}>
                      {t.common.helpline.bb} <span className="num">{n(Number(SITE.helplines.bangladeshBank))}</span>
                    </a>
                  </li>
                  <li>
                    <a className="link" href={`tel:${SITE.helplines.emergency}`}>
                      {t.common.helpline.emergency} <span className="num">{n(Number(SITE.helplines.emergency))}</span>
                    </a>
                  </li>
                </ul>
              </section>

              <p className="may-err t-small">
                <ShieldIcon className="size-4 flex-none" />
                <span>{t.common.mayErr}</span>
              </p>
              <a className="btn btn--secondary" href={href(lang, "check/")}>
                {t.result.another}
              </a>
            </aside>
          </div>
        </div>
        <div className="result-bar">
          <ResultActions id={d.id} layout="bar" />
        </div>
      </main>
      <Closing lang={lang} close={false} />
    </>
  );
}

function entityLabel(status: string, t: Dict): string {
  if (status === "fake") return t.common.verdict.scam;
  if (status === "shortener") return t.common.verdict.suspicious;
  if (status === "official") return t.common.verdict.safe;
  return t.common.numberStatus[status as keyof Dict["common"]["numberStatus"]] ?? status;
}

function NumberFacts({ d, t, lang }: { d: Demo; t: Dict; lang: Lang }) {
  const nb = d.number!;
  const max = Math.max(...nb.daily, 1);
  const n = (v: number) => (lang === "bn" ? bnDigits(v) : String(v));
  return (
    <section className="block" aria-labelledby="num-h">
      <h2 id="num-h" className="block__h">
        {t.result.yourNumber}
      </h2>
      <div className="block__body">
        <p className="big-value latin">{nb.masked}</p>
        {nb.status === "confirmed" && <p className="t-small muted">{t.result.number.confirmedBy}</p>}
        <dl className="kv">
          <dt>{t.result.number.reports}</dt>
          <dd>{fill(t.result.number.reportsValue, { n: n(nb.reports) })}</dd>
          <dt>{t.result.number.checks}</dt>
          <dd>{fill(t.result.number.checksValue, { n: n(nb.checks) })}</dd>
          <dt>{t.result.number.firstSeen}</dt>
          <dd>{nb.firstSeen[lang]}</dd>
          <dt>{t.result.number.lastSeen}</dt>
          <dd>{nb.lastSeen[lang]}</dd>
          {nb.top.length > 0 && (
            <>
              <dt>{t.result.number.top}</dt>
              <dd>{nb.top.map((c) => t.report.categories[c]).join(", ")}</dd>
            </>
          )}
        </dl>
        <div className="mini-chart">
          <span className="t-label muted">{t.result.number.chart}</span>
          <div className="mini-chart__bars" role="img" aria-label={`${t.result.number.chart}: ${nb.daily.map(n).join(", ")}`}>
            {nb.daily.map((v, i) => (
              <span key={i} className="mini-chart__col">
                <i style={{ height: `${v ? Math.max(8, (v / max) * 100) : 3}%` }} className={v ? "" : "is-zero"} />
                <small className="num">{n(v)}</small>
              </span>
            ))}
          </div>
        </div>
        <p className="t-small muted">{t.result.number.masked}</p>
      </div>
    </section>
  );
}

function LinkParts({ d, t }: { d: Demo; t: Dict }) {
  const l = d.link!;
  const hostParts = l.host.split(/([.-])/);
  const isBad = (p: string) => l.bad.some((b) => p === b);
  return (
    <section className="block" aria-labelledby="link-h">
      <h2 id="link-h" className="block__h">
        {t.result.yourLink}
      </h2>
      <div className="block__body">
        <p className="big-url latin">
          <span className={cn(isBad(l.scheme) && "is-bad")}>{l.scheme}</span>
          <span className="muted">://</span>
          {hostParts.map((p, i) => (
            <span key={i} className={cn(isBad(p) && "is-bad")}>
              {p}
            </span>
          ))}
          <span className="muted">{l.path}</span>
        </p>
        <dl className="kv">
          <dt>{t.result.link.scheme}</dt>
          <dd className="latin">{l.https ? "HTTPS" : "HTTP"}</dd>
          <dt>{t.result.link.domain}</dt>
          <dd className="latin">{l.host}</dd>
          {l.official && (
            <>
              <dt>{t.result.link.official}</dt>
              <dd className="latin">{l.official}</dd>
            </>
          )}
        </dl>
        <p className="t-small muted">{t.result.link.never}</p>
      </div>
    </section>
  );
}
