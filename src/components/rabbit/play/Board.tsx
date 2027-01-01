"use client";

import { memo, useCallback, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Picks, Tile } from "@/components/case-study/pieces";
import { lay, type Block } from "../library";
import { MINIS } from "../minis";
import r from "../rabbit.module.css";
import { k } from "../ui";
import { useOnce } from "./once";

const [WIDE, HIGH, GAP] = [900, 520, 5];
const YEARS = [lay(2025, WIDE, HIGH), lay(2026, WIDE, HIGH)];

const Piece = memo(function Piece({ block, y: year, i, first, here, point }: { block: Block; y: number; i: number; first: number; here: boolean; point: (year: number, i: number) => void }) {
  const [n, setN] = useState(first);
  const { x, y, w, h, name, kind, says } = block;
  const drawn = w > 30 && h > 24; // the last few are used so rarely that there is no room for a drawing
  return (
    <button
      type="button"
      data-i={i}
      tabIndex={here ? 0 : -1}
      aria-label={`${name}: ${says}${drawn ? ". Try it" : ""}`}
      style={{ left: k(x), top: k(y), width: k(Math.max(1, w - GAP)), height: k(Math.max(1, h - GAP)), borderRadius: k(Math.min(8, w / 8)), "--late": `${Math.round(((x + y) / (WIDE + HIGH)) * 420)}ms` } as CSSProperties}
      onPointerEnter={() => point(year, i)}
      onFocus={() => point(year, i)}
      onClick={() => setN(n + 1)}
    >
      {drawn && (
        <svg viewBox="0 0 100 72" aria-hidden="true">
          {MINIS[kind](n)}
        </svg>
      )}
    </button>
  );
});

/** The whole library in one picture. Everything in it is drawn as big as it is used, and does something when it is pressed. */
export default function Board() {
  const [year, setYear] = useState(0);
  const [at, setAt] = useState([0, 0]);
  const box = useRef<HTMLDivElement>(null);
  const turn = useOnce(box, setYear, 1, true, 1900);
  const point = useCallback((of: number, i: number) => setAt((was) => was.map((one, y) => (y === of ? i : one))), []);
  const blocks = YEARS[year];
  const { name, says } = blocks[at[year]];

  const step = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = (at[year] + by + blocks.length) % blocks.length;
    box.current!.querySelector<HTMLElement>(`[data-year="${year}"] [data-i="${next}"]`)!.focus();
  };
  return (
    <Tile
      say={
        <>
          <b>{name}</b>, {says}
        </>
      }
      right={<Picks names={["2025", "2026"]} at={year} onPick={turn} />}
    >
      <div ref={box} className={r.board} data-own="" role="group" aria-label={`The ${blocks.length} components of ${2025 + year}, each as big as it is used`} onKeyDown={step}>
        {YEARS.map((all, y) => (
          <div key={y} data-year={y} data-off={y !== year || undefined} inert={y !== year}>
            {all.map((block, i) => (
              <Piece key={block.name} block={block} y={y} i={i} first={y === 0 ? all.slice(0, i).filter((one) => one.kind === block.kind).length : 0} here={i === at[y]} point={point} />
            ))}
          </div>
        ))}
      </div>
    </Tile>
  );
}
