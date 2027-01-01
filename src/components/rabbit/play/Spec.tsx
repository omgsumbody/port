"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { DragIcon } from "@/components/case-study/icons";
import { Picks, Tile } from "@/components/case-study/pieces";
import { VARIANTS } from "../numbers";
import r from "../rabbit.module.css";
import { useOnce } from "./once";

// How wide and how high each size is drawn. What they are called and how often they were inserted comes from the library.
const SIZES = [
  { name: "SM", says: "SM", wide: 236, high: 136 },
  { name: "MD", says: "MD, with a trend", wide: 344, high: 192 },
  { name: "LG", says: "LG, with a line", wide: 624, high: 244 },
].map((one) => ({ ...one, variant: VARIANTS["KPI Metric Card"].find(([variant]) => variant.startsWith(`Size=${one.name}`))! }));
const [LEAST, MOST] = [204, 690];
const WIDE = 1000; // so many --k the tile is wide
const near = (wide: number) => SIZES.reduce((best, one, i) => (Math.abs(one.wide - wide) < Math.abs(SIZES[best].wide - wide) ? i : best), 0);
/** Between two sizes it is as high as it is wide in proportion. */
const highAt = (wide: number) => {
  const i = wide < SIZES[1].wide ? 0 : 1;
  const [a, b] = [SIZES[i], SIZES[i + 1]];
  return a.high + ((b.high - a.high) * (wide - a.wide)) / (b.wide - a.wide);
};

/** The KPI card has three sizes. Its edge can be pulled anywhere, and lets go only at one of the three. */
export default function Spec() {
  const [wide, setWide] = useState(SIZES[0].wide);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const at = near(wide);
  const { name, says, variant } = SIZES[at];
  const go = useOnce(box, (i: number) => setWide(SIZES[i].wide), 1, true, 900);

  const pull = (e: PointerEvent) => {
    if (!held) return;
    const to = ((e.clientX - card.current!.getBoundingClientRect().left) / box.current!.offsetWidth) * WIDE;
    setWide(Math.max(LEAST, Math.min(MOST, to)));
  };
  const letGo = () => {
    if (!held) return;
    setHeld(false);
    go(at);
  };
  const step = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(Math.max(0, Math.min(2, at + by)));
  };
  return (
    <Tile
      say={
        <>
          <b>KPI card, {says}</b>, inserted {variant[1]} times in 2026. Pull its edge
        </>
      }
      right={<Picks names={SIZES.map((one) => one.name)} at={at} onPick={go} />}
    >
      <div ref={box} className={r.spec} data-own="" data-held={held || undefined} style={{ "--wide": wide, "--high": highAt(wide) } as CSSProperties}>
        <div>
          <div ref={card} data-at={at}>
            <div aria-hidden="true">
              <span>Reviews done</span>
              <b>78%</b>
              <em>+4% this week</em>
              <svg viewBox="0 0 250 96" fill="none" stroke="#1565BC" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 84l35-16 35 7 35-28 35 6 35-24 35 9 34-31" />
              </svg>
            </div>
            <button
              type="button"
              role="slider"
              aria-label="Size of the card"
              aria-valuemin={1}
              aria-valuemax={3}
              aria-valuenow={at + 1}
              aria-valuetext={says}
              onKeyDown={step}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                go(at);
                setHeld(true);
              }}
              onPointerMove={pull}
              onPointerUp={letGo}
              onPointerCancel={letGo}
            >
              <DragIcon />
            </button>
            <p>{held ? `Snaps to ${name}` : at === 1 ? "card/padding/md" : variant[0]}</p>
          </div>
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
    </Tile>
  );
}
