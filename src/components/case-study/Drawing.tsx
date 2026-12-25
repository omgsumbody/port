import type { CSSProperties } from "react";
import d from "./drawing.module.css";
import { p } from "./pieces";

// What the small grey drawings of a case study are made of. Dark is what the words are about.

export const DARK = "#474747";
export const MID = "#ababab";
export const LIGHT = "#dadada";
export const PALE = "#ededed";

/** Where a piece is, how big, how round (one number, or one for each corner), what colour, how far turned, and whether it lies on the others. */
export type Look = { x: number; y: number; w: number; h: number; round: number | number[]; is: string; turn?: number; seen?: number; top?: boolean };

export const many = <T,>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i));
export const twelve = <T,>(make: (i: number) => T) => many(12, make);

/** Some pieces, always the same ones. Give them other looks and they turn into those, one shortly after the other. */
export function Pieces({ looks, after = 16 }: { looks: Look[]; after?: number | ((i: number) => number) }) {
  return looks.map(({ x, y, w, h, round, is, turn, seen = 1, top }, i) => {
    const style: CSSProperties = {
      width: p(w),
      height: p(h),
      transform: `translate(${p(x)}, ${p(y)}) rotate(${turn ?? 0}deg)`,
      borderRadius: [round].flat().map(p).join(" "),
      backgroundColor: is,
      opacity: seen,
      zIndex: top ? 1 : undefined,
      transitionDelay: `${typeof after === "number" ? i * after : after(i)}ms`,
    };
    return <i key={i} className={d.piece} style={style} />;
  });
}
