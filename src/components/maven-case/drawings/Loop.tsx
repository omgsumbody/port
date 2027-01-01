import d from "./drawings.module.css";

const STEPS = [
  ["one", "Make it easier to write reviews"],
  ["two", "Each review takes less time and quality is increased"],
  ["three", "The whole review period gets shorter"],
  ["four", "Reviews get better"],
  ["five", "Maven has more to work with, so it drafts better"],
];
const WAYS =
  "M157 38h23m-5-4.5 5 4.5-5 4.5M340 38h23m-5-4.5 5 4.5-5 4.5M443 80v32m-4.5-5 4.5 5 4.5-5M363 148h-23m5-4.5-5 4.5 5 4.5M78 112v-32m-4.5 5 4.5-5 4.5 5";

type Props = {
  /** Which of the five boxes the words are about, */
  on?: number[];
  /** and which have been. */
  was?: number[];
  /** The arrows between them. */
  ways?: boolean;
  /** The one nobody has measured. */
  open?: number;
};
/** Every review period makes the next one easier. */
export default function Loop({ on = [], was = [], ways = true, open }: Props) {
  const seen = { opacity: ways ? 1 : 0 };
  return (
    <div className={d.label}>
      <p className={d.start}>Start here</p>
      <div className={d.loop}>
        <svg viewBox="0 0 520 180" fill="none" stroke="#ababab" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path className={d.soft} style={seen} d={WAYS} />
        </svg>
        {STEPS.map(([area, says], i) => (
          <p key={area} style={{ gridArea: area }} data-on={on.includes(i) || undefined} data-was={was.includes(i) || undefined} data-open={i === open || undefined}>
            {says}
          </p>
        ))}
        <span className={d.soft} style={seen}>
          next review period
        </span>
      </div>
    </div>
  );
}
