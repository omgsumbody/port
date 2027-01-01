import { p } from "@/components/case-study/pieces";
import d from "./drawings.module.css";
import { DARK, LIGHT, MID, Pieces, twelve, type Look } from "@/components/case-study/Drawing";

/*
 * One set of twelve pieces, and what came of each goal: businesses, seven of which adopted Views, twelve pages that slide
 * together into four, a clock with the minutes it took and takes, and twelve people, ten of whom finish.
 */

const HEIGHT = 196;
const TOWERS = [98, 140, 84, 154, 112, 140, 84, 126, 98, 154, 84, 126]; // whole rows of windows
const ADOPTED = [1, 3, 4, 5, 7, 9, 11];
const LEFT = [4, 8];
const CLOCK = { x: 196, y: 98, ring: 90, face: 70 };

const LOOKS: Look[][] = [
  twelve((i) => ({ x: i * 44, y: HEIGHT - TOWERS[i], w: 36, h: TOWERS[i], round: 5, is: ADOPTED.includes(i) ? DARK : LIGHT })),
  twelve((i) => {
    const sheet = i % 3; // the front one comes last
    return { x: 21 + Math.floor(i / 3) * 133 + sheet * 8, y: 40 + sheet * 8, w: 76, h: 104, round: 7, is: [LIGHT, MID, DARK][sheet] };
  }),
  twelve((i) => {
    const turn = i * 30;
    const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
    return { x: CLOCK.x + CLOCK.ring * sin - 3, y: CLOCK.y - CLOCK.ring * cos - 7, w: 6, h: 14, round: 3, is: i < 3 ? DARK : MID, turn };
  }),
  twelve((i) => ({
    x: 2 + i * 44,
    y: LEFT.includes(i) ? 118 : 82,
    w: 32,
    h: 42,
    round: [16, 16, 6, 6],
    is: LEFT.includes(i) ? LIGHT : DARK,
  })),
];

/** A piece of the clock's face, from twelve on. Sixty minutes are all of it. */
const minutes = (many: number) => {
  const { x, y, face } = CLOCK;
  const turn = (many / 60) * Math.PI * 2;
  return `M${x} ${y}V${y - face}A${face} ${face} 0 0 1 ${(x + face * Math.sin(turn)).toFixed(1)} ${(y - face * Math.cos(turn)).toFixed(1)}Z`;
};

export default function Goals({ at }: { at: number }) {
  return (
    <div className={`${d.board} ${d.goals}`} data-at={at} style={{ height: p(HEIGHT) }}>
      <svg viewBox={`0 0 520 ${HEIGHT}`} className={d.with} data-on={at === 2 || undefined}>
        <path d={minutes(20)} fill={LIGHT} />
        <path d={minutes(12.5)} fill={DARK} />
        <text x={CLOCK.x + 108} y={64} fill="rgb(0 0 0 / .85)" fontWeight={500}>
          11–14 minutes
        </text>
        <text x={CLOCK.x + 108} y={154} fill="rgb(0 0 0 / .55)">
          18–22 minutes
        </text>
      </svg>
      <Pieces looks={LOOKS[at]} />
      <svg viewBox={`0 0 520 ${HEIGHT}`} className={d.with} data-on={at === 1 || undefined}>
        {[0, 1, 2, 3].map((page) => (
          <g key={page} transform={`translate(${21 + page * 133 + 16} 56)`} fill="#fff">
            <rect x={12} y={15} width={30} height={5} rx={2.5} opacity={0.8} />
            {[52, 46, 52, 34].map((wide, i) => (
              <rect key={i} x={12} y={33 + i * 12} width={wide} height={4} rx={2} opacity={0.36} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
