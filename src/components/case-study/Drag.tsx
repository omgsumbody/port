"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import s from "./case.module.css";
import { glide } from "./glide";

/** Something wider than its frame, to be dragged along. A finger and the arrow keys move it by themselves, this is for the mouse. */
export default function Drag({ label, children }: { label: string; children: ReactNode }) {
  const hand = useRef<{ x: number; at: number; speed: number } | null>(null);
  const stop = useRef(() => {});

  const take = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button) return;
    stop.current();
    e.currentTarget.setPointerCapture(e.pointerId);
    hand.current = { x: e.clientX, at: e.timeStamp, speed: 0 };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!hand.current) return;
    const by = hand.current.x - e.clientX;
    e.currentTarget.scrollLeft += by;
    hand.current = { x: e.clientX, at: e.timeStamp, speed: by / Math.max(1, e.timeStamp - hand.current.at) };
  };
  const drop = (e: PointerEvent<HTMLDivElement>) => {
    const [box, from] = [e.currentTarget, hand.current];
    hand.current = null;
    if (from && e.timeStamp - from.at < 60) stop.current = glide(from.speed, 0, (x) => (box.scrollLeft += x));
  };

  return (
    <div
      className={s.drag}
      role="group"
      aria-label={label}
      tabIndex={0}
      onPointerDown={take}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
      onWheel={() => stop.current()}
    >
      {children}
    </div>
  );
}
