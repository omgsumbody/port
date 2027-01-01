"use client";

import type { CSSProperties, ReactNode } from "react";
import { p } from "@/components/case-study/pieces";
import { useTyped } from "@/components/case-study/Summarize";
import { useAfter, useStill } from "@/components/case-study/watch";
import d from "./drawings.module.css";
import { DARK, LIGHT, MID, PALE, Pieces, twelve, type Look } from "@/components/case-study/Drawing";

/*
 * The same twelve pieces as in the goals, and what each of the six points is about. Every one starts as the way it was, and a
 * moment later does what the point says: a filter gathers people into Views, each View gets weights of its own, four pages are
 * filled in, settings that explain themselves are plugged in, the days of a cycle go by, and a typed sentence finds its setting.
 */

const HEIGHT = 200;
const at = (x: number, y: number, more?: CSSProperties): CSSProperties => ({ position: "absolute", left: p(x), top: p(y), ...more });

// 1. people, and the View each of them ends up in
const VIEWS = ["Engineering", "Product", "Sales"];
const CROWD = [[22, 66], [96, 52], [168, 84], [246, 58], [318, 76], [402, 54], [470, 82], [52, 124], [138, 140], [226, 122], [342, 136], [436, 130]];
const IN_VIEW = [0, 1, 2, 0, 2, 0, 1, 0, 2, 1, 0, 2];
const place = (i: number) => IN_VIEW.slice(0, i).filter((view) => view === IN_VIEW[i]).length;

// 2. how much each kind of review counts: first the same for everybody, then set for each View
const KINDS = ["Manager", "Self", "Peer", "Upward"];
const TONES = [DARK, "#8c8c8c", "#bdbdbd", "#e0e0e0"];
const SAME = [40, 30, 20, 10];
const OWN = [[60, 25, 5, 10], [25, 25, 40, 10], [35, 15, 15, 35]];
const weights = (all: number[][]) =>
  twelve((i) => {
    const [row, kind] = [Math.floor(i / 4), i % 4];
    const before = all[row].slice(0, kind).reduce((sum, n) => sum + n, 0);
    return { x: 104 + before * 4.16, y: 42 + row * 54, w: all[row][kind] * 4.16 - 3, h: 30, round: 5, is: TONES[kind] };
  });

// 3. the four pages, and three things to do on each
const PAGES = ["Review design", "Timelines", "Validation", "Summary"];
const thing = (i: number) => ({ x: 14 + Math.floor(i / 3) * 136, y: 28 + (i % 3) * 38 });
const pages = (is: string) => twelve((i) => ({ ...thing(i), w: 20, h: 20, round: 10, is }));

// 4. settings as they are called and explained in the product
const SETTINGS = [
  ["Reviewers", "Select participant roles for this Review Cycle"],
  ["Elements", "Set your Review Criteria and pick Templates"],
  ["Calibration", "Set reporting style for performance at Cycle’s end"],
  ["Share Results", "Set how the Performance Snapshot reaches employees"],
];
const ICONS = [
  "M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20c0-4 3-6.5 7-6.5 1.2 0 2.3.2 3.2.6M18 14.5v5M15.5 17h5",
  "M3.5 18V6.5A1.5 1.5 0 0 1 5 5h4.2l2.3 2.5H19A1.5 1.5 0 0 1 20.5 9v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18ZM12 11v5M9.5 13.5h5",
  "M4.5 4.5h6v15h-6zM13.5 4.5h6v6h-6zM13.5 13.5h6v6h-6z",
  "M8.5 5.5H6A1.5 1.5 0 0 0 4.5 7v12A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5V7A1.5 1.5 0 0 0 18 5.5h-2.5M8.5 3.5h7v4h-7zM8.5 12.5h7M8.5 16h7",
];
const settings = (on: boolean) =>
  twelve((i): Look => {
    const [row, what] = [Math.floor(i / 3), i % 3];
    const y = 6 + row * 50;
    if (what === 0) return { x: 0, y, w: 38, h: 38, round: 9, is: on ? DARK : LIGHT };
    if (what === 1) return { x: 480, y: y + 8, w: 38, h: 22, round: 11, is: on ? DARK : LIGHT };
    return { x: on ? 499 : 483, y: y + 11, w: 16, h: 16, round: 8, is: "#ffffff" };
  });

