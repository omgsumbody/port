"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { q } from "@/components/case-study/pieces";
import { useBeat, useSeen, useStill } from "@/components/case-study/watch";
import d from "./drawings.module.css";
import { DARK } from "@/components/case-study/Drawing";

/*
 * The three arguments, each drawn as what was asked for on the left, and what was built instead on the right. They play by
 * themselves as long as they are on the screen. The two that go on and on are the ones that would have.
 */

const list = <T,>(many: number, make: (i: number) => T) => Array.from({ length: many }, (_, i) => make(i));
const Card = ({ ref, name, children }: { ref?: RefObject<HTMLDivElement | null>; name?: string; children: ReactNode }) => (
  <div ref={ref} className={d.card} aria-hidden="true">
    {name && <b>{name}</b>}
    {children}
  </div>
);

// ─── A tab for every department, or one that is copied to the rest ───

const DEPARTMENTS =
  "Engineering,Product,Sales,Design,Finance,Legal,Marketing,People,Support,Data,Security,Operations,Research,Payroll,Partnerships,Procurement,Compliance,Brand,Growth,Events,Facilities,Logistics,Analytics,Quality,Training,Recruiting,Treasury,Audit,Content,Community,Platform,Mobile,Infrastructure,Revenue,Accounts,Strategy,Risk,Insights,Field,IT".split(
    ",",
  );
const MANY = DEPARTMENTS.length;
const nth = (i: number) => ((i % MANY) + MANY) % MANY;
const wide = (i: number) => DEPARTMENTS[nth(i)].length * 6.9 + 28;
const EACH = 1100; // milliseconds a department takes, and then comes the next, and the next

export function Tabs() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref);
  const calm = useStill();
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!seen || calm) return;
    const timer = window.setInterval(() => setAt((i) => i + 1), EACH);
    return () => window.clearInterval(timer);
  }, [seen, calm]);

  // The one that is open stands at the left, and the others run past it. There are more than can be seen, so that the next one slides in as well.
  const tabs: { i: number; x: number }[] = [];
  let x = 14;
  for (let i = at; x < 570; x += wide(i), i++) tabs.push({ i, x });
  tabs.unshift({ i: at - 1, x: 14 - wide(at - 1) });
  return (
    <Card ref={ref}>
      <div className={d.tabs}>
        {tabs.map(({ i, x }) => (
          <span key={i} data-on={i === at || undefined} style={{ width: q(wide(i)), transform: `translateX(${q(x)})` }}>
            {DEPARTMENTS[nth(i)]}
          </span>
        ))}
      </div>
      <div className={d.sheet}>
        {[180, 240, 150, 210].map((w, row) => (
          <p key={row}>
            <i style={{ width: q(90) }} />
            <i key={at} className={d.filled} style={{ width: q(w), animationDelay: `${120 + row * 170}ms` }} />
          </p>
        ))}
        <span>
          Tab {nth(at) + 1} of {MANY}
        </span>
      </div>
    </Card>
  );
}

const COPYING = [1900, 260, 3000] as const; // one is set, the button is pressed, they all are
export function Copies() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref);
  const calm = useStill();
  const beat = useBeat(COPYING, seen && !calm);
  const done = calm || beat === 2;
  return (
    <Card ref={ref}>
      <div className={d.copies}>
        {list(MANY, (i) => (
          <i key={i} data-on={i === 0 || done || undefined} style={{ transitionDelay: done ? `${((i % 10) + Math.floor(i / 10)) * 45}ms` : "0ms" }} />
        ))}
      </div>
      <p className={d.does}>
        {done ? `Copied to ${MANY} departments` : "Engineering is set"}
        <span className={d.press} data-pressed={beat === 1 || undefined}>
          Copy to selected
        </span>
      </p>
    </Card>
  );
}

// ─── The records there were, and the same ones once there are rules ───

