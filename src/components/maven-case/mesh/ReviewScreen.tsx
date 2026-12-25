"use client";

import { useEffect, useId, useRef } from "react";
import { Bird, ChartIcon, ChevronIcon, Copy, DownIcon, Formats, InfoIcon, Mark, Rainbow, ShutIcon, UpIcon } from "./bits";
import m from "./mesh.module.css";
import { ENOUGH, useReview, type Review, type State } from "./review";
import { ASKS, GOAL, NOTES, RATING } from "./sample";
import Window from "./Window";

/** What Mesh already knows about the person, next to the question. */
export function Suggests({ copied, onCopy }: { copied?: string | null; onCopy?: (key: string, text: string, person: boolean) => void }) {
  return (
    <>
      <div>
        <Mark />
        Maven Suggests
        <InfoIcon />
      </div>
      <Rainbow />
      <ul className={m.notes}>
        {NOTES.map(([where, what], i) => (
          <li key={where}>
            <p>
              <strong>{where}</strong> {what}
            </p>
            <Copy what={what} go={`note-${i}`} copied={copied === `note-${i}`} onCopy={(person) => onCopy?.(`note-${i}`, what, person)} />
          </li>
        ))}
      </ul>
    </>
  );
}

function Form({ review, state }: { review: Review; state: State }) {
  const { comments, draft, used, met, nudge, undo, tip, open, copied } = state;
  const id = useId();
  const unlocked = used || comments.trim().length >= ENOUGH;
  const waiting = used && draft !== comments;
  return (
    <div className={m.form} inert={open}>
      <div className={m.goal}>
        <svg width="52" height="16" viewBox="0 0 52 16" fill="none" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M.8 8a7.2 7.2 0 1 0 14.4 0A7.2 7.2 0 0 0 .8 8Zm4.5-1.1L8 9.6l2.7-2.7" stroke="#1565bc" />
          <path d="M33.4 8a6.6 6.6 0 1 0 13.2 0 6.6 6.6 0 0 0-13.2 0Zm3.2 0a3.4 3.4 0 1 0 6.8 0 3.4 3.4 0 0 0-6.8 0ZM40 8h.01" stroke="#7651bc" />
        </svg>
        <strong>{GOAL}</strong>
        <span className={m.rating}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#44812f" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="6" cy="6" r="5.3" />
            <path d="M3.8 6.1 5.3 7.6 8.2 4.6" />
          </svg>
          {RATING}
        </span>
      </div>

      <div aria-hidden="true" className={m.rail}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M4 1.8h6.8L14 5v11.2H4zM10.6 1.8V5.2H14M6.4 9h5.2M6.4 12h5.2" />
        </svg>
        {[59, 108, 157].map((top) => (
          <i key={top} style={{ top }} />
        ))}
        <span>
          <ChartIcon />
        </span>
      </div>

      <div className={m.side}>
        <div className={m.suggests}>
          <Suggests copied={copied} onCopy={review.copy} />
          <Rainbow />
          <div className={m.useful}>
            Is this useful?
            <UpIcon size={18} />
            <DownIcon size={18} />
          </div>
        </div>
        <div className={m.summary}>
          Goal Summary
          <span className={m.outlined}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8.5 1.5h4v4M12.5 1.5 6.8 7.2M11 8.5v3.2a.8.8 0 0 1-.8.8H2.3a.8.8 0 0 1-.8-.8V3.8a.8.8 0 0 1 .8-.8h3.2" />
            </svg>
            Open Goal
          </span>
        </div>
      </div>

      <div className={m.ask}>
        <p>{ASKS}</p>
        <p className={m.label} style={{ top: 36 }}>
          Assessment*
        </p>
        <div className={m.select}>
          {RATING}
          <ChevronIcon />
        </div>
        <label htmlFor={id} className={m.label} style={{ top: 114 }}>
          Comments*
        </label>
        <div className={m.box}>
          <textarea
            id={id}
            className={m.text}
            data-go="comments"
            value={comments}
            placeholder="Write at least 15 characters about what they did, then let Maven help shape it. You can also copy from Maven Suggests."
            onChange={(e) => review.write("comments", e.target.value)}
          />
          <Formats />
          <div className={m.corner} data-asks={nudge === "asking" || undefined}>
            <button
              type="button"
              className={m.bird}
              data-go="bird"
              aria-disabled={!unlocked}
              aria-label={unlocked ? `Improve with Maven${waiting ? ". A draft is waiting" : ""}` : `Improve with Maven. Enter a minimum of ${ENOUGH} characters.`}
              onClick={review.open}
              onPointerEnter={() => review.tip(true)}
              onPointerLeave={() => review.tip(false)}
              onFocus={() => review.tip(true)}
              onBlur={() => review.tip(false)}
            >
              <Bird />
              {unlocked && "Improve with Maven"}
              {waiting && <i aria-hidden="true" />}
            </button>
          </div>
        </div>
        {!unlocked && tip && (
          <p role="tooltip" className={m.says} style={{ bottom: 103, width: 350 }}>
            To improve the quality of your review and rephrase it using Mesh AI, please enter a minimum of 15 characters.
          </p>
        )}
        {unlocked && !met && (
          <div role="group" aria-label="Meet Maven" className={`${m.says} ${m.meet}`} data-tip="" style={{ bottom: 111 }}>
            <div>
              <strong>Meet Maven</strong>
              <button type="button" className={m.icon} aria-label="Close" onClick={review.meet}>
                <ShutIcon />
              </button>
            </div>
            <p>You can rephrase, adjust tonality and analyze your written review. Your review will never change unless you edit it.</p>
            <button type="button" data-go="met" onClick={review.meet}>
              Got it
            </button>
          </div>
        )}
        {nudge === "asking" && (
          <div role="status" className={m.says} data-tip="" style={{ bottom: 111, width: 250, display: "flex", alignItems: "center", padding: "6px 6px 6px 12px" }}>
            <span style={{ flex: 1 }}>Want to check what’s missing?</span>
            <button type="button" className={m.icon} aria-label="Close" onClick={review.quiet}>
              <ShutIcon />
            </button>
          </div>
        )}
        <div className={m.foot}>
          {undo && (
            <p role="status" className={m.done}>
              Your draft is in the review.
              <button type="button" className={m.link} data-go="undo" onClick={review.undo}>
                Undo
              </button>
            </p>
          )}
          <button type="button" className={m.outlined}>
            Next Goal
            <ChevronIcon turn={-90} />
          </button>
        </div>
      </div>
    </div>
  );
}

/** One question of a review: the form, and Maven when it is open. `theirs` means that a visitor is at it. */
export default function ReviewScreen({ review, theirs }: { review: Review; theirs?: boolean }) {
  const state = useReview(review);
  // When Maven closes, whoever was in it is back at the button that opened it.
  const formRef = useRef<HTMLDivElement>(null);
  const was = useRef(state.open);
  useEffect(() => {
    if (theirs && was.current && !state.open) formRef.current!.querySelector<HTMLElement>("[data-go=bird]")!.focus({ preventScroll: true });
    was.current = state.open;
  }, [theirs, state.open]);
  useEffect(() => review.end, [review]);
  return (
    <div ref={formRef}>
      <Form review={review} state={state} />
      {state.open && <Window review={review} state={state} theirs={theirs} />}
    </div>
  );
}
