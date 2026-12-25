"use client";

import { useEffect, useRef, useState } from "react";
import s from "@/components/case-study/case.module.css";
import { Tile } from "@/components/case-study/pieces";
import { still } from "@/components/case-study/watch";
import r from "../rabbit.module.css";
import { k } from "../ui";

const LOOKS = [["#1565BC", 4], ["#0E4A8F", 20], ["#2474D4", 9]] as const; // it can be pressed, so it is always blue
const SCREENS = ["Reviews", "Goals", "Feedback"];
const WAYS = ["M446 0C446 34 141 16 141 50", "M446 0V50", "M446 0C446 34 751 16 751 50"];
type State = { version: number; cut: (number | null)[]; did: "" | "cut" | "back" | "change" };
const START: State = { version: 0, cut: [null, null, null], did: "" };

const Thing = ({ version, size }: { version: number; size: number }) => {
  const [paper, round] = LOOKS[version % LOOKS.length];
  return (
    <span className={r.thing} style={{ height: k(size), padding: `0 ${k(size * 0.62)}`, borderRadius: k((round * size) / 40), background: paper, fontSize: k(size * 0.4) }}>
      Publish
    </span>
  );
};

/** One main component and three instances of it. A detached one stays as it was when the main component changes. */
export default function Detach() {
  const [state, setState] = useState(START);
  const box = useRef<HTMLDivElement>(null);
  const mine = useRef(false); // somebody has pressed something
  const { version, cut, did } = state;

  const change = () => {
    setState((was) => ({ ...was, version: was.version + 1, did: "change" }));
    if (still()) return;
    box.current!.querySelectorAll<SVGCircleElement>("circle:not([data-off])").forEach((dot) => {
      for (const part of dot.children) (part as SVGAnimationElement).beginElement();
    });
  };
  const toggle = (i: number) => setState((was) => ({ ...was, cut: was.cut.map((one, j) => (j !== i ? one : one === null ? was.version : null)), did: was.cut[i] === null ? "cut" : "back" }));

  useEffect(() => {
    const waits: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, act: () => void) => waits.push(setTimeout(() => !mine.current && act(), ms));
    const watch = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return;
        watch.disconnect();
        later(900, () => toggle(1));
        later(2300, change);
      },
      { threshold: 0.8 },
    );
    watch.observe(box.current!);
    return () => {
      watch.disconnect();
      waits.forEach(clearTimeout);
    };
  }, []);

  const loose = cut.filter((one) => one !== null).length;
  const say =
    did === ""
      ? "One main component, and three instances of it"
      : did === "cut"
        ? "This one is detached now. It no longer follows the main component"
        : did === "back"
          ? "Linked again, so it looks like the main component again"
          : ["All three instances follow", "Two instances follow. The detached one stays as it was", "One instance follows. The detached ones stay as they were", "No instance follows. They are all detached"][loose];
  const press = (act: () => void) => {
    mine.current = true;
    act();
  };
  return (
    <Tile
      say={say}
      right={
        <button type="button" className={s.tool} onClick={() => press(() => setState(START))}>
          Start over
        </button>
      }
    >
      <div ref={box} className={r.cut} data-own="">
        <div>
          <span>Main component</span>
          <Thing version={version} size={48} />
          <button type="button" onClick={() => press(change)}>
            Change it
          </button>
        </div>
        <svg viewBox="0 0 892 50" aria-hidden="true">
          {WAYS.map((way, i) => (
            <g key={way}>
              <path d={way} pathLength="1" data-off={cut[i] !== null || undefined} />
              <circle r="4.5" visibility="hidden" data-off={cut[i] !== null || undefined}>
                <set attributeName="visibility" to="visible" dur="0.45s" begin="indefinite" />
                <animateMotion path={way} dur="0.45s" begin="indefinite" fill="remove" />
              </circle>
            </g>
          ))}
        </svg>
        <div>
          {SCREENS.map((name, i) => (
            <div key={name}>
              <span>{name}</span>
              {[88, 64].map((wide) => (
                <i key={wide} style={{ width: `${wide}%` }} />
              ))}
              <div data-late={cut[i] === null || undefined}>
                <Thing version={cut[i] ?? version} size={34} />
              </div>
              <button type="button" aria-label={cut[i] === null ? `Detach the instance in ${name}` : `Link the instance in ${name} again`} onClick={() => press(() => toggle(i))}>
                {cut[i] === null ? "Detach" : "Link again"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </Tile>
  );
}
