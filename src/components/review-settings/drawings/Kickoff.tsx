import s from "@/components/case-study/case.module.css";
import d from "./drawings.module.css";
import { DARK, LIGHT, MID, PALE } from "@/components/case-study/Drawing";

/** The first four things that were done, each as a small drawing. */

const Call = (
  <>
    {[
      { x: 1.25, tile: LIGHT, person: DARK },
      { x: 61.25, tile: PALE, person: MID },
    ].map(({ x, tile, person }, i) => (
      <svg key={i} x={x} y={1.25} width={52.5} height={75.5}>
        <rect width={52.5} height={75.5} rx={9} fill={tile} />
        <circle cx={26.25} cy={31} r={10} fill={person} />
        <rect x={9.25} y={45} width={34} height={44} rx={16} fill={person} />
      </svg>
    ))}
    {/* the one who is talking */}
    <rect x={1.25} y={1.25} width={52.5} height={75.5} rx={9} fill="none" stroke={DARK} strokeWidth={2.5} />
  </>
);

const Paper = (
  <g transform="translate(-18)">
    <rect x={43} y={3} width={56} height={72} rx={7} fill={PALE} transform="rotate(8 71 39)" />
    <rect x={18} width={62} height={78} rx={7} fill={LIGHT} />
    <rect x={28} y={12} width={26} height={5} rx={2.5} fill={DARK} />
    {[42, 36, 42, 38, 22].map((wide, i) => (
      <rect key={i} x={28} y={25 + i * 9.5} width={wide} height={4} rx={2} fill="#fff" />
    ))}
    <g fill="rgb(255 255 255 / .55)" stroke={DARK} strokeWidth={2.6} strokeLinecap="round">
      <circle cx={62} cy={54} r={10} />
      <circle cx={87} cy={54} r={10} />
      <path d="M72 52.5q2.5-2.5 5 0M52 52l-7-5M97 52l6-5" fill="none" />
    </g>
  </g>
);

const Map = (
  <>
    <path
      d="M57 39C44 39 46 11 31 11M57 39C44 39 50 65 33 65M57 39C72 39 68 8 84 8M57 39C72 39 70 40 88 40M57 39C72 39 66 69 82 69"
      fill="none"
      stroke={MID}
      strokeWidth={1.8}
    />
    {[
      [0, 4, 32],
      [0, 58, 34],
      [82, 1, 30],
      [87, 33, 28],
      [80, 62, 34],
    ].map(([x, y, wide], i) => (
      <rect key={i} x={x} y={y} width={wide} height={14} rx={7} fill={LIGHT} />
    ))}
    <rect x={36} y={28} width={44} height={22} rx={11} fill={DARK} />
  </>
);

const Accounts = (
  <>
    <rect width={115} height={78} rx={9} fill={PALE} />
    {[10, 17, 24].map((x) => (
      <circle key={x} cx={x} cy={10.5} r={2} fill={MID} />
    ))}
    {[21, 57.5, 94].map((x, i) => (
      <g key={x}>
        <svg x={x - 14} y={25} width={28} height={28} viewBox="0 0 28 28">
          <circle cx={14} cy={14} r={14} fill={i === 1 ? DARK : "#cfcfcf"} />
          <circle cx={14} cy={10.8} r={4.4} fill="#fff" />
          <path d="M4.5 24.2a9.6 8.2 0 0 1 19 0A14 14 0 0 1 14 28a14 14 0 0 1-9.5-3.8Z" fill="#fff" />
        </svg>
        <rect x={x - 10} y={60} width={20} height={4} rx={2} fill={i === 1 ? DARK : "#cfcfcf"} />
      </g>
    ))}
    <path d="M66 44.5l4.2 14.2 3.3-5.3 6.1-1.2z" fill={DARK} stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" paintOrder="stroke" />
  </>
);

const FIRST = [
  { does: "Calls with the PM", art: Call },
  { does: "Reading the PRD", art: Paper },
  { does: "An initial mind map", art: Map },
  { does: "Testing demo accounts as different users", art: Accounts },
];

export default function Kickoff() {
  return (
    <ol className={d.four}>
      {FIRST.map(({ does, art }) => (
        <li key={does}>
          <svg viewBox="0 0 115 78" aria-hidden="true" className={d.art}>
            {art}
          </svg>
          <p className={s.small}>{does}</p>
        </li>
      ))}
    </ol>
  );
}
