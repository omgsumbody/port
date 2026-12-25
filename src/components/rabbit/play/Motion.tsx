"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Picks, Tile } from "@/components/case-study/pieces";
import { still } from "@/components/case-study/watch";
import r from "../rabbit.module.css";
import { Icon } from "../ui";

type Way = { ms: number; curve: [number, number, number, number]; says: string };
const EVEN: Way["curve"] = [0.4, 0, 0.2, 1];
const COMPONENTS: { name: string; there: Way; back?: Way }[] = [
  { name: "Drawer", there: { ms: 225, curve: [0, 0, 0.2, 1], says: "Comes in fast and lands softly" }, back: { ms: 195, curve: [0.4, 0, 0.6, 1], says: "Leaves a little quicker than it came" } },
  { name: "Tabs", there: { ms: 300, curve: EVEN, says: "The line slides to the tab that was pressed" } },
  { name: "Switch", there: { ms: 150, curve: EVEN, says: "Small things are the quickest" } },
  { name: "Button", there: { ms: 250, curve: EVEN, says: "Only the colour changes" } },
];
const SLOW = 6;
const SIDE = 180; // of the curve

export default function Motion() {
  const [at, setAt] = useState(0);
  const [on, setOn] = useState(false);
  const [left, setLeft] = useState(false); // whether it went back the last time it moved
  const [slow, setSlow] = useState(false);
  const acrossRef = useRef<SVGGElement>(null);
  const upRef = useRef<SVGCircleElement>(null);
  const { name, there, back } = COMPONENTS[at];
  const way = left && back ? back : there;
  const bezier = (one: Way) => `cubic-bezier(${one.curve.join(", ")})`;
  const [a, b, c, d] = way.curve.map((n) => n * SIDE);

  const play = () => {
    const next = !on && back ? there : (back ?? there);
    setOn(!on);
    setLeft(on);
    if (still()) return;
    const duration = next.ms * (slow ? SLOW : 1);
    acrossRef.current!.animate([{ transform: "translateX(0px)" }, { transform: `translateX(${SIDE}px)` }], { duration, fill: "forwards" });
    upRef.current!.animate([{ transform: "translateY(0px)" }, { transform: `translateY(${-SIDE}px)` }], { duration, easing: bezier(next), fill: "forwards" });
  };
  const pick = (i: number) => {
    setAt(i);
    setOn(false);
    setLeft(false);
  };
  const time = { "--time": `${way.ms * (slow ? SLOW : 1)}ms`, "--curve": bezier(way) } as CSSProperties;

  return (
    <Tile say={way.says} right={<Picks names={["Real speed", `${SLOW} times slower`]} at={slow ? 1 : 0} onPick={(i) => setSlow(i === 1)} />}>
      <div className={r.motion} data-own="">
        <div>
          <div className={r.pickPart} role="group" aria-label="Which component">
            {COMPONENTS.map((one, i) => (
              <button key={one.name} type="button" aria-pressed={i === at} onClick={() => pick(i)}>
                {one.name}
              </button>
            ))}
          </div>
          <div key={at} className={r.moves} style={time} data-on={on || undefined}>
            {name === "Drawer" && (
              <>
                <button type="button" className={r.btn} data-main="" onClick={play}>
                  {on ? "Close the drawer" : "Open the drawer"}
                </button>
                <div className={r.panel} aria-hidden="true">
                  <b>
                    Calibration <Icon is="close" size={16} />
                  </b>
                  {[80, 60, 72, 48].map((wide) => (
                    <span key={wide} className={r.bar} style={{ width: `${wide}%` }} />
                  ))}
                </div>
              </>
            )}
            {name === "Tabs" && (
              <div className={r.twoTabs}>
                {["Manage", "Insights"].map((tab, i) => (
                  <button key={tab} type="button" aria-pressed={on === (i === 1)} onClick={() => on !== (i === 1) && play()}>
                    {tab}
                  </button>
                ))}
                <i />
              </div>
            )}
            {name === "Switch" && (
              <button type="button" role="switch" aria-checked={on} aria-label="A switch" className={r.switch} onClick={play}>
                <i />
              </button>
            )}
            {name === "Button" && (
              <button type="button" className={r.btn} data-main="" data-turns="" onPointerEnter={() => !on && play()} onPointerLeave={() => on && play()} onClick={(e) => e.detail === 0 && play()}>
                Point at me
              </button>
            )}
          </div>
        </div>
        <div className={r.curve}>
          <svg viewBox={`-8 -8 ${SIDE + 16} ${SIDE + 16}`} role="img" aria-label="How far it has got, from the start to the end">
            <path d={`M0 ${SIDE}H${SIDE}V0`} stroke="#DADADA" />
            <path d={`M0 ${SIDE}C${a} ${SIDE - b} ${c} ${SIDE - d} ${SIDE} 0`} stroke="#474747" strokeWidth="2.500" strokeLinecap="round" />
            <g ref={acrossRef}>
              <circle ref={upRef} cx="0" cy={SIDE} r="6" />
            </g>
          </svg>
          <dl>
            <dt>Duration</dt>
            <dd>{way.ms} ms</dd>
            <dt>Easing</dt>
            <dd>{way.curve.join(", ")}</dd>
          </dl>
        </div>
      </div>
    </Tile>
  );
}
