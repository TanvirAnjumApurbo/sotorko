"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PauseGlyph, PlayGlyph } from "@/components/icons";
import { useI18n } from "@/components/providers";

type Pt = { x: number; y: number };
type Link = { d: string; lane: number; leg: 0 | 1 | 2 };

const CYCLE = 3.2;

/** One input, a processor, four parallel lanes, one score, one explanation, with
 *  pulses running along the lines. The nodes are HTML so Bangla wraps; the connectors are measured
 *  from the layout and redrawn on resize. Pulses hold still under reduced motion. */
export function PipelineDiagram() {
  const { t } = useI18n();
  const d = t.home.tech;
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [links, setLinks] = useState<Link[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [still, setStill] = useState(true);
  const [paused, setPaused] = useState(false);

  const measure = useCallback(() => {
    const root = box.current;
    if (!root) return;
    const r0 = root.getBoundingClientRect();
    const get = (sel: string) => root.querySelector<HTMLElement>(sel)?.getBoundingClientRect();
    const inp = get("[data-node=in]");
    const score = get("[data-node=score]");
    const exp = get("[data-node=exp]");
    const lanes = [0, 1, 2, 3].map((i) => get(`[data-node=lane-${i}]`));
    if (!inp || !score || !exp || lanes.some((l) => !l)) return;
    const vertical = root.dataset.layout === "stack" || r0.width < 760;
    const rel = (x: number, y: number): Pt => ({ x: x - r0.left, y: y - r0.top });
    const curve = (a: Pt, b: Pt) => {
      if (vertical) {
        const my = (a.y + b.y) / 2;
        return `M${a.x},${a.y} C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`;
      }
      const mx = (a.x + b.x) / 2;
      return `M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`;
    };
    const out: Link[] = [];
    lanes.forEach((l, i) => {
      const lane = l!;
      if (vertical) {
        out.push({ d: curve(rel(inp.left + inp.width / 2, inp.bottom), rel(lane.left + lane.width / 2, lane.top)), lane: i, leg: 0 });
        out.push({ d: curve(rel(lane.left + lane.width / 2, lane.bottom), rel(score.left + score.width / 2, score.top)), lane: i, leg: 1 });
      } else {
        out.push({ d: curve(rel(inp.right, inp.top + inp.height / 2), rel(lane.left, lane.top + lane.height / 2)), lane: i, leg: 0 });
        out.push({ d: curve(rel(lane.right, lane.top + lane.height / 2), rel(score.left, score.top + score.height / 2)), lane: i, leg: 1 });
      }
    });
    out.push({
      d: vertical
        ? curve(rel(score.left + score.width / 2, score.bottom), rel(exp.left + exp.width / 2, exp.top))
        : curve(rel(score.right, score.top + score.height / 2), rel(exp.left, exp.top + exp.height / 2)),
      lane: -1,
      leg: 2,
    });
    setLinks(out);
    setSize({ w: r0.width, h: r0.height });
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(rm.matches);
    update();
    rm.addEventListener("change", update);
    return () => rm.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const s = svg.current;
    if (!s) return;
    if (paused) s.pauseAnimations();
    else s.unpauseAnimations();
  }, [paused, links]);

  // each lane's pulse leaves the input together, reaches its lane, then the score; one pulse carries on to the explanation
  const timing = (l: Link) => {
    if (l.leg === 0) return { keyTimes: "0;0.3;1", keyPoints: "0;1;1", show: "0;1;1;0;0", showTimes: "0;0.02;0.3;0.32;1" };
    if (l.leg === 1) return { keyTimes: "0;0.36;0.62;1", keyPoints: "0;0;1;1", show: "0;0;1;1;0;0", showTimes: "0;0.36;0.38;0.62;0.64;1" };
    return { keyTimes: "0;0.68;0.86;1", keyPoints: "0;0;1;1", show: "0;0;1;1;0;0", showTimes: "0;0.68;0.7;0.86;0.88;1" };
  };

  return (
    <div className="dg-wrap">
      <div className="dg" ref={box} data-ui="diagram" role="img" aria-label={d.diagramLabel}>
        <svg ref={svg} className="dg__lines" width={size.w} height={size.h} viewBox={`0 0 ${size.w || 1} ${size.h || 1}`} aria-hidden="true">
          {links.map((l, i) => (
            <path key={`p${i}`} id={`dg-path-${i}`} d={l.d} className={l.leg === 2 ? "dg__line dg__line--gold" : "dg__line"} />
          ))}
          {!still &&
            links.map((l, i) => {
              const tm = timing(l);
              return (
                <circle key={`c${i}`} r={l.leg === 2 ? 4.5 : 3.5} className="dg__pulse" opacity="0">
                  <animateMotion dur={`${CYCLE}s`} repeatCount="indefinite" keyTimes={tm.keyTimes} keyPoints={tm.keyPoints} calcMode="linear">
                    <mpath href={`#dg-path-${i}`} />
                  </animateMotion>
                  <animate attributeName="opacity" dur={`${CYCLE}s`} repeatCount="indefinite" values={tm.show} keyTimes={tm.showTimes} />
                </circle>
              );
            })}
        </svg>

        <div className="dg__node dg__node--in" data-node="in">
          <span className="dg__title">{d.input.title}</span>
          <span className="dg__line-text">{d.input.line}</span>
        </div>
        <div className="dg__lanes">
          {d.lanes.map((l, i) => (
            <div key={l.title} className="dg__node" data-node={`lane-${i}`}>
              <span className="dg__title">{l.title}</span>
              <span className="dg__line-text latin-mix">{l.line}</span>
            </div>
          ))}
        </div>
        <div className="dg__node dg__node--score" data-node="score">
          <span className="dg__title">{d.score.title}</span>
          <span className="dg__range num">{d.score.range}</span>
        </div>
        <div className="dg__node dg__node--exp" data-node="exp">
          <span className="dg__title">{d.explain.title}</span>
          <span className="dg__line-text">{d.explain.line}</span>
        </div>
      </div>
      {!still && (
        <button type="button" className="loop-pause" aria-label={t.common.pauseMotion} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? <PlayGlyph /> : <PauseGlyph />}
        </button>
      )}
    </div>
  );
}