/** A value as it was found, where it lay and how crooked, and as it should have been. */
const RECORDS: [was: string, x: number, y: number, turn: number, is: string][] = [
  ["hugh jackman", 40, 30, -5, "Hugh Jackman"],
  ["Eng.", 214, 22, 7, "Engineering"],
  ["12/3/21", 322, 52, -6, "12 Mar 2021"],
  ["PATEL Raj ", 250, 76, 4, "Raj Patel"],
  ["sales dept", 24, 84, 6, "Sales"],
  ["2019-14-02", 136, 62, -3, "14 Feb 2019"],
  ["ana  falls??", 128, 118, 8, "Ana Falls"],
  ["design/UX", 308, 118, -7, "Design"],
  ["Jan ’22", 30, 138, -4, "3 Jan 2022"],
  ["leslie.fu@", 226, 154, -5, "Leslie Fu"],
  ["PRODUCT", 118, 178, 5, "Product"],
  ["n/a", 346, 180, 9, "7 Oct 2020"],
];
const COLUMNS = [24, 160, 292];

function Records({ tidy }: { tidy?: boolean }) {
  return RECORDS.map(([was, x, y, turn, is], i) => (
    <span
      key={was}
      className={d.record}
      data-tidy={tidy || undefined}
      style={{
        transform: tidy ? `translate(${q(COLUMNS[i % 3])}, ${q(65 + Math.floor(i / 3) * 36)})` : `translate(${q(x)}, ${q(y)}) rotate(${turn}deg)`,
        transitionDelay: `${i * 55}ms`,
      }}
    >
      <i style={{ animationDelay: `${-i * 0.7}s` }}>
        <span>{was}</span>
        <span>{is}</span>
      </i>
    </span>
  ));
}
export const Messy = () => (
  <Card>
    <Records />
  </Card>
);
export function Clean() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref, 0.7);
  const calm = useStill();
  const [tidy, setTidy] = useState(false);
  useEffect(() => {
    if (!seen) return;
    const timer = window.setTimeout(() => setTidy(true), 1100);
    return () => window.clearTimeout(timer);
  }, [seen]);
  const on = tidy || calm;
  return (
    <Card ref={ref}>
      <div className={d.heads} data-on={on || undefined}>
        {["Name", "Department", "Joined"].map((name, i) => (
          <b key={name} style={{ left: q(COLUMNS[i]) }}>
            {name}
          </b>
        ))}
        {list(4, (row) => (
          <i key={row} style={{ top: q(56 + row * 36) }} />
        ))}
      </div>
      <Records tidy={on} />
    </Card>
  );
}

// ─── A wizard that everybody wants to add something to, and the one that stayed as it was ───

const OPTIONS = [
  "Custom scoring weights",
  "Timeline overrides",
  "Just a few more options",
  "Rating settings",
  "Reviewer permissions",
  "Deliverables",
  "Peer nomination",
  "Reminders",
  "Calibration grid",
  "Exceptions",
  "Visibility",
  "One more thing",
];
const ROW = 33;
const ROOM = 4; // so many of them can be seen
const PILING = list(OPTIONS.length + 1, (i) => (i === OPTIONS.length ? 2400 : i < 3 ? 1100 : 620));

export function Creep() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref);
  const calm = useStill();
  const beat = useBeat(PILING, seen && !calm);
  const many = calm ? OPTIONS.length : beat;
  return (
    <Card ref={ref} name="Quick Wizard">
      <span className={d.count}>
        {many} {many === 1 ? "decision" : "decisions"}
      </span>
      <div className={d.pile}>
        <div style={{ transform: `translateY(${q(-Math.max(0, many - ROOM) * ROW)})` }}>
          {OPTIONS.map((option, i) => (
            <p key={option} data-on={i < many || undefined} style={{ height: q(ROW) }}>
              {option}
              <i data-off={i % 3 === 2 || undefined} />
            </p>
          ))}
        </div>
      </div>
    </Card>
  );
}
export const Wizard = () => (
  <Card name="Quick Wizard">
    <span className={d.count}>0 decisions</span>
    <div className={d.ready}>
      {["Review design", "Timelines", "Validation"].map((page) => (
        <p key={page}>
          <svg viewBox="0 0 20 20" fill="none">
            <circle cx={10} cy={10} r={10} fill={DARK} />
            <path d="M6 10.4l2.9 2.9 5.4-6" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {page}
        </p>
      ))}
    </div>
    <p className={d.does}>
      Everything is set
      <span className={d.press}>Launch the cycle</span>
    </p>
  </Card>
);
