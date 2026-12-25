"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { DragIcon } from "@/components/case-study/icons";
import { Picks, Tile } from "@/components/case-study/pieces";
import { VARIANTS } from "../numbers";
import r from "../rabbit.module.css";
import { Icon } from "../ui";
import { useOnce } from "./once";

const SIZES = [["SM", 400], ["MD", 560], ["LG", 720]] as const;
const SCREEN = 1280; // so many pixels of the design go into the tile
const USES = Object.fromEntries(VARIANTS["Drawer / Detail Panel"].map(([name, uses]) => [name.slice(6, 8), uses]));
const near = (wide: number) => SIZES.reduce((best, [, one], i) => (Math.abs(one - wide) < Math.abs(SIZES[best][1] - wide) ? i : best), 0);

/** The drawer has three widths. Its edge can be pulled anywhere, and lets go only at one of the three. */
export default function Spec() {
  const [wide, setWide] = useState<number>(560);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const at = near(wide);
  const [name, exact] = SIZES[at];
  const go = useOnce(box, (i: number) => setWide(SIZES[i][1]), 2, true, 900);

  const pull = (e: PointerEvent) => {
    if (!held) return;
    const seen = box.current!.getBoundingClientRect();
    setWide(Math.max(340, Math.min(800, ((seen.right - e.clientX) / seen.width) * SCREEN)));
  };
  const letGo = () => {
    if (!held) return;
    setHeld(false);
    go(at);
  };
  const step = (e: KeyboardEvent) => {
    const by = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(Math.max(0, Math.min(2, at + by)));
  };
  return (
    <Tile
      say={
        <>
          <b>
            {name}, {exact} px
          </b>
          , inserted {USES[name]} times in 2026. Pull its edge
        </>
      }
      right={<Picks names={SIZES.map(([one]) => one)} at={at} onPick={go} />}
    >
      <div ref={box} className={r.spec} data-own="" data-held={held || undefined} style={{ "--wide": wide / SCREEN } as CSSProperties}>
        <div aria-hidden="true">
          {[34, 62, 48, 70, 40, 56].map((share) => (
            <i key={share} style={{ width: `${share}%` }} />
          ))}
        </div>
        <div>
          <button
            type="button"
            role="slider"
            aria-label="Width of the drawer"
            aria-valuemin={400}
            aria-valuemax={720}
            aria-valuenow={exact}
            aria-valuetext={`${name}, ${exact} pixels`}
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
          <p>
            <b>{held ? `${Math.round(wide)} px` : at === 1 ? "drawer/width/md" : `Width=${name}`}</b>
            <span>{held ? `Snaps to ${name}` : `${exact} px`}</span>
          </p>
          <div aria-hidden="true" data-at={at}>
            <h4>
              New review cycle <Icon is="close" size={18} />
            </h4>
            {["Name", "Who takes part", "First day", "Last day"].map((says, i) => (
              <span key={says}>
                {says}
                <i>{["Mid-year review", "Everyone in Design", "3 May", "21 May"][i]}</i>
              </span>
            ))}
            <footer>
              <em>Cancel</em>
              <em>Start</em>
            </footer>
          </div>
        </div>
      </div>
    </Tile>
  );
}
