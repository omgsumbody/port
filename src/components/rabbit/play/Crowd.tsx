"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Picks, Tile } from "@/components/case-study/pieces";
import { V1, V2 } from "../numbers";
import r from "../rabbit.module.css";
import { read } from "../ui";
import { useOnce } from "./once";

const [WIDE, HIGH, SIDE, ACROSS] = [128, 178, 22, 5];
/** Everybody stands in the column with their number of teams, five next to each other. */
const stand = (library: (readonly [string, number, number, ...number[]])[]) => {
  const full = [0, 0, 0, 0, 0, 0, 0, 0];
  return library.map(([name, , teams]) => {
    const i = full[teams]++;
    return { name, teams, x: (teams - 1) * WIDE + 21 + (i % ACROSS) * SIDE, y: HIGH - 12 - Math.floor(i / ACROSS) * SIDE };
  });
};
const YEARS = [stand(V1), stand(V2)];

/** How many teams use each component. Every dot is one of them. */
export default function Crowd() {
  const [year, setYear] = useState(0);
  const [at, setAt] = useState(0);
  const [here, setHere] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const turn = useOnce(box, setYear, 1, true, 1400);
  const all = YEARS[year];
  const { name, teams } = all[Math.min(at, all.length - 1)];
  const everywhere = all.filter((one) => one.teams === 7).length;

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const seen = e.currentTarget.getBoundingClientRect();
    const [x, y] = [((e.clientX - seen.left) / seen.width) * WIDE * 7, ((e.clientY - seen.top) / seen.height) * (HIGH + 30)];
    let [near, far] = [-1, SIDE];
    all.forEach((one, i) => {
      const away = Math.hypot(one.x - x, one.y - y);
      if (away < far) [near, far] = [i, away];
    });
    setHere(near >= 0);
    if (near >= 0) setAt(near);
  };
  const says = `${name}, used by ${teams === 1 ? "one team" : teams === 7 ? "all seven teams" : `${teams} teams`} in ${2025 + year}`;
  return (
    <Tile
      say={
        here ? (
          <>
            <b>{name}</b>
            {says.slice(name.length)}
          </>
        ) : (
          `${everywhere || "None"} of the ${all.length} components of ${2025 + year} ${everywhere ? "are" : "is"} used by all seven teams`
        )
      }
      right={<Picks names={["2025", "2026"]} at={year} onPick={turn} />}
    >
      <div
        ref={box}
        className={r.crowd}
        onFocus={() => setHere(true)}
        onBlur={() => setHere(false)}
        {...read("How many teams use each component", all.length, Math.min(at, all.length - 1), says, (to) => {
          setHere(true);
          setAt(to);
        })}
      >
        <svg viewBox={`0 0 ${WIDE * 7} ${HIGH + 30}`} aria-hidden="true" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setHere(false)}>
          {V1.map((_, i) => {
            const dot = YEARS[year][i];
            const { x, y } = dot ?? { ...YEARS[0][i], x: YEARS[0][i].x + 40 };
            return <circle key={i} r="8.5" data-off={!dot || undefined} data-all={dot?.teams === 7 || undefined} data-on={(here && i === at) || undefined} style={{ transform: `translate(${x}px, ${y}px)`, transitionDelay: `${(i % 24) * 12}ms` }} />;
          })}
          <path d={`M0 ${HIGH + 3}H${WIDE * 7}`} />
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <text key={n} x={(n - 0.5) * WIDE + 1} y={HIGH + 23}>
              {n === 1 ? "1 team" : `${n} teams`}
            </text>
          ))}
        </svg>
      </div>
    </Tile>
  );
}
