import { many } from "@/components/case-study/Drawing";
import { cx, p } from "@/components/case-study/pieces";
import d from "./drawings.module.css";

const FEATURES: [name: string, needs: number, x: number, y: number][] = [
  ["Rephrase", 1, 0, 72],
  ["Change tone", 1, 0, 108],
  ["COIN framework", 4, 170, 72],
  ["Maven Suggests", 5, 170, 108],
  ["Maven Recommends", 20, 366, 90],
];

/** When each of the five was built, and above them how much it needs to know. */
export default function Plan({ at }: { at: number }) {
  return (
    <div className={cx(d.board, d.plan, d.label)}>
      <div className={d.needs}>
        {many(20, (i) => (
          <i key={i} data-dark={i < FEATURES[at][1] || undefined} style={{ transitionDelay: `${i * 18}ms` }} />
        ))}
      </div>
      <p style={{ top: p(28) }}>What it has to read first</p>
      {FEATURES.map(([name, , x, y], i) => (
        <span key={name} data-on={i === at || undefined} data-was={i < at || undefined} style={{ left: p(x), top: p(y) }}>
          {name}
        </span>
      ))}
      <p data-line style={{ left: 0, width: p(154) }}>3 weeks, then the demo</p>
      <p data-line style={{ left: p(162), width: p(358) }}>2 months</p>
    </div>
  );
}
