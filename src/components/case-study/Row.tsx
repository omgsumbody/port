"use client";

import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import s from "./case.module.css";
import { LeftIcon, RightIcon } from "./icons";
import { cx, q, type Gap } from "./pieces";
import { still } from "./watch";

export type Goes = { go: (to: number) => void };
type Props = {
  ref?: Ref<Goes>;
  name: string;
  slides: { show: ReactNode; say: ReactNode; words?: ReactNode }[];
  /** How wide one of them is, in 940ths of a wide tile. */
  each?: number;
  /** How tall, if there are words under them: the arrows stay on the level of the labels then. */
  tall?: number;
  gap?: Gap;
  onAt?: (at: number) => void;
};

/** Pictures of one kind in a row that moves sideways: by hand, with its two arrows, or by whoever holds its ref. */
export default function Row({ ref, name, slides, each = 940, tall, gap, onAt }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const aim = useRef<number | null>(null); // where it is on its way to by itself
  const [at, setAt] = useState(0);
  const whole = Math.floor(964 / (each + 24)); // so many can be seen from end to end, with the gaps between them
  const last = Math.max(0, slides.length - whole);

  const settle = (to: number) => {
    setAt(to);
    if (to !== at) onAt?.(to);
  };
  const step = () => {
    const [one, two] = trackRef.current!.firstElementChild!.children as HTMLCollectionOf<HTMLElement>;
    return two.offsetLeft - one.offsetLeft;
  };
  const here = () => Math.max(0, Math.min(last, Math.round(trackRef.current!.scrollLeft / step())));
  const go = (to: number) => {
    const next = Math.max(0, Math.min(last, to));
    if (next === at) return;
    aim.current = next;
    settle(next);
    trackRef.current!.scrollTo({ left: next * step(), behavior: still() ? "auto" : "smooth" });
  };
  useImperativeHandle(ref, () => ({ go }));

  // When it stands still again, it is wherever it is: a hand may have stopped it.
  const rest = useRef(() => {});
  useEffect(() => {
    rest.current = () => {
      aim.current = null;
      settle(here());
    };
  });
  useEffect(() => {
    const track = trackRef.current!;
    let late = 0;
    const stopped = () => rest.current();
    const moving = () => {
      window.clearTimeout(late);
      late = window.setTimeout(stopped, 180); // where the browser doesn't say so
    };
    track.addEventListener("scrollend", stopped);
    track.addEventListener("scroll", moving, { passive: true });
    return () => {
      window.clearTimeout(late);
      track.removeEventListener("scrollend", stopped);
      track.removeEventListener("scroll", moving);
    };
  }, []);

  return (
    <div
      className={cx(s.row, gap && s[gap])}
      style={{ "--each": q(each), "--whole": q(whole * (each + 24) - 24), ...(tall && { "--tall": q(tall) }) } as CSSProperties}
      data-worded={tall ? "" : undefined}
      role="group"
      aria-label={name}
    >
      <div ref={trackRef} className={s.track} onScroll={() => aim.current === null && settle(here())}>
        <div className={s.rail}>
          {slides.map(({ show, say, words }, i) => (
            <figure key={i} className={cx(s.slide, whole === 1 && i !== at && s.next)} onClick={whole === 1 ? () => go(i) : undefined}>
              {show}
              <figcaption>
                <div className={cx(s.small, s.say)}>
                  <span>{say}</span>
                </div>
                {words && <div className={s.words}>{words}</div>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      {last > 0 && (
        <div className={cx(s.small, s.ways)}>
          <button type="button" className={s.tool} data-does="back" aria-label="The one before" aria-disabled={at === 0} onClick={() => go(at - 1)}>
            <LeftIcon />
          </button>
          <button type="button" className={s.tool} data-does="on" aria-label="The next one" aria-disabled={at === last} onClick={() => go(at + 1)}>
            <RightIcon />
          </button>
        </div>
      )}
    </div>
  );
}
