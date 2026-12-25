"use client";

import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { still } from "@/components/case-study/watch";
import { Checks, Copy, DownIcon, Formats, Pill, Rainbow, Reworded, ShutIcon, Slider, TitleBar, UpIcon } from "./bits";
import m from "./mesh.module.css";
import type { Block, Review, State } from "./review";
import { ASKS, has, NEUTRAL, TONES } from "./sample";

const REASONS = ["Wrong tone", "Not correct", "Something else"];

function Answer({ block, review, state }: { block: Block; review: Review; state: State }) {
  if (block.is === "stopped") return <p className={m.quiet}>You stopped this response.</p>;
  if (block.is === "failed")
    return (
      <div className={m.answer}>
        <p className={m.failed}>{block.title}</p>
        <p className={m.quiet}>{block.says}</p>
        <button type="button" className={m.link} style={{ alignSelf: "flex-start" }} onClick={block.again}>
          Retry
        </button>
      </div>
    );
  const key = (part = "") => `${block.id}-${part}`;
  if (block.is === "coin") {
    const old = state.draft !== block.from;
    const all = Object.values(has(block.from)).every(Boolean);
    return (
      <div className={m.answer}>
        <strong className={old ? m.old : undefined}>{old ? "Your draft changed since this analysis" : all ? "Well done, your draft is perfect!" : "Points to make the draft better"}</strong>
        <Checks text={block.from} copied={(part) => state.copied === key(part)} onCopy={(part, text, person) => review.copy(key(part), text, person)} />
        {!old && <p className={m.small}>Last analyzed just now</p>}
      </div>
    );
  }
  const [vote, why] = [state.votes[block.id], state.whys[block.id]];
  return (
    <div className={m.answer}>
      <div className={m.heads}>
        Here is your draft
        <Pill>{block.pill}</Pill>
      </div>
      <Reworded from={block.from} to={block.text} />
      <div className={m.after}>
        <button type="button" className={m.icon} aria-label="Good response" aria-pressed={vote === "up"} onClick={() => review.vote(block.id, "up")}>
          <UpIcon />
        </button>
        <button type="button" className={m.icon} aria-label="Bad response" aria-pressed={vote === "down"} data-go="down" onClick={() => review.vote(block.id, "down")}>
          <DownIcon />
        </button>
        <Copy what="this draft" go="answer" copied={state.copied === key()} onCopy={(person) => review.copy(key(), block.text, person)} />
      </div>
      {vote === "down" &&
        (why ? (
          <p role="status" className={m.small}>
            Thanks. You said: {why.toLowerCase()}.
          </p>
        ) : (
          <>
            <p>What was wrong?</p>
            <div className={m.reasons}>
              {REASONS.map((reason) => (
                <button key={reason} type="button" onClick={() => review.why(block.id, reason)}>
                  {reason}
                </button>
              ))}
            </div>
          </>
        ))}
    </div>
  );
}

/** Maven, open inside the question: its answers on the left, the manager's own draft on the right. */
export default function Window({ review, state, theirs }: { review: Review; state: State; theirs?: boolean }) {
  const { draft, blocks, working, popover, tone, votes, whys, moving } = state;
  const windowRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const busy = working !== null;

  // The newest answer is always in sight.
  useEffect(() => {
    const panel = panelRef.current!;
    panel.scrollTo({ top: panel.scrollHeight, behavior: still() ? "auto" : "smooth" });
  }, [blocks, busy, votes, whys]);
  // Whoever opened it goes on in it. The hand that only shows things leaves the keyboard where it is.
  const opened = useRef(false);
  useEffect(() => {
    if (!theirs || moving !== "in") return;
    opened.current = true;
    windowRef.current!.focus({ preventScroll: true });
  }, [theirs, moving]);
  const keys = (e: KeyboardEvent) => {
    // Tab stays inside until it is closed. Where it was open from the start, Tab also leads past it.
    if (e.key === "Tab" && opened.current) {
      const all = [...windowRef.current!.querySelectorAll<HTMLElement>(":is(button, textarea, input):not(:disabled)")];
      const [first, last] = [all[0], all.at(-1)!];
      if (e.target !== (e.shiftKey ? first : last) && !(e.shiftKey && e.target === windowRef.current)) return;
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
    if (e.key !== "Escape") return;
    e.stopPropagation();
    if (popover) review.popover();
    else review.close();
  };

  return (
    <div ref={windowRef} role="dialog" aria-label={`Maven. ${ASKS}`} tabIndex={-1} className={m.window} data-moving={moving ?? undefined} onKeyDown={keys}>
      <TitleBar>
        <button type="button" className={m.icon} aria-label="Close Maven" data-go="close" onClick={review.close}>
          <ShutIcon size={20} />
        </button>
      </TitleBar>
      <Rainbow pale />
      <div ref={panelRef} className={m.panel} data-theirs={theirs || undefined} aria-live={theirs ? "polite" : undefined}>
        {blocks.map((block) => (
          <div key={block.id} className={m.block}>
            <Answer block={block} review={review} state={state} />
          </div>
        ))}
        {busy && (
          <div className={m.busy}>
            <p className={m.working}>{working}</p>
            <div aria-hidden="true" className={m.bones}>
              {[94, 86, 62].map((width, i) => (
                <i key={width} style={{ width: `${width}%`, animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
      </div>
      <label htmlFor={id} className={m.label} style={{ top: 59, left: 415, color: "inherit" }}>
        Your final draft
      </label>
      <div className={m.draft}>
        {busy && <i aria-hidden="true" />}
        <div>
          <textarea id={id} className={m.text} data-go="draft" value={draft} disabled={busy} onChange={(e) => review.write("draft", e.target.value)} />
          <Formats />
        </div>
      </div>
      <div className={m.tools}>
        <button type="button" className={m.link} data-go="tone" disabled={busy} aria-expanded={popover} onClick={review.popover}>
          Change Tone
        </button>
        <button type="button" className={m.link} data-go="rephrase" disabled={busy} onClick={review.rephrase}>
          Rephrase
        </button>
        <button type="button" className={m.link} data-go="analyze" disabled={!review.canAnalyze()} onClick={review.analyze}>
          Analyze
        </button>
        {busy ? (
          <button type="button" className={m.main} onClick={review.stop}>
            <i aria-hidden="true" />
            Stop
          </button>
        ) : (
          <button type="button" className={m.main} data-go="use" disabled={!review.canUse()} onClick={review.use}>
            Use This
          </button>
        )}
      </div>
      {popover && !busy && (
        <div role="dialog" aria-label="Change tone" className={m.popover}>
          <Slider>
            <input
              type="range"
              className={m.range}
              data-go="slider"
              min={0}
              max={4}
              value={tone}
              aria-label="Tone, from direct to diplomatic"
              aria-valuetext={TONES[tone]}
              onChange={(e) => review.tone(Number(e.target.value))}
            />
          </Slider>
          <p aria-hidden="true" className={m.name} data-on={tone !== NEUTRAL || undefined}>
            {tone !== NEUTRAL && TONES[tone]}
          </p>
          <div className={m.choose}>
            <button type="button" className={m.link} onClick={review.popover}>
              Cancel
            </button>
            <button type="button" className={m.outlined} data-go="apply" disabled={tone === NEUTRAL} onClick={review.apply}>
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
