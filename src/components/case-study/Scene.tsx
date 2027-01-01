"use client";

import { useLayoutEffect, useRef, type ReactNode, type Ref } from "react";
import s from "./case.module.css";
import { cx, Swap, type Gap } from "./pieces";
import { useReached } from "./watch";

/** A list of points with a dot at the one that is meant. */
export function Points({ at, close, near, children }: { at: number; close?: boolean; near?: boolean; children: ReactNode[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const list = listRef.current!;
    const place = () => {
      const point = list.children[at] as HTMLElement;
      dotRef.current!.style.transform = `translateY(${point.offsetTop - list.offsetTop}px)`;
    };
    place();
    const resized = new ResizeObserver(place);
    resized.observe(list);
    return () => resized.disconnect();
  }, [at]);
  return (
    <div className={s.list}>
      <span ref={dotRef} aria-hidden="true" className={s.dot} />
      <ul ref={listRef} className={cx(s.points, close && s.close, near && s.near)}>
        {children.map((point, i) => (
          <li key={i} data-point="" className={s.half}>
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

type StaysProps = {
  ref?: Ref<HTMLDivElement>;
  pictureRef?: Ref<HTMLElement>;
  picture: ReactNode;
  /** Wider than the text. */
  broad?: boolean;
  gap?: Gap;
  children: ReactNode;
};

/** A picture that stays at the top of the window while its words go by under it, and leaves with the last of them. */
export function Stays({ ref, pictureRef, picture, broad, gap, children }: StaysProps) {
  return (
    <div ref={ref} className={cx(s.scene, gap && s[gap])}>
      <figure ref={pictureRef} className={cx(s.stays, broad ? s.broad : s.drawn)}>
        {picture}
      </figure>
      {children}
    </div>
  );
}

type Props = {
  /** The picture while a point is read. */
  show: (at: number) => ReactNode;
  /** What it shows then, in a few words. */
  says?: string[];
  label: string;
  broad?: boolean;
  gap?: Gap;
  points: ReactNode[];
  /** They are short, and stand closer together. */
  near?: boolean;
  /** What stands between the picture and the points, or around them. */
  around?: (points: ReactNode) => ReactNode;
};

/** One that acts out each of its points when that is read. */
export default function Scene({ show, says, label, broad, gap, points, near, around = (list) => list }: Props) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const pictureRef = useRef<HTMLElement>(null);
  const at = useReached(sceneRef, "[data-point]", 0.42, pictureRef);
  return (
    <Stays
      ref={sceneRef}
      pictureRef={pictureRef}
      broad={broad}
      gap={gap}
      picture={
        <>
          <div role="img" aria-label={label}>
            {show(at)}
          </div>
          {says && (
            <figcaption className={cx(s.small, s.say)}>
              <Swap at={at} list={says} />
            </figcaption>
          )}
        </>
      }
    >
      {around(
        <Points at={at} near={near}>
          {points}
        </Points>,
      )}
    </Stays>
  );
}
