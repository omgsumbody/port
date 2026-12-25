"use client";

import { useState } from "react";
import s from "@/components/case-study/case.module.css";
import { Picks } from "@/components/case-study/pieces";
import r from "../rabbit.module.css";

const READERS: { name: string; asks: string; rows: [what: string, now?: string][] }[] = [
  {
    name: "Leadership",
    asks: "Do we ship faster, and does it look like one product?",
    rows: [["Share of the product built with Rabbit"], ["Time from design to release"], ["Rework in engineering"], ["Time to build a common screen"], ["Consistency across the product"], ["Accessibility"]],
  },
  {
    name: "Design",
    asks: "Does the library fit the work?",
    rows: [["Detachment rate", "2.78%"], ["Insertions in a year", "22,387"], ["Variants in use", "117"], ["The four detached most", "4.7 to 7.4%"], ["Designers who use it every week"], ["Minutes lost to a detachment"]],
  },
  {
    name: "Engineering",
    asks: "Do we build things once?",
    rows: [["Questions after a handoff"], ["Rework after a handoff"], ["Time to build a component"], ["Defects found in visual checks"], ["Share of shared components in code"], ["Interface that was built twice"]],
  },
];

/** What each reader needs to know, and which of it is measured. */
export default function Scores() {
  const [at, setAt] = useState(1);
  const { asks, rows } = READERS[at];
  return (
    <div className={r.scores}>
      <Picks names={READERS.map(({ name }) => name)} at={at} onPick={setAt} />
      <p>{asks}</p>
      <dl className={s.facts}>
        {rows.map(([what, now]) => (
          <div key={what} className="contents">
            <dt>{what}</dt>
            <dd data-known={now ? "" : undefined}>{now ?? "Not measured yet"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
