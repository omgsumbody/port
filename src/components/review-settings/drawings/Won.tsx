import s from "@/components/case-study/case.module.css";
import d from "./drawings.module.css";
import { DARK } from "@/components/case-study/Drawing";

const PALE = "#d2d2d2";
const STAR = "M10 1.2l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 14.8l-5.3 2.9 1.1-6L1.4 7.5l6-.8z"; // 20 by 20
const [X, Y] = [75, 48]; // the middle of a drawing
const list = <T,>(many: number, make: (i: number) => T) => Array.from({ length: many }, (_, i) => make(i));

/** A piece of a round face from twelve on, as a share of the whole. */
const share = (much: number, r: number) => {
  const turn = much * Math.PI * 2;
  return `M${X} ${Y}V${Y - r}A${r} ${r} 0 ${much > 0.5 ? 1 : 0} 1 ${(X + r * Math.sin(turn)).toFixed(2)} ${(Y - r * Math.cos(turn)).toFixed(2)}Z`;
};

/** A stopwatch, with a good third of its round left over. */
const Faster = (
  <>
    <rect x={X - 6} y={1} width={12} height={5} rx={2} fill={DARK} />
    <path d={`M${X} 6v6M${X + 26.5} 17.5l4-4`} stroke={DARK} strokeWidth={4.5} strokeLinecap="round" />
    <circle cx={X} cy={Y} r={35} fill="#fff" stroke={DARK} strokeWidth={4.5} />
    <circle cx={X} cy={Y} r={26} fill="#e6e6e6" />
    <path d={share(0.65, 26)} fill={DARK} />
  </>
);

/** Five people who used to give up. Two of them don't any more. */
const Fewer = list(5, (i) => (
  <g key={i} transform={`translate(${5 + i * 28.5} 0)`} fill={i < 2 ? DARK : PALE}>
    <circle cx={13} cy={26} r={8.5} />
    <path d="M13 38.5c7.7 0 13 5.2 13 13V71a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V51.5c0-7.8 5.3-13 13-13Z" />
  </g>
));

/** What people say, in stars. */
const Better = (
  <>
    <path d="M17 14h116a12 12 0 0 1 12 12v34a12 12 0 0 1-12 12H50L34 86.5V72H17A12 12 0 0 1 5 60V26a12 12 0 0 1 12-12Z" fill="#fff" />
    {list(5, (i) => (
      <path key={i} d={STAR} transform={`translate(${17.5 + i * 23.5} 32) scale(1.1)`} fill={i < 4 ? DARK : PALE} />
    ))}
  </>
);

const ROUND = "M7.2-3.6A8 8 0 1 0 8 0M8.3-8.6v5.2H3.1";
/** Twelve cycles, and one more. */
const More = (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {list(12, (i) => (
      <path key={i} d={ROUND} transform={`translate(${12 + (i % 6) * 20.5} ${36 + Math.floor(i / 6) * 25}) scale(.8)`} stroke="#b9b9b9" strokeWidth={2.4} />
    ))}
    <path d={ROUND} transform="translate(136 48.5) scale(1.05)" stroke={DARK} strokeWidth={3.2} />
  </g>
);

const RESULTS = [
  { much: "35%", what: "faster review cycle creation", art: Faster },
  { much: "40%", what: "less abandonment overall", art: Fewer },
  { much: "17%", what: "better user feedback", art: Better },
  { much: "8%", what: "more review cycles created", art: More },
];

export default function Won() {
  return (
    <ul className={d.won}>
      {RESULTS.map(({ much, what, art }) => (
        <li key={what}>
          <svg viewBox="0 0 150 90" aria-hidden="true">
            {art}
          </svg>
          <p className={s.big}>{much}</p>
          <p className={s.small}>{what}</p>
        </li>
      ))}
    </ul>
  );
}