// 5. the cycle in the product's own timeline: what is done from which to which day of April, and four reminders
const CYCLE: [string, number, number][] = [
  ["Peer Nomination", 1, 6],
  ["Peer Review", 3, 8],
  ["Self Review", 7, 12],
  ["Upward Review", 11, 16],
  ["Manager Review", 14, 19],
  ["Calibration", 19, 23],
  ["Publish", 22, 26],
];
const REMINDERS = [7, 11, 14, 18];
const DAY = 20;
const GO_BY = 2600; // milliseconds
const timeline = (over: boolean) =>
  twelve((i): Look => {
    if (i < 7) return { x: (CYCLE[i][1] - 1) * DAY, y: 28 + i * 25, w: (CYCLE[i][2] - CYCLE[i][1] + 1) * DAY, h: 21, round: 6, is: over ? "#cfcfcf" : PALE };
    if (i < 11) return { x: (REMINDERS[i - 7] - 1) * DAY, y: 14, w: 7, h: 7, round: 1.5, is: over ? DARK : MID, turn: 45 };
    return { x: over ? 26 * DAY - 5 : -4, y: 13, w: 9, h: 9, round: 4.5, is: DARK };
  });

// 6. a wall of settings, and the one that was meant
const ASKED = "hide peer names from managers in Q4";
const MEANT = 5;
const wall = (found: boolean) =>
  twelve((i): Look => {
    if (found && i === MEANT) return { x: 60, y: 88, w: 400, h: 74, round: 12, is: DARK, top: true };
    return { x: (i % 4) * 133, y: 62 + Math.floor(i / 4) * 47, w: 121, h: 35, round: 8, is: PALE, seen: found ? 0.55 : 1 };
  });

const WAS: Look[][] = [
  CROWD.map(([x, y]) => ({ x, y, w: 28, h: 28, round: 14, is: MID })),
  weights([SAME, SAME, SAME]),
  pages("#cfcfcf"),
  settings(false),
  timeline(false),
  wall(false),
];
const IS: Look[][] = [
  twelve((i) => ({
    x: IN_VIEW[i] * 180 + 16 + (place(i) % 3) * 38,
    y: 92 + Math.floor(place(i) / 3) * 38,
    w: 28,
    h: 28,
    round: 14,
    is: [DARK, "#8c8c8c", "#bdbdbd"][IN_VIEW[i]],
  })),
  weights(OWN),
  pages(DARK),
  settings(true),
  timeline(true),
  wall(true),
];

/** When a piece starts to do what the point says. */
const starts = (point: number, i: number) => {
  if (point === 2) return i * 130;
  if (point === 3) return Math.floor(i / 3) * 260;
  if (point === 4 && i < 7) return ((CYCLE[i][2] - 1) / 26) * GO_BY;
  if (point === 4 && i < 11) return ((REMINDERS[i - 7] - 1) / 26) * GO_BY;
  return point === 4 ? 0 : i * 22;
};

function With({ on, over, children }: { on: boolean; /** It lies on the pieces. */ over?: boolean; children: ReactNode }) {
  return (
    <div className={`${d.with} ${d.label}`} data-on={on || undefined} style={{ zIndex: over ? 2 : undefined }}>
      {children}
    </div>
  );
}

