"use client";

import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle } from "@base-ui/react/toggle";
import { useState } from "react";
import { Arrow } from "@/components/icons";
import { useI18n } from "@/components/providers";
import { WAVES, type Wave } from "@/data/waves";
import { cn } from "@/lib/cn";
import { num } from "@/lib/format";
import { fill, href } from "@/lib/i18n";

type Filter = "all" | "active" | "fading";

export function WaveList() {
  const { lang, t } = useI18n();
  const a = t.alerts;
  const [filter, setFilter] = useState<Filter>("all");
  const shown = WAVES.filter((w) => filter === "all" || (filter === "fading" ? w.status === "fading" : w.status !== "fading"));
  return (
    <div className="waves">
      <div className="waves__bar">
        <ToggleGroup
          value={[filter]}
          onValueChange={(v) => v[0] && setFilter(v[0] as Filter)}
          className="seg waves__filter"
          aria-label={a.filterLabel}
        >
          {(["all", "active", "fading"] as Filter[]).map((f) => (
            <Toggle key={f} value={f} className={cn("seg__btn", filter === f && "is-on")}>
              {a.filters[f]}
            </Toggle>
          ))}
        </ToggleGroup>
        <p className="t-small muted">{a.updated}</p>
      </div>
      <div className="waves__grid">
        {shown.map((w) => waveCard(w))}
        {!shown.length && <p className="muted">{a.empty}</p>}
      </div>
    </div>
  );

  function waveCard(w: Wave) {
    const max = Math.max(...w.daily);
    const pts = w.daily.map((v, i) => `${(i / (w.daily.length - 1)) * 100},${96 - (v / max) * 84}`).join(" ");
    const tone = w.status === "fading" ? "fading" : "live";
    return (
      <article key={w.id} className={cn("wave", `wave--${tone}`)} id={w.id} aria-labelledby={`${w.id}-h`}>
        <div className="wave__top">
          <span className={cn("chip", w.status === "fading" ? "wave__chip--fading" : w.status === "new" ? "bg-warn-bg text-warn" : "bg-scam-bg text-scam")}>{a.status[w.status]}</span>
          <span className="t-small muted">{fill(a.firstSeen, { when: w.firstSeen[lang] })}</span>
        </div>
        <h2 id={`${w.id}-h`} className="wave__title">
          {w.title[lang]}
        </h2>
        <p className="wave__summary">{w.summary[lang]}</p>
        <div className="wave__stats">
          <span className="num">{fill(a.size, { n: num(w.size, lang) })}</span>
          <span className={cn("num", w.growth > 0 && "wave__growth")}>{w.growth > 0 ? fill(a.growth, { n: num(w.growth, lang) }) : a.noGrowth}</span>
        </div>
        <svg className="wave__chart" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${a.chart}: ${w.daily.map((v) => num(v, lang)).join(", ")}`}>
          <polygon points={`0,100 ${pts} 100,100`} className="wave__area" />
          <polyline points={pts} className="wave__line" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="wave__example">
          <span className="t-label muted">{a.example}</span>
          <p className={/[a-z]/i.test(w.example.slice(0, 12)) ? "latin" : undefined}>{w.example}</p>
        </div>
        <div className="wave__foot">
          <span className="wave__cats">
            {w.categories.map((c) => (
              <span key={c} className="chip wave__cat">
                {t.report.categories[c]}
              </span>
            ))}
          </span>
          {w.demo && (
            <a className="wave__check" href={href(lang, `check/?demo=${w.demo}`)}>
              {a.check}
              <Arrow />
            </a>
          )}
        </div>
      </article>
    );
  }
}
