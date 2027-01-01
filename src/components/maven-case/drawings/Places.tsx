import { DARK, LIGHT, MID, PALE, Pieces, twelve, type Look } from "@/components/case-study/Drawing";
import { p } from "@/components/case-study/pieces";
import d from "./drawings.module.css";

const HEIGHT = 136;
/** Three pages, four pieces each: the page itself, what is beside the question, the question, and Maven. */
const page = (i: number, maven: Partial<Look>, question: Partial<Look> = {}): Look => {
  const x = Math.floor(i / 4) * 181;
  return [
    { x, y: 0, w: 158, h: HEIGHT, round: 14, is: PALE },
    { x: x + 11, y: 11, w: 38, h: 114, round: 7, is: LIGHT },
    { x: x + 57, y: 11, w: 90, h: 114, round: 7, is: "#fff", ...question },
    { x: x + 65, y: 19, w: 74, h: 98, round: 6, is: DARK, top: true, ...maven, ...(maven.x !== undefined && { x: x + maven.x }) },
  ][i % 4];
};
const KEPT = [0, 1, 3, 4, 7, 8, 10];
const LOOKS: Look[][] = [
  // inside the question, under it, beside it
  twelve((i) => page(i, [{}, { x: 57, y: 89, w: 90, h: 36 }, { x: 113, y: 11, w: 34, h: 114 }][Math.floor(i / 4)], [{}, { h: 70 }, { w: 48 }][Math.floor(i / 4)])),
  // every sketch, and the ones that couldn't be built fall out
  twelve((i) => ({ x: i * 44, y: KEPT.includes(i) ? 24 : 66, w: 36, h: 48, round: 7, is: KEPT.includes(i) ? DARK : LIGHT, turn: KEPT.includes(i) ? 0 : [-12, 9, 14, -8][i % 4] })),
  // versions side by side, and under each what is good and what isn't
  twelve((i) => {
    const x = Math.floor(i / 3) * 136;
    return i % 3 ? { x: x + 40 + (i % 3) * 14, y: 122, w: 9, h: 9, round: 5, is: i % 3 === 1 ? DARK : LIGHT } : { x, y: 4, w: 112, h: 104, round: 14, is: i === 3 ? MID : PALE };
  }),
  // and from then on they all look alike
  twelve((i) => page(i, { x: 118, y: 107, w: 29, h: 18 }, { h: 88 })),
];

export default function Places({ at }: { at: number }) {
  return (
    <div className={d.board} style={{ height: p(HEIGHT) }}>
      <Pieces looks={LOOKS[at]} />
    </div>
  );
}
