import { useState } from "react";
import { Picture } from "../pictures";
import d from "./drawings.module.css";

/** What the numbers said: how many got to the end, and what stopped the others. */
export function Funnel() {
  return (
    <div className={`${d.funnel} ${d.label}`}>
      <p>
        <span>Completed</span>
        <span>Abandoned</span>
      </p>
      <div className={d.line} aria-hidden="true">
        <i style={{ width: "58%", background: "#474747" }} />
        <i style={{ width: "4%", background: "#a3a3a3" }} />
        <i style={{ flex: 1, background: "#d6d6d6" }} />
      </div>
      <p>
        <b>58–62%</b>
      </p>
      <dl>
        {[
          ["2 steps", "held most of the drop-off"],
          ["2.6×", "revisits per session"],
          ["0.8", "validation errors per step"],
        ].map(([many, what]) => (
          <div key={what}>
            <dt>{many}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const NOTES = [
  { name: "note-1", alt: "Notebook sketch of the review settings structure" },
  { name: "note-2", alt: "Notebook sketch of calibration" },
  { name: "note-3", alt: "Notebook sketch of the timelines" },
] as const;

/** Three pages of the notebook. The one that is pointed at lies straight, on top of the others. */
export function Notes() {
  const [top, setTop] = useState(1);
  return (
    <div className={d.notes}>
      {NOTES.map(({ name, alt }, i) => (
        <Picture key={name} name={name} alt={alt} data-top={i === top || undefined} onPointerEnter={() => setTop(i)} />
      ))}
    </div>
  );
}

/** What was tested against what. The second one won. */
export function Versus() {
  return (
    <div className={`${d.versus} ${d.label}`}>
      {[
        ["Sequential flow", "Bifurcated flow"],
        ["Manual setup", "Template-assisted setup"],
        ["Multiple review cycles", "Views"],
      ].map(([lost, won]) => (
        <p key={won}>
          <span>{lost}</span>
          <span>vs</span>
          <b>{won}</b>
        </p>
      ))}
    </div>
  );
}
