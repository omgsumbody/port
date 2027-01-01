"use client";

import { useRef, useState } from "react";
import { Tile } from "@/components/case-study/pieces";
import { VARIANTS } from "../numbers";
import r from "../rabbit.module.css";
import { count, k } from "../ui";
import { USES } from "../uses";
import { useOnce } from "./once";

/** Every variant in the place it is meant for, and how often it was inserted. */
export default function Docs() {
  const [[at, one], setAt] = useState<[number, number]>([0, 0]);
  const box = useRef<HTMLDivElement>(null);
  const pick = useOnce(box, setAt, [0, 1], true, 1600);
  const { component, name, variants } = USES[at];
  const uses = VARIANTS[component];
  const variant = variants[one];
  return (
    <Tile
      say={
        <>
          <b>
            {name}, {variant.name}
          </b>
          : {variant.use}
        </>
      }
      right={<span>Inserted {count(uses[one][1])} times in 2026</span>}
    >
      <div ref={box} className={r.docs} data-own="">
        <div role="group" aria-label="Component">
          {USES.map((all, i) => (
            <button key={all.name} type="button" aria-pressed={i === at} onClick={() => pick([i, 0])}>
              {all.name}
            </button>
          ))}
        </div>
        <svg key={`${at} ${one}`} viewBox="0 0 400 250" role="img" aria-label={`${name}, ${variant.name}: ${variant.use}`}>
          {variant.draw}
        </svg>
        <div role="group" aria-label="Variant">
          {variants.map((each, i) => (
            <button key={each.name} type="button" aria-pressed={i === one} onClick={() => pick([at, i])}>
              {each.name}
              <span>
                <i style={{ width: k((uses[i][1] / uses[0][1]) * 128) }} />
                {count(uses[i][1])}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Tile>
  );
}
