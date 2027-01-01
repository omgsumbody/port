"use client";

import { useRef } from "react";
import { useBeat, useSeen, useStill } from "@/components/case-study/watch";
import { many } from "@/components/case-study/Drawing";
import { cx } from "@/components/case-study/pieces";
import d from "./drawings.module.css";

const LOOKS = [1700, 1200, 1500, 1200] as const; // milliseconds on the review, then somewhere else
const bar = (top: number, left: number, width: number, more: { dark?: boolean; goes?: string; empty?: boolean } = {}) => (
  <i
    key={`${top}-${left}`}
    data-dark={more.dark || undefined}
    data-goes={more.goes}
    data-empty={more.empty || undefined}
    style={{ top: `calc(var(--p) * ${top})`, left: `${left}%`, width: `${width}%` }}
  />
);

/** What managers did in the recordings, in the five places they got stuck in. */
export default function Recording({ at }: { at: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, still] = [useSeen(ref), useStill()];
  const beat = useBeat(LOOKS, at === 0 && seen && !still);
  const tab = at === 0 ? [0, 1, 0, 2][beat] : 0;
  return (
    <div ref={ref} className={cx(d.record, d.label)}>
      <div className={d.tabs}>
        {many(3, (i) => (
          <i key={i} data-on={i === tab || undefined} />
        ))}
      </div>
      <div className={d.write}>
        <div data-on={(at === 0 && tab === 0) || undefined}>{[bar(0, 0, 92, { dark: true }), bar(22, 0, 46, { dark: true })]}</div>
        <div data-on={tab > 0 || undefined}>{many(4, (i) => [bar(i * 22, 0, 16), bar(i * 22, 20, [62, 48, 70, 40][i])])}</div>
        <div data-on={at === 1 || undefined}>{bar(0, 0, 92, { dark: true, goes: "line" })}</div>
        <div data-on={at === 2 || undefined}>
          <p className={d.said}>Good work overall.</p>
          <span className={d.nextup}>Next Goal</span>
        </div>
        <div data-on={at === 3 || undefined}>{[bar(0, 0, 92), bar(22, 0, 30), bar(22, 33, 56, { dark: true, goes: "words" }), bar(44, 0, 64)]}</div>
        <div data-on={at === 4 || undefined}>{[bar(0, 0, 92, { dark: true }), bar(22, 0, 84, { dark: true }), bar(44, 0, 58, { dark: true }), bar(66, 0, 70, { empty: true })]}</div>
      </div>
    </div>
  );
}
