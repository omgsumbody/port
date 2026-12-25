"use client";

import { useState } from "react";
import s from "@/components/case-study/case.module.css";
import { cx, Picks, Swap, Tile } from "@/components/case-study/pieces";
import { Picture } from "./pictures";
import r from "./review-settings.module.css";

/** The opening: the same step of the setup, before and after. */
const SCREENS = [
  <Picture key="before" name="before" alt="The old setup: a menu of ten pages, and the first of them asks for the name of the cycle" soon />,
  <Picture key="after" name="after" alt="The new setup: four pages, and the type and frequency of the review are chosen on cards" soon />,
];

export default function BeforeAfter() {
  const [at, setAt] = useState(1);
  return (
    <Tile
      say={<Swap at={at} list={["The old setup, twelve pages", "The new setup, four pages"]} />}
      right={<Picks names={["Before", "After"]} at={at} onPick={setAt} />}
    >
      <div className={cx(s.picture, r.turns)}>
        {SCREENS.map((screen, i) => (
          <div key={i} data-on={i === at || undefined} inert={i !== at}>
            {screen}
          </div>
        ))}
      </div>
    </Tile>
  );
}
