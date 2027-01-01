"use client";

import { useState, type PointerEvent } from "react";
import { Picks, Tile } from "@/components/case-study/pieces";
import { FIRST_WEEK, WEEKS } from "../numbers";
import r from "../rabbit.module.css";
import { count, rate, read } from "../ui";

const [WIDE, LEFT, TOP, FOOT, GAP] = [892, 52, 14, 272, 22];
const PACE = (WIDE - LEFT - GAP) / WEEKS.length;
const across = (i: number) => LEFT + (i + 0.5) * PACE + (i >= 52 ? GAP : 0);
const MONTHS = "January February March April May June July August September October November December".split(" ");
const day = (i: number) => {
  const date = new Date(`${FIRST_WEEK}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + i * 7);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};
const total = (from: number, to: number) => WEEKS.slice(from, to).reduce(([a, b], [x, y]) => [a + x, b + y], [0, 0]);
const QUARTERS = Array.from({ length: 8 }, (_, i) => ({ from: i * 13, to: i * 13 + 12, sum: total(i * 13, i * 13 + 13) }));
const VIEWS = [
  { name: "Detachment rate", most: 8, ticks: [0, 2, 4, 6, 8], says: (n: number) => `${n}%`, of: ([insertions, detachments]: number[]) => (detachments / insertions) * 100, tell: (n: number) => `${n.toFixed(1)}%` },
  { name: "Insertions", most: 1000, ticks: [0, 250, 500, 750, 1000], says: count, of: ([insertions]: number[]) => insertions, tell: (n: number) => count(Math.round(n / 13)) },
];

/** Two years, week by week. The lines are the quarters. */
export default function Weeks() {
  const [view, setView] = useState(0);
  const [at, setAt] = useState<number>();
  const { most, ticks, says, of, tell } = VIEWS[view];
  const up = (n: number) => FOOT - (n / most) * (FOOT - TOP);
  const point = (e: PointerEvent<SVGSVGElement>) => {
    const seen = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - seen.left) / seen.width) * WIDE;
    const i = Math.round((x - LEFT - (x > LEFT + 52 * PACE + GAP / 2 ? GAP : 0)) / PACE - 0.5);
    setAt(Math.max(0, Math.min(WEEKS.length - 1, i)));
  };
  const about = (i: number) => `week of ${day(i)}, ${count(WEEKS[i][0])} insertions and ${WEEKS[i][1]} detachments, ${rate(WEEKS[i][1], WEEKS[i][0])}`;
  return (
    <Tile
      say={
        at === undefined ? (
          `${view ? "Insertions" : "Detachments for every 100 insertions"}. Each dot is a week, each line a quarter${view ? ", as an average of its weeks" : ""}`
        ) : (
          <>
            <b>Week of {day(at)}</b>, {count(WEEKS[at][0])} insertions, {WEEKS[at][1]} detachments: {rate(WEEKS[at][1], WEEKS[at][0])}
          </>
        )
      }
      right={<Picks names={VIEWS.map(({ name }) => name)} at={view} onPick={setView} />}
    >
      <div className={r.weeks} onBlur={() => setAt(undefined)} {...read("Insertions and detachments, week by week", WEEKS.length, at ?? 0, about(at ?? 0), setAt)}>
        <svg viewBox={`0 0 ${WIDE} 326`} aria-hidden="true" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(undefined)}>
          {ticks.map((n) => (
            <g key={n}>
              <path d={`M${LEFT} ${up(n)}H${WIDE}`} />
              <text x={LEFT - 12} y={up(n) + 4.5} textAnchor="end">
                {says(n)}
              </text>
            </g>
          ))}
          {at !== undefined && <path d={`M${across(at)} ${TOP}V${FOOT}`} data-here="" />}
          {WEEKS.map((week, i) => (
            <circle key={i} r="3.4" data-on={i === at || undefined} style={{ transform: `translate(${across(i)}px, ${up(of(week))}px)` }} />
          ))}
          {QUARTERS.map(({ from, to, sum }) => {
            const n = view ? sum[0] : of(sum);
            return (
              <g key={from} style={{ transform: `translateY(${up(view ? n / 13 : n)}px)` }}>
                <path d={`M${across(from) - 2} 0H${across(to) + 2}`} data-line="" />
              </g>
            );
          })}
          {QUARTERS.map(({ from, to, sum }) => (
            <text key={from} x={(across(from) + across(to)) / 2} y={FOOT + 25} textAnchor="middle" data-line="">
              {tell(view ? sum[0] : of(sum))}
            </text>
          ))}
          {[2025, 2026].map((year, i) => (
            <text key={year} x={(across(i * 52) + across(i * 52 + 51)) / 2} y={FOOT + 47} textAnchor="middle">
              {year}
            </text>
          ))}
        </svg>
      </div>
    </Tile>
  );
}
