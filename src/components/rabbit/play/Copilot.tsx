"use client";

import { useRef, useState } from "react";
import s from "@/components/case-study/case.module.css";
import { Tile } from "@/components/case-study/pieces";
import { useTyped } from "@/components/case-study/Summarize";
import r from "../rabbit.module.css";
import { Icon, k, Person } from "../ui";
import { useOnce } from "./once";

const FIRST = "Maya did great work this half. Calibration went really well.";
const ASKS = [
  { ask: "Make it more specific", says: "Maya shipped the calibration view two weeks early, and most managers finished in one sitting.", from: ["Goal: Calibration", "1:1 on 12 May"] },
  { ask: "Add something to work on", says: "Next half, Maya could bring the engineers in earlier. Two of the handoffs needed a second round.", from: ["Peer feedback", "Project notes"] },
  { ask: "Make it shorter", says: "A strong half: calibration shipped two weeks early.", from: ["Goal: Calibration"] },
];
const STATES = [
  { name: "Prompting", uses: 122, does: "suggests what to ask" },
  { name: "Streaming", uses: 66, does: "writes, and can be watched" },
  { name: "Cited suggestion", uses: 100, does: "shows where the answer comes from" },
];

/** The AI panel next to a review. It suggests, writes and shows its sources, and what it wrote can be taken over. */
export default function Copilot() {
  const [asked, setAsked] = useState<number>();
  const [review, setReview] = useState(FIRST);
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const ask = useOnce(box, setAsked, 0, true, 1200);
  const answer = ASKS[asked ?? 0];
  const { typed, typing } = useTyped(answer.says, asked !== undefined, 24);
  const state = asked === undefined ? 0 : typing || !typed ? 1 : 2;
  /** What was pressed goes away, so the panel itself keeps the keyboard's place. */
  const go = (to: number | undefined) => {
    ask(to as number);
    panel.current!.focus({ preventScroll: true });
  };
  const { name, uses, does } = STATES[state];
  return (
    <Tile
      say={
        <>
          <b>{name}</b>: the panel {does}. Inserted {uses} times in 2026
        </>
      }
      right={
        <button
          type="button"
          className={s.tool}
          onClick={() => {
            setReview(FIRST);
            ask(undefined as unknown as number);
          }}
        >
          Start over
        </button>
      }
    >
      <div ref={box} className={r.panelOf} data-own="">
        <div>
          <p>
            <Person size={34} />
            <span>
              <b>Maya Rao</b>
              Your review of the last half
            </span>
          </p>
          <svg viewBox="0 0 120 24" role="img" aria-label="Four out of five">
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d="M0-8l2.5 5.2 5.7.8-4.1 4 1 5.700L0 5l-5.1 2.7 1-5.7-4.1-4 5.7-.8z" transform={`translate(${11 + i * 24} 12)`} fill={i < 4 ? "#FFC200" : "#CFD7DF"} />
            ))}
          </svg>
          <p key={review} data-new={review !== FIRST || undefined}>
            {review}
          </p>
        </div>
        <div ref={panel} tabIndex={-1} role="group" aria-label="Coaching Copilot">
          <p>
            <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: k(20) }}>
              <path d="M10 3Q11.5 10.5 19 12 11.5 13.5 10 21 8.5 13.5 1 12 8.5 10.5 10 3ZM19 2q.6 2.9 3.5 3.500Q19.6 6.1 19 9 18.4 6.1 15.5 5.5 18.4 4.9 19 2Z" fill="#1565BC" />
            </svg>
            <b>Coaching Copilot</b>
          </p>
          {state === 0 ? (
            <div>
              <span>What would help?</span>
              {ASKS.map(({ ask: says }, i) => (
                <button key={says} type="button" onClick={() => go(i)}>
                  {says}
                  <Icon is="send" size={16} />
                </button>
              ))}
            </div>
          ) : (
            <div aria-live="polite">
              <span>{answer.ask}</span>
              <p>
                {typed}
                {state === 1 && <i />}
              </p>
              <div data-on={state === 2 || undefined}>
                {answer.from.map((source, i) => (
                  <small key={source}>
                    <b>{i + 1}</b> {source}
                  </small>
                ))}
              </div>
              <div data-on={state === 2 || undefined} inert={state !== 2}>
                <button
                  type="button"
                  onClick={() => {
                    setReview(asked === 1 ? `${FIRST} ${answer.says}` : answer.says);
                    go(undefined);
                  }}
                >
                  Use it
                </button>
                <button type="button" onClick={() => go(undefined)}>
                  Ask something else
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Tile>
  );
}
