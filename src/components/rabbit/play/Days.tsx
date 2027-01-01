import r from "../rabbit.module.css";

const ENDS = [15, 30, 60, 90];

/** Ninety days, fifteen in a row. The ones a point is about are dark, and what is done by then is grey. */
export default function Days({ at }: { at: number }) {
  const from = at ? ENDS[at - 1] : 0;
  return (
    <div className={r.days}>
      {Array.from({ length: 90 }, (_, i) => (
        <i key={i} data-is={i < from ? "done" : i < ENDS[at] ? "now" : undefined} style={{ transitionDelay: `${Math.max(0, i - from) * 9}ms` }} />
      ))}
    </div>
  );
}