export default function Solutions({ at: point }: { at: number }) {
  const calm = useStill();
  const done = useAfter(point, 950) || calm;
  const { typed, typing } = useTyped(ASKED, point === 5, 26);
  const found = useAfter(point, 1900) || calm;
  const on = point === 5 ? found : done;
  return (
    <div className={d.board} style={{ height: p(HEIGHT) }}>
      <With on={point === 0}>
        <div style={at(0, 0, { display: "flex", gap: p(6) })}>
          {["Names & teams", "Level", "Function", "Location", "Goals", "Reviews"].map((name) => (
            <span key={name} className={d.pill} data-on={(name === "Function" && on) || undefined}>
              {name}
            </span>
          ))}
        </div>
        {VIEWS.map((view, i) => (
          <div key={view} className={d.group} data-on={on || undefined} style={{ left: p(i * 180), top: p(46), width: p(160), height: p(150) }}>
            <b style={at(16, 14)}>{view}</b>
          </div>
        ))}
      </With>
      <With on={point === 2}>
        {PAGES.map((page, i) => (
          <div key={page}>
            <div className={d.group} data-on="" style={{ left: p(i * 136), top: p(10), width: p(112), height: p(132) }} />
            <span style={at(i * 136, 156)}>{page}</span>
          </div>
        ))}
        <svg viewBox={`0 0 520 ${HEIGHT}`} className="absolute inset-0" fill="rgb(0 0 0 / .15)">
          {twelve((i) => (
            <rect key={i} x={thing(i).x + 30} y={thing(i).y + 7.5} width={[54, 40, 48][(i + Math.floor(i / 3)) % 3]} height={5} rx={2.5} />
          ))}
        </svg>
      </With>

      <Pieces looks={(on ? IS : WAS)[point]} after={(i) => (on ? starts(point, i) : i * 12)} />

      <With over on={point === 1}>
        <div style={at(104, 6, { display: "flex", gap: p(22) })}>
          {KINDS.map((kind, i) => (
            <span key={kind} style={{ display: "flex", alignItems: "center", gap: p(7) }}>
              <i style={{ width: p(10), height: p(10), borderRadius: p(3), background: TONES[i] }} />
              {kind}
            </span>
          ))}
        </div>
        {VIEWS.map((view, i) => (
          <b key={view} style={at(0, 48 + i * 54)}>
            {view}
          </b>
        ))}
      </With>
      <With over on={point === 2}>
        <svg viewBox={`0 0 520 ${HEIGHT}`} className="absolute inset-0" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          {twelve((i) => (
            <path
              key={i}
              d={`M${thing(i).x + 6} ${thing(i).y + 10.4}l2.9 2.9 5.4-6`}
              style={{ opacity: on ? 1 : 0, transition: `opacity .2s ease-out ${on ? starts(2, i) + 150 : 0}ms` }}
            />
          ))}
        </svg>
      </With>
      <With over on={point === 3}>
        {SETTINGS.map(([name, says], i) => (
          <div key={name} style={at(54, 7 + i * 50)}>
            <b className="block">{name}</b>
            <span className="block">{says}</span>
          </div>
        ))}
        <svg viewBox={`0 0 520 ${HEIGHT}`} className="absolute inset-0" fill="none" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          {ICONS.map((icon, i) => (
            <path key={i} d={icon} transform={`translate(7 ${13 + i * 50})`} />
          ))}
        </svg>
      </With>
      <With over on={point === 4}>
        {[1, 6, 11, 16, 21, 26].map((day) => (
          <span key={day} style={at((day - 1) * DAY, -8, { opacity: 0.8 })}>
            {day === 1 ? "April 1" : day}
          </span>
        ))}
        {CYCLE.map(([name, from], i) => (
          <span key={name} style={at((from - 1) * DAY + 8, 29.5 + i * 25, { color: "rgb(0 0 0 / .85)" })}>
            {name}
          </span>
        ))}
        <i
          className={d.today}
          style={{
            height: p(178),
            transform: `translate(${p(on ? 26 * DAY - 1 : 0)}, ${p(22)})`,
            transition: on ? `transform ${GO_BY}ms linear` : "none",
          }}
        />
      </With>
      <With over on={point === 5}>
        <div className={d.field} style={{ left: 0, top: 0, width: p(520), height: p(42), padding: `0 ${p(16)}` }}>
          <svg width={p(15)} height={p(15)} viewBox="0 0 24 24" fill="none" stroke="rgb(0 0 0 / .55)" strokeWidth={2.4} strokeLinecap="round" style={{ width: p(15), height: p(15) }}>
            <path d="M16.5 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15.5 15.5 21 21" />
          </svg>
          <span>
            {typed}
            {typing && "|"}
          </span>
        </div>
        <div style={at(82, 106, { color: "#fff", opacity: on ? 1 : 0, transition: on ? "opacity .3s ease-out .4s" : "none" })}>
          <span className="block" style={{ opacity: 0.65 }}>
            Peer feedback names
          </span>
          <span className="block" style={{ fontWeight: 500 }}>
            <s style={{ opacity: 0.65 }}>Visible to managers</s> → Hidden from managers
          </span>
        </div>
      </With>
    </div>
  );
}
