import { many } from "@/components/case-study/Drawing";
import d from "./drawings.module.css";

// How many stand in a row, so that all of them together are about as high each time.
const ROWS: Record<number, number> = { 45: 12, 100: 17, 133: 19 };

/** So many squares, and how many of them are dark. They turn one after the other. */
export default function Squares({ of = 133, dark, beat = 7 }: { of?: number; dark: number; beat?: number }) {
  return (
    <div className={d.squares} style={{ gridTemplateColumns: `repeat(${ROWS[of]}, 1fr)` }}>
      {many(of, (i) => (
        <i key={i} data-dark={i < dark || undefined} style={{ transitionDelay: `${i * beat}ms` }} />
      ))}
    </div>
  );
}
