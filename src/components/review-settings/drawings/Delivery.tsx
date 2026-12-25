import d from "./drawings.module.css";
import { DARK, LIGHT, MID } from "@/components/case-study/Drawing";

const INK = "rgb(0 0 0 / .85)";
const GREY = "rgb(0 0 0 / .55)";

/** Page by page: backend builds ahead of a design, and front-end starts when the design is approved. */
export function Lanes() {
  const [from, step, long, high] = [92, 90, 82, 20];
  const start = (page: number) => from + page * step;
  return (
    <svg viewBox="0 0 520 124" className={`${d.board} ${d.art}`}>
      {["Design", "Backend", "Front-end"].map((who, row) => (
        <text key={who} x={0} y={43 + row * 34} fill={INK}>
          {who}
        </text>
      ))}
      {[0, 1, 2, 3].map((page) => (
        <g key={page}>
          <text x={start(page)} y={12} fill={GREY}>
            Page {page + 1}
          </text>
          <path d={`M${start(page) + long} 38V104`} stroke={DARK} strokeWidth={1.5} strokeDasharray="2 4" strokeLinecap="round" />
          <rect x={start(page)} y={28} width={long} height={high} rx={5} fill={LIGHT} />
          <rect x={start(page) + 34} y={62} width={long} height={high} rx={5} fill={MID} />
          <rect x={start(page) + long + 6} y={96} width={Math.min(long, 520 - start(page) - long - 6)} height={high} rx={5} fill={DARK} />
          <circle cx={start(page) + long} cy={38} r={5} fill={DARK} stroke="#fff" strokeWidth={2} />
        </g>
      ))}
    </svg>
  );
}

/** Three phases, and two releases in the second one. */
export function Phases() {
  const releases: [number, string[]][] = [
    [160, ["No ongoing cycles"]],
    [286, ["Mid-cycle, after", "the green light"]],
  ];
  return (
    <svg viewBox="0 0 520 88" className={`${d.board} ${d.art}`}>
      {[
        { x: 0, wide: 130, name: "Phase 1" },
        { x: 137, wide: 246, name: "Phase 2, Review Settings", ours: true },
        { x: 390, wide: 130, name: "Phase 3" },
      ].map(({ x, wide, name, ours }) => (
        <g key={name}>
          <text x={x} y={12} fill={ours ? INK : GREY} fontWeight={ours ? 500 : undefined}>
            {name}
          </text>
          <rect x={x} y={28} width={wide} height={7} rx={3.5} fill={ours ? DARK : LIGHT} />
        </g>
      ))}
      {releases.map(([x, says]) => (
        <g key={x}>
          <circle cx={x} cy={31.5} r={7.5} fill="#fff" stroke={DARK} strokeWidth={3} />
          {says.map((line, i) => (
            <text key={line} x={x - 9} y={62 + i * 18} fill={GREY}>
              {line}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}
