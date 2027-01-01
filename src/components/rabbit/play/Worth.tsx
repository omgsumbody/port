"use client";

import { useState, type CSSProperties } from "react";
import { Tile } from "@/components/case-study/pieces";
import { WEEKS } from "../numbers";
import r from "../rabbit.module.css";

const [WIDE, TOP, FOOT, MOST] = [404, 20, 262, 1000];
const [before, now] = [WEEKS.slice(0, 52), WEEKS.slice(52)];
const sum = (weeks: typeof WEEKS, i: 0 | 1) => weeks.reduce((all, week) => all + week[i], 0);
const OLD_RATE = sum(before, 1) / sum(before, 0);
/** How many detachments there had been by the end of each week: really, and if they had gone on like the year before. */
const grow = (of: (week: (typeof WEEKS)[number]) => number) => now.reduce<number[]>((all, week) => [...all, all[all.length - 1] + of(week)], [0]);
const [WOULD, WERE] = [grow(([insertions]) => insertions * OLD_RATE), grow(([, detachments]) => detachments)];
const at = (list: number[]) => list.map((n, i) => `${((i / 52) * WIDE).toFixed(1)} ${(FOOT - (n / MOST) * (FOOT - TOP)).toFixed(1)}`);
const y = (n: number) => FOOT - (n / MOST) * (FOOT - TOP);
const [EXPECTED, REAL] = [Math.round(WOULD[52]), WERE[52]];
const FEWER = EXPECTED - REAL;
const SQUARES = Math.ceil((FEWER * 30) / 60);

/** What 341 fewer detachments come to in hours, for as many minutes each as somebody believes. */
export default function Worth() {
  const [minutes, setMinutes] = useState(15);
  const hours = (FEWER * minutes) / 60;
  return (
    <Tile say="One square is one hour. The minutes are an assumption, nobody has measured them yet">
      <div className={r.worth}>
        <svg viewBox="0 0 520 300" role="img" aria-label={`Detachments in 2026, added up week by week: ${REAL}. At the rate of 2025 it would have been ${EXPECTED}`}>
          <path d={`M0 ${FOOT}H${WIDE}`} data-foot="" />
          <path d={`M${at(WOULD).join("L")}L${at(WERE).reverse().join("L")}Z`} data-gap="" />
          <path d={`M${at(WOULD).join("L")}`} />
          <path d={`M${at(WERE).join("L")}`} data-now="" />
          <text x={WIDE - 9} y={(y(EXPECTED) + y(REAL)) / 2 + 9} textAnchor="end" data-now="">
            {FEWER} fewer
          </text>
          <text x={WIDE + 12} y={y(EXPECTED) + 1}>
            {EXPECTED}
            <tspan x={WIDE + 12} dy="18">
              at the old rate
            </tspan>
          </text>
          <text x={WIDE + 12} y={y(REAL) + 1} data-now="">
            {REAL}
            <tspan x={WIDE + 12} dy="18">
              in 2026
            </tspan>
          </text>
          <text x="0" y={FOOT + 24}>
            December 2025
          </text>
          <text x={WIDE} y={FOOT + 24} textAnchor="end">
            December 2026
          </text>
        </svg>
        <div>
          <label>
            <span>If one detachment takes</span>
            <b>{minutes} minutes</b>
            <input type="range" min={5} max={30} step={5} value={minutes} onChange={(e) => setMinutes(+e.target.value)} style={{ "--share": (minutes - 5) / 25 } as CSSProperties} />
          </label>
          <p>
            <span>{FEWER} fewer of them are</span>
            <b>{Math.round(hours)} hours</b>
          </p>
          <div aria-hidden="true">
            {Array.from({ length: SQUARES }, (_, i) => (
              <i key={i} data-on={i < Math.round(hours) || undefined} style={{ transitionDelay: `${(i % 19) * 7}ms` }} />
            ))}
          </div>
        </div>
      </div>
    </Tile>
  );
}
