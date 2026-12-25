"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Picks, Tile } from "@/components/case-study/pieces";
import { LAYERS } from "../numbers";
import r from "../rabbit.module.css";
import { count, k, read } from "../ui";
import { useOnce } from "./once";

const ALL = LAYERS.flatMap(({ name, items }) => items.map((item) => ({ layer: name, item })));
const sum = (items: (typeof LAYERS)[number]["items"], year: number) => items.reduce((all, item) => all + (item[year + 1] as number), 0);
const UNIT = 652 / Math.max(...LAYERS.flatMap(({ items }) => [sum(items, 0), sum(items, 1)]));
const START = ALL.findIndex(({ item }) => item[0] === "button/bg/primary");

/** Every style and every variable, as long as it was applied often. */
export default function Layers() {
  const [year, setYear] = useState(0);
  const [at, setAt] = useState(START);
  const box = useRef<HTMLDivElement>(null);
  const turn = useOnce(box, setYear, 1, true, 1300);
  const [name, before, after] = ALL[at].item;
  const [now, other] = year ? [after, before] : [before, after];
  const says = `applied ${count(now)} times in ${2025 + year}, and ${count(other)} times in ${2026 - year}`;
  const point = (e: PointerEvent) => {
    const i = (e.target as HTMLElement).dataset.i;
    if (i) setAt(+i);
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
      <div ref={box} className={r.layers} onPointerOver={point} onPointerDown={point} onPointerLeave={() => setAt(START)} {...read("All styles and variables", ALL.length, at, `${ALL[at].layer}: ${name}, ${says}`, setAt)}>
        {LAYERS.map(({ group, name: layer, items }, l) => (
          <div key={layer} data-first={(l > 0 && group !== LAYERS[l - 1].group) || undefined}>
            <span>{layer}</span>
            {items.map((item) => {
              const i = ALL.findIndex((one) => one.item === item);
              const uses = item[year + 1] as number;
              const [wide, gap] = [uses * UNIT, Math.min(1.6, uses * UNIT * 0.3)];
              return <i key={item[0]} data-i={i} data-on={i === at || undefined} style={{ width: k(wide - gap), marginRight: k(gap) }} />;
            })}
            <b>{count(sum(items, year))}</b>
          </div>
        ))}
      </div>
    </Tile>
  );
}
