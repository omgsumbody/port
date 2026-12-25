import d from "./drawings.module.css";
import { DARK } from "@/components/case-study/Drawing";

/** Of a hundred people at each of three steps, how many left there: before, and now. */
const STEPS: [step: string, before: number, now: number][] = [
  ["Elements setup", 44, 12],
  ["Calibration setup", 19, 10],
  ["Timelines setup", 16, 7],
];
const LEFT = "#d0d0d0";
const BACK = "#8f8f8f";

export default function Drops({ before }: { before: boolean }) {
  return (
    <svg viewBox="0 0 940 284" className={`${d.board} ${d.art} ${d.drops}`}>
      {STEPS.map(([step, were, are], n) => (
        <g key={step} transform={`translate(${132 + n * 258} 0)`}>
          {Array.from({ length: 100 }, (_, i) => {
            const [stays, leaves] = [i < 100 - were, i >= 100 - are];
            return (
              <circle
                key={i}
                cx={(i % 10) * 18}
                cy={46 + Math.floor(i / 10) * 18}
                r={5.5}
                fill={stays ? DARK : leaves || before ? LEFT : BACK}
                style={stays || leaves ? undefined : { transitionDelay: `${(i - 100 + were) * 14}ms` }}
              />
            );
          })}
          <text x={81} y={252} textAnchor="middle" fontWeight={500} fill="rgb(0 0 0 / .85)">
            {step}
          </text>
        </g>
      ))}
    </svg>
  );
}
