"use client";

import { useState, type PointerEvent } from "react";
import { Tile } from "@/components/case-study/pieces";
import { V2 } from "../numbers";
import r from "../rabbit.module.css";
import { count, rate, read } from "../ui";

const [WIDE, LEFT, TOP, FOOT] = [892, 52, 16, 344];
const x = (insertions: number) => LEFT + 10 + (insertions / 1360) * (WIDE - LEFT - 10);
const y = (share: number) => FOOT - (share / 8) * (FOOT - TOP);
const DOTS = V2.map(([name, , , , insertions, detachments]) => ({ name, insertions, detachments, x: x(insertions), y: y((detachments / insertions) * 100), size: 3 + Math.sqrt(detachments) * 1.9 })).sort((a, b) => b.detachments - a.detachments);
/** Which ones have their name next to them, and on which side. The first four are what gets fixed first. */
const NAMED: Record<string, [says: string, left?: boolean]> = {
  "Data Table / Header + Filter Bar": ["Table header"],
  "Analytics Widget / Chart Card": ["Chart card", true],
  "Drawer / Detail Panel": ["Drawer", true],
  "Data Table / Row": ["Table row", true],
  "Date Range Picker": ["Date picker"],
  "Select Field": ["Select and filters"],
  Button: ["Button", true],
  "Text Field": ["Text field"],
};
const FIRST = Object.keys(NAMED).slice(0, 4);

/** Every component of 2026: how often it was inserted, and how often that ended in a detachment. */
export default function MapOf() {
  const [at, setAt] = useState<number>();
  const point = (e: PointerEvent<SVGSVGElement>) => {
    const seen = e.currentTarget.getBoundingClientRect();
    const [left, top] = [((e.clientX - seen.left) / seen.width) * WIDE, ((e.clientY - seen.top) / seen.height) * 384];
    let [near, far] = [-1, 30];
    DOTS.forEach((dot, i) => {
      const away = Math.hypot(dot.x - left, dot.y - top) - dot.size;
      if (away < far) [near, far] = [i, away];
    });
    setAt(near < 0 ? undefined : near);
  };
  const about = (i: number) => `${DOTS[i].name}, ${count(DOTS[i].insertions)} insertions, ${DOTS[i].detachments} detachments: ${rate(DOTS[i].detachments, DOTS[i].insertions)}`;
  return (
    <Tile
      say={
        at === undefined ? (
          "All 47 components in 2026. The bigger the dot, the more detachments"
        ) : (
          <>
            <b>{DOTS[at].name}</b>
            {about(at).slice(DOTS[at].name.length)}
          </>
        )
      }
    >
      <div className={r.map} onBlur={() => setAt(undefined)} {...read("Insertions and detachments of all components", DOTS.length, at ?? 0, about(at ?? 0), setAt)}>
        <svg viewBox={`0 0 ${WIDE} 384`} aria-hidden="true" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(undefined)}>
          {[0, 2, 4, 6, 8].map((n) => (
            <g key={n}>
              <path d={`M${LEFT} ${y(n)}H${WIDE}`} />
              <text x={LEFT - 12} y={y(n) + 4.5} textAnchor="end">
                {n}%
              </text>
            </g>
          ))}
          {[0, 400, 800].map((n) => (
            <text key={n} x={x(n)} y={FOOT + 27} textAnchor="middle">
              {n}
            </text>
          ))}
          <text x={x(1200) - 17} y={FOOT + 27}>
            1,200 insertions
          </text>
          <text x={LEFT + 6} y={TOP + 19}>
            detachment rate
          </text>
          <path d={`M${LEFT} ${y(2.78)}H${WIDE}`} data-all="" />
          <text x={WIDE} y={y(2.78) - 7} textAnchor="end">
            2.78% on average
          </text>
          {DOTS.map(({ name, x: left, y: top, size }, i) => (
            <circle key={name} cx={left} cy={top} r={size} data-first={FIRST.includes(name) || undefined} data-on={i === at || undefined} />
          ))}
          {DOTS.filter(({ name }) => name in NAMED).map(({ name, x: left, y: top, size }) => {
            const [says, before] = NAMED[name];
            return (
              <text key={name} x={left + (before ? -size - 8 : size + 8)} y={top + 4.5} textAnchor={before ? "end" : "start"} data-first={FIRST.includes(name) || undefined}>
                {says}
              </text>
            );
          })}
        </svg>
      </div>
    </Tile>
  );
}
