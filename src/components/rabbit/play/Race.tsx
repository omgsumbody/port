"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import s from "@/components/case-study/case.module.css";
import { Tile } from "@/components/case-study/pieces";
import { still } from "@/components/case-study/watch";
import { bar, BLUE, box, chip, edge, face, GREY, INK, lens, LINE, line, more, SOFT, tick, TONES, word } from "../minis";
import r from "../rabbit.module.css";
import { useOnce } from "./once";

type Piece = { name: string; at: [x: number, y: number, w: number, h: number]; draw: ReactNode };
const PEOPLE = [["Maya Rao", 0], ["Tom Berg", 1], ["Ines Costa", 3], ["Ravi Nair", 0]] as const;

const search: Piece = { name: "Search Bar", at: [0, 0, 190, 30], draw: <>{box(0, 0, 190, 30, SOFT, 5)}{lens(17, 14, 4.6)}{word(33, 19.6, "Search", 12.5, "#8A8F98", 400)}</> };
const status: Piece = { name: "Dropdown Button", at: [296, 0, 104, 30], draw: <>{edge(296, 0.5, 103.5, 29, LINE, 5)}{word(310, 19.6, "Status", 12.5, INK, 500)}{line("M380 13.5l4 4 4-4")}</> };
const head: Piece = { name: "Table / Header", at: [0, 42, 400, 28], draw: <>{box(0, 42, 400, 28, SOFT, 4)}{tick(10, 49, 14, false)}{word(78, 60.5, "Name", 12)}{word(206, 60.5, "Status", 12)}</> };
const row = (i: number): Piece[] => {
  const y = 72 + i * 45;
  return [
    { name: "Check Box", at: [6, y + 11, 22, 22], draw: tick(10, y + 15, 14, i === 1) },
    { name: "Avatar", at: [36, y + 7, 30, 30], draw: face(51, y + 22, 13) },
    { name: "List", at: [74, y + 5, 112, 34], draw: <>{word(78, y + 19, PEOPLE[i][0], 12.5)}{bar(78, y + 26, [64, 50, 72, 56][i], LINE, 4.5)}{line(`M0 ${y + 45}H400`, LINE, 0.9)}</> },
    { name: "Tags", at: [202, y + 8, 70, 28], draw: chip(206, y + 11, 60, 22, TONES[PEOPLE[i][1]]) },
    { name: "Button / RowButton", at: [286, y + 7, 74, 30], draw: <>{edge(290, y + 10, 66, 24, BLUE, 4)}{word(323, y + 26.3, "Review", 12, BLUE, 600, "middle")}</> },
    { name: "Button / RowOverflow", at: [370, y + 7, 26, 30], draw: more(383, y + 22, 5, 1.6) },
  ];
};
const pages: Piece = { name: "Pagination", at: [140, 262, 120, 26], draw: <>{line("M152 271l-4 4.5 4 4.5M248 271l4 4.5-4 4.5")}{box(166, 264, 22, 22, "#E6F1FD", 5)}{["1", "2", "3"].map((n, i) => <g key={n}>{word(177 + i * 23, 279.6, n, 12, i ? GREY : BLUE, 600, "middle")}</g>)}</> };
const one = (name: string, at: Piece["at"], of: Piece[]): Piece => ({ name, at, draw: of.map((part) => <g key={part.name}>{part.draw}</g>) });

const ROWS = [0, 1, 2, 3];
const LIBRARIES = [
  { year: 2025, made: "molecules", pieces: [search, status, head, ...ROWS.flatMap(row), pages] },
  { year: 2026, made: "organisms", pieces: [one("Data Table / Header + Filter Bar", [0, 0, 400, 70], [search, status, head]), ...ROWS.map((i) => one("Data Table / Row", [0, 73 + i * 45, 400, 43], row(i))), pages] },
];
const MOST = LIBRARIES[0].pieces.length;

/** The same table, put together from the components of either year. Each beat is one insertion. */
export default function Race() {
  const [step, setStep] = useState(0);
  const [runs, setRuns] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  /** With reduced motion the tables are there right away, and only a press puts them together. */
  const start = useCallback((pressed: boolean) => {
    const done = still() && !pressed;
    setStep(done ? MOST : 0);
    setRuns(!done);
  }, []);
  const again = useOnce(box, start, false, true, 350);
  useEffect(() => {
    if (!runs) return;
    const beat = setInterval(() => setStep((was) => Math.min(MOST, was + 1)), 250);
    return () => clearInterval(beat);
  }, [runs]);
  if (runs && step === MOST) setRuns(false);

  return (
    <Tile
      say="The same table, one insertion at a time"
      right={
        <button type="button" className={s.tool} onClick={() => again(true)}>
          Build it again
        </button>
      }
    >
      <div ref={box} className={r.race}>
        {LIBRARIES.map(({ year, made, pieces }) => {
          const at = Math.min(step, pieces.length);
          return (
            <div key={year}>
              <svg viewBox="-2 -2 404 292" role="img" aria-label={`A table of four people, made from ${pieces.length} instances of the ${made} of ${year}`}>
                {pieces.map(({ name, at: [x, y, w, h], draw }, i) => (
                  <g key={i} data-in={i < step || undefined}>
                    <rect x={x} y={y} width={w} height={h} rx="5" />
                    {draw}
                    <title>{name}</title>
                  </g>
                ))}
              </svg>
              <p>
                <b>{at}</b>
                <span>
                  {at === 1 ? "insertion" : "insertions"} with the {made} of {year}
                  <small>{at === 0 ? " " : at === pieces.length ? "Done" : pieces[at - 1].name}</small>
                </span>
              </p>
            </div>
          );
        })}
      </div>
    </Tile>
  );
}
