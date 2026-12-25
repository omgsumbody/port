"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import c from "@/components/case-study/case.module.css";
import { Tile } from "@/components/case-study/pieces";
import { useSeen, useStill } from "@/components/case-study/watch";
import { show, type Tour } from "./hand";
import m from "./mesh.module.css";
import s from "./stage.module.css";

/** A screen of Mesh, 1008 x 552, as big as the tile around it lets it be. */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <div className={s.stage}>
      <div className={`${m.mesh} ${s.screen}`} data-own="">
        {children}
      </div>
    </div>
  );
}

type Props = {
  /** What it is, for those who can't see it, */
  label: string;
  /** and what stands under it. */
  say?: string;
  /** Something to press besides Start over. */
  more?: ReactNode;
  tour: Tour;
  reset: () => void;
  children: (theirs: boolean) => ReactNode;
};

/**
 * A screen that can be tried. As long as it is in sight a small pointer shows how it works. The first press or key in it makes
 * it the visitor's, and the pointer doesn't come back.
 */
export default function Playable({ label, say = "Prototype. The answers are samples.", more, tour, reset, children }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLSpanElement>(null);
  const [theirs, setTheirs] = useState(false);
  const calm = useStill();
  const seen = useSeen(stageRef, 0.55);
  const plays = seen && !theirs && !calm;
  const take = () => setTheirs(true);

  const start = useEffectEvent((stop: AbortSignal) => show(tour, stageRef.current!, pointerRef.current!, reset, stop));
  useEffect(() => {
    if (!plays) return;
    const stop = new AbortController();
    start(stop.signal);
    return () => stop.abort("Somebody else goes on");
  }, [plays]);

  return (
    <Tile
      say={say}
      right={
        <span className={s.right} onClickCapture={take}>
          {more}
          {theirs || calm ? (
            <button type="button" className={c.tool} onClick={reset}>
              Start over
            </button>
          ) : (
            <span>Press anything to try it</span>
          )}
        </span>
      }
    >
      <div ref={stageRef} role="group" aria-label={label} className={s.stage} onPointerDownCapture={take} onKeyDownCapture={take} onFocusCapture={take}>
        <div className={`${m.mesh} ${s.screen}`} data-own="">
          {children(theirs || calm)}
        </div>
        <span ref={pointerRef} aria-hidden="true" className={s.pointer}>
          <svg viewBox="0 0 22 22">
            <path d="M3 2.2 18 11l-6.6 1.4L8.2 19z" fill="#121212" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Tile>
  );
}
