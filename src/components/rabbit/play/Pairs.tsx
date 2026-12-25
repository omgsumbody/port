import { Drawn } from "@/components/case-study/pieces";
import { PAIRS } from "../numbers";
import r from "../rabbit.module.css";

const [LEFT, HIGH] = [132, 23];
const x = (share: number) => LEFT + (share / 18) * (520 - LEFT);

/** The detachment rate of every component that has a counterpart in the older library: then, and now. */
export default function Pairs() {
  return (
    <Drawn say="Detachment rate in 2025, the light dot, and in 2026, the dark one" label={PAIRS.map(([name, before, after]) => `${name}: ${before.toFixed(1)}% in 2025, ${after.toFixed(1)}% in 2026`).join(". ")}>
      <div className={r.pairs}>
        <svg viewBox={`0 0 520 ${PAIRS.length * HIGH}`}>
          {PAIRS.map(([name, before, after], i) => {
            const y = (i + 0.5) * HIGH;
            const [low, high] = [Math.min(before, after), Math.max(before, after)];
            const near = high - low < 1.5; // too close together for two numbers in between
            return (
              <g key={name}>
                <text x="0" y={y + 4.5}>
                  {name}
                </text>
                <path d={`M${x(before)} ${y}H${x(after)}`} />
                <circle cx={x(before)} cy={y} r="5" />
                <circle cx={x(after)} cy={y} r="5" data-now="" />
                <text x={x(low) - 10} y={y + 4.5} textAnchor="end" data-now={after === low || undefined}>
                  {near && x(low) < LEFT + 50 ? "" : `${low.toFixed(1)}%`}
                </text>
                <text x={x(high) + 10} y={y + 4.5} data-now={after === high || undefined}>
                  {near && x(low) < LEFT + 50 ? `${before.toFixed(1)}% to ${after.toFixed(1)}%` : `${high.toFixed(1)}%`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </Drawn>
  );
}
