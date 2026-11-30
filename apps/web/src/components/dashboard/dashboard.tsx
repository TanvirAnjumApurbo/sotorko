"use client";

import { useTheme } from "next-themes";
import { useEffect, useMemo, useState } from "react";
import { CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { CountUp } from "@/components/count-up";
import { DownloadIcon, MailIcon, PauseGlyph, PlayGlyph } from "@/components/icons";
import { useI18n } from "@/components/providers";
import { WAVES } from "@/data/waves";
import { cn } from "@/lib/cn";
import { num } from "@/lib/format";
import { fill } from "@/lib/i18n";
import { useMediaQuery, useMounted } from "@/lib/use-client";

// Chart colours (blue, orange, aqua), checked for contrast between neighbours and in every pair on Sotorko's own surfaces (#ffffff light, #101d42 dark); the rest folds into a gray "Other".
const SERIES = {
  light: ["#2a78d6", "#eb6834", "#1baf7a", "#8a93ab"],
  dark: ["#3987e5", "#d95926", "#199e70", "#7d87a3"],
};
const NAMED = ["account-otp", "victory-lottery", "nagad-bonus"] as const;
const OTHER = ["wrong-send", "job-fee"];

type Report = { id: number; value: string; category: string; ago: number };

const POOL: Omit<Report, "id" | "ago">[] = [
  { value: "017••-•••-678", category: "otp_pin_request" },
  { value: "bkash-offer.xyz", category: "phishing_link" },
  { value: "018••-•••-245", category: "wrong_send_refund" },
  { value: "019••-•••-031", category: "prize_lottery" },
  { value: "nagad-bonus.top", category: "phishing_link" },
  { value: "016••-•••-519", category: "fake_app_malware" },
  { value: "013••-•••-770", category: "job_offer" },
  { value: "015••-•••-388", category: "mfs_impersonation" },
];

const TOP = [
  { value: "018••-•••-245", reports: 12, category: "wrong_send_refund", status: "confirmed" },
  { value: "017••-•••-678", reports: 4, category: "otp_pin_request", status: "suspected" },
  { value: "016••-•••-519", reports: 3, category: "fake_app_malware", status: "suspected" },
  { value: "019••-•••-031", reports: 2, category: "prize_lottery", status: "pending" },
  { value: "013••-•••-770", reports: 2, category: "job_offer", status: "pending" },
] as const;

export function Dashboard() {
  const { lang, t } = useI18n();
  const d = t.dashboard;
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();
  const colors = SERIES[mounted && resolvedTheme === "dark" ? "dark" : "light"];

  const days = useMemo(() => {
    const f = new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });
    return Array.from({ length: 7 }, (_, i) => f.format(new Date(Date.UTC(2026, 10, 24 + i, 6))));
  }, [lang]);

  const names = [...NAMED.map((id) => WAVES.find((w) => w.id === id)!.title[lang]), d.other];
  const data = days.map((day, i) => {
    const row: Record<string, string | number> = { day };
    NAMED.forEach((id, k) => (row[`s${k}`] = WAVES.find((w) => w.id === id)!.daily[i]!));
    row.s3 = OTHER.reduce((sum, id) => sum + WAVES.find((w) => w.id === id)!.daily[i]!, 0);
    return row;
  });

  // live reports: a new one enters at the top every 3.2 s, the oldest leaves (pausable)
  const [feed, setFeed] = useState<Report[]>(() => POOL.slice(0, 5).map((r, i) => ({ ...r, id: i, ago: [0, 2, 6, 9, 14][i]! })));
  const [paused, setPaused] = useState(false);
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  useEffect(() => {
    if (paused || still) return;
    let n = 5;
    const id = window.setInterval(() => {
      setFeed((f) => [{ ...POOL[n % POOL.length]!, id: n++, ago: 0 }, ...f.map((r) => ({ ...r, ago: r.ago + 1 }))].slice(0, 5));
    }, 3200);
    return () => window.clearInterval(id);
  }, [paused, still]);

  const downloadCsv = () => {
    const rows = [["number", "reports", "category", "status"], ...TOP.map((r) => [r.value, String(r.reports), r.category, r.status])];
    const blob = new Blob(["﻿" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sotorko-demobank-top-numbers.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success(d.csvDone);
  };

  const ago = (m: number) => (m === 0 ? d.now : fill(d.ago, { n: num(m, lang) }));

  return (
    <div className="desk">
      <nav className="desk__nav" aria-label={d.h1}>
        {d.nav.map((item, i) => (
          <a key={item} href={["#overview", "#waves", "#reports", "#numbers", "#api"][i]} aria-current={i === 0 ? "page" : undefined} className="desk__tab">
            {item}
          </a>
        ))}
        <button type="button" className="btn btn--quiet desk__csv" onClick={downloadCsv}>
          <DownloadIcon className="size-[18px]" />
          {d.csv}
        </button>
      </nav>

      <section id="overview" className="desk__kpis" aria-label={d.nav[0]}>
        {d.kpis.map((k) => (
          <div key={k.label} className="kpi">
            <span className="kpi__label">{k.label}</span>
            <CountUp value={k.value} lang={lang} className="kpi__value num" />
            <span className="kpi__delta">{k.delta}</span>
          </div>
        ))}
      </section>

      <div className="desk__row">
        <section id="waves" className="desk-card desk-card--chart" aria-labelledby="chart-h">
          <div className="desk-card__head">
            <h2 id="chart-h" className="desk-card__h">
              {d.chart}
            </h2>
          </div>
          <ul className="legend" aria-label={d.chart}>
            {names.map((name, i) => (
              <li key={name}>
                <span className="legend__swatch" style={{ background: colors[i] }} />
                {name}
              </li>
            ))}
          </ul>
          <div className="chart" role="img" aria-label={d.chartLabel}>
            {mounted && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 12, right: 150, bottom: 4, left: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--line)" />
                  <XAxis dataKey="day" tickLine={false} axisLine={{ stroke: "var(--line-strong)" }} tick={{ fill: "var(--muted)", fontSize: 12 }} />
                  <YAxis width={34} tickLine={false} axisLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} tickFormatter={(v: number) => num(v, lang)} allowDecimals={false} />
                  <Tooltip cursor={{ stroke: "var(--line-strong)", strokeWidth: 1 }} content={(p) => <ChartTip {...(p as unknown as TipProps)} names={names} colors={colors} lang={lang} />} />
                  {[0, 1, 2, 3].map((i) => (
                    <Line key={i} type="monotone" dataKey={`s${i}`} stroke={colors[i]} strokeWidth={2} dot={false} activeDot={{ r: 4, stroke: "var(--surface)", strokeWidth: 2 }} isAnimationActive={false}>
                      <LabelList dataKey={`s${i}`} content={(p) => <EndLabel {...(p as EndLabelProps)} last={data.length - 1} name={names[i]!} lang={lang} dy={LABEL_DY[i]!} />} />
                    </Line>
                  ))}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
          <details className="chart-table">
            <summary>{d.table}</summary>
            <table>
              <thead>
                <tr>
                  <th scope="col">{d.day}</th>
                  {names.map((nm) => (
                    <th key={nm} scope="col">
                      {nm}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr key={String(row.day)}>
                    <th scope="row">{row.day}</th>
                    {[0, 1, 2, 3].map((i) => (
                      <td key={i} className="num">
                        {num(Number(row[`s${i}`]), lang)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </section>

        <section id="reports" className="desk-card desk-card--feed" aria-labelledby="feed-h">
          <div className="desk-card__head">
            <h2 id="feed-h" className="desk-card__h">
              {d.live}
            </h2>
            {!still && (
              <span className="live-dot t-small muted">
                <i aria-hidden="true" />
                {d.liveNote}
              </span>
            )}
          </div>
          <ul className="feed" aria-live="off">
            {feed.map((r) => (
              <li key={r.id} className="feed__row">
                <span className="latin feed__v">{r.value}</span>
                <span className="feed__cat">{t.report.categories[r.category as keyof typeof t.report.categories]}</span>
                <span className="feed__ago t-small muted">{ago(r.ago)}</span>
              </li>
            ))}
          </ul>
          {!still && (
            <button type="button" className="loop-pause" onClick={() => setPaused((p) => !p)} aria-label={t.common.pauseMotion} aria-pressed={paused}>
              {paused ? <PlayGlyph /> : <PauseGlyph />}
            </button>
          )}
        </section>
      </div>

      <div className="desk__row desk__row--b">
        <section id="numbers" className="desk-card" aria-labelledby="top-h">
          <h2 id="top-h" className="desk-card__h">
            {d.top}
          </h2>
          <div className="table-wrap">
            <table className="top-table">
              <thead>
                <tr>
                  <th scope="col">{d.cols.number}</th>
                  <th scope="col">{d.cols.reports}</th>
                  <th scope="col">{d.cols.category}</th>
                  <th scope="col">{d.cols.status}</th>
                </tr>
              </thead>
              <tbody>
                {TOP.map((r) => (
                  <tr key={r.value}>
                    <th scope="row" className="latin">
                      {r.value}
                    </th>
                    <td>
                      <span className="bar-cell">
                        <i style={{ width: `${(r.reports / 12) * 100}%` }} aria-hidden="true" />
                        <span className="num">{num(r.reports, lang)}</span>
                      </span>
                    </td>
                    <td>{t.report.categories[r.category]}</td>
                    <td>
                      <span className={cn("chip", r.status === "confirmed" ? "bg-scam-bg text-scam" : r.status === "suspected" ? "bg-warn-bg text-warn" : "status-pending")}>{d.statuses[r.status]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="desk__side">
          <section className="desk-card mail" aria-labelledby="mail-h">
            <h2 id="mail-h" className="desk-card__h">
              <MailIcon className="size-5" />
              {d.alertTitle}
            </h2>
            <div className="mail__msg">
              <p className="mail__from">{d.from}</p>
              <p className="mail__subject">{d.alertSubject}</p>
              <p className="mail__body">{d.alertBody}</p>
            </div>
            <p className="t-small muted">{d.alertSent}</p>
          </section>
          <section id="api" className="desk-card" aria-labelledby="api-h">
            <h2 id="api-h" className="desk-card__h">
              {d.api}
            </h2>
            <p className="api-meter__v">
              <CountUp value={3912} lang={lang} className="num" /> <span className="muted t-small">{d.apiOf}</span>
            </p>
            <span className="api-meter" aria-hidden="true">
              <i style={{ width: "39.12%" }} />
            </span>
          </section>
        </div>
      </div>
    </div>
  );
}

// the demo data is fixed, so the two close end-values (19 and 17 on the last day) are parted by hand
const LABEL_DY = [0, -8, 8, 0];

type EndLabelProps = { x?: number; y?: number; index?: number; value?: number; last: number; name: string; lang: "bn" | "en"; dy: number };

/** Direct labels at each line's end, so light mode never relies on colour alone. */
function EndLabel({ x, y, index, value, last, name, lang, dy }: EndLabelProps) {
  if (index !== last || x === undefined || y === undefined) return null;
  return (
    <text x={x + 8} y={y + dy} dy={4} className="end-label">
      {num(Number(value), lang)}  {name.length > 20 ? `${name.slice(0, 19)}…` : name}
    </text>
  );
}

type TipProps = { active?: boolean; payload?: { dataKey?: string | number; value?: number | string }[]; label?: string | number };

function ChartTip({ active, payload, label, names, colors, lang }: TipProps & { names: string[]; colors: string[]; lang: "bn" | "en" }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tip">
      <p className="chart-tip__day">{label}</p>
      {payload.map((p, i) => (
        <p key={String(p.dataKey)} className="chart-tip__row">
          <span className="legend__swatch" style={{ background: colors[i] }} />
          <span>{names[i]}</span>
          <b className="num">{num(Number(p.value), lang)}</b>
        </p>
      ))}
    </div>
  );
}
