"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "@/components/case-study/case.module.css";
import { q, type Gap } from "@/components/case-study/pieces";
import Row, { type Goes } from "@/components/case-study/Row";
import { Points } from "@/components/case-study/Scene";
import c from "./maven.module.css";

const REST = 140; // milliseconds the mouse has to stay on a title

type Props = {
  name: string;
  height: number;
  slides: { show: ReactNode; say: string; title: string; text: string }[];
  /** What stands between the row and the points, or around them. */
  around: (points: ReactNode) => ReactNode;
  gap?: Gap;
};

/** A row that goes with its words: a title brings its picture, and the dot follows the row. */
export default function Led({ name, height, slides, around, gap }: Props) {
  const rowRef = useRef<Goes>(null);
  const waits = useRef(0);
  const [at, setAt] = useState(0);
  const go = (i: number) => rowRef.current!.go(i);
  const wait = (i: number) => {
    window.clearTimeout(waits.current);
    if (i !== at) waits.current = window.setTimeout(() => go(i), REST);
  };
  useEffect(() => () => window.clearTimeout(waits.current), []);
  return (
    <>
      <Row
        ref={rowRef}
        name={name}
        gap={gap}
        onAt={setAt}
        slides={slides.map(({ show, say }) => ({
          show: (
            <div role="img" aria-label={say} className={s.tile} style={{ height: q(height) }}>
              {show}
            </div>
          ),
          say,
        }))}
      />
      {around(
        <Points at={at} close>
          {slides.map(({ title, text }, i) => (
            <p key={title} onPointerMove={(e) => e.pointerType === "mouse" && wait(i)} onPointerLeave={() => window.clearTimeout(waits.current)}>
              <button type="button" className={c.title} aria-current={i === at || undefined} onClick={() => go(i)} onFocus={() => go(i)}>
                {title}
              </button>{" "}
              {text}
            </p>
          ))}
        </Points>,
      )}
    </>
  );
}
