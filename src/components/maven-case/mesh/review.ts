import { useSyncExternalStore } from "react";
import { NEUTRAL, ROUGH, TONES, rephrased, toned } from "./sample";

// One review being written, and what Maven did with it. The screen shows it, and whoever presses something changes it: the
// visitor, or the hand that shows how it works (hand.ts).

export type Block =
  | { id: number; is: "coin"; from: string }
  | { id: number; is: "text"; pill: string; from: string; text: string }
  | { id: number; is: "stopped" }
  | { id: number; is: "failed"; title: string; says: string; again: () => void };

export type State = {
  comments: string; // what is in the form
  draft: string; // what is in Maven
  base: string; // what was in the form when Maven was opened
  open: boolean;
  moving: "in" | "out" | null;
  used: boolean;
  blocks: Block[];
  working: string | null; // what Maven says while it works
  popover: boolean;
  tone: number;
  analyzed: string | null;
  votes: Record<number, "up" | "down" | undefined>;
  whys: Record<number, string | undefined>;
  copied: string | null;
  tip: boolean;
  met: boolean; // the popup that says what Maven is was closed
  nudge: "waiting" | "asking" | "asked";
  undo: { comments: string; base: string } | null;
  turn: number;
};
export type Start = "suggests" | "coin" | "rephrase" | "tone";
export type Outcome = "works" | "fails" | "slow";

export const ENOUGH = 15; // characters, before Maven can do something with them
const [ANSWER, FAIL, LATE, GIVE_UP, OPEN, CLOSE, COPIED, PAUSE] = [2200, 1800, 3000, 7000, 360, 240, 1600, 3000]; // milliseconds

const EMPTY: State = {
  comments: "",
  draft: "",
  base: "",
  open: false,
  moving: null,
  used: false,
  blocks: [],
  working: null,
  popover: false,
  tone: NEUTRAL,
  analyzed: null,
  votes: {},
  whys: {},
  copied: null,
  tip: false,
  met: false,
  nudge: "waiting",
  undo: null,
  turn: 0,
};

export function createReview(start: Start, over: Partial<State> = {}) {
  let id = 0;
  let outcome: Outcome = "works";
  const begin = (): State => {
    if (start === "suggests") return { ...EMPTY, ...over };
    const first: Block =
      start === "rephrase" ? { id: id++, is: "text", pill: "Rephrased", from: ROUGH, text: rephrased(ROUGH, 0) } : { id: id++, is: "coin", from: ROUGH };
    return {
      ...EMPTY,
      open: true,
      used: true,
      met: true,
      nudge: "asked",
      comments: ROUGH,
      draft: ROUGH,
      base: ROUGH,
      analyzed: ROUGH,
      blocks: [first],
      popover: start === "tone",
      turn: start === "rephrase" ? 1 : 0,
      ...over,
    };
  };

  let state = begin();
  const listeners = new Set<() => void>();
  const set = (next: Partial<State>) => {
    state = { ...state, ...next };
    listeners.forEach((changed) => changed());
  };

  const timers = new Set<number>();
  const later = (what: () => void, ms: number) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      what();
    }, ms);
    timers.add(timer);
    return timer;
  };
  const forget = (timer: number) => {
    window.clearTimeout(timer);
    timers.delete(timer);
  };
  let answer: number[] = [];
  let pause = 0;
  const halt = () => {
    answer.forEach(forget);
    answer = [];
  };

  const add = (block: Block) => set({ working: null, blocks: [...state.blocks, block] });
  const run = (kind: "analyze" | "rephrase" | "tone", tone = NEUTRAL) => {
    const from = state.draft;
    halt();
    set({
      popover: false,
      working:
        kind === "analyze"
          ? "Analyzing your draft…"
          : kind === "rephrase"
            ? "Rephrasing your draft…"
            : tone < NEUTRAL
              ? "Making it more direct…"
              : "Making it more diplomatic…",
    });
    const again = () => state.working === null && run(kind, tone);
    if (outcome === "fails") {
      const [title, says] = ["Maven couldn’t finish this", "Something went wrong on our side. Your draft hasn’t changed."];
      answer = [later(() => add({ id: id++, is: "failed", title, says, again }), FAIL)];
    } else if (outcome === "slow") {
      const [title, says] = ["Maven took too long to respond", "Your draft hasn’t changed. Try again in a moment."];
      answer = [
        later(() => set({ working: "Still working. This is taking longer than usual…" }), LATE),
        later(() => add({ id: id++, is: "failed", title, says, again }), GIVE_UP),
      ];
    } else {
      answer = [
        later(() => {
          if (kind === "analyze") {
            set({ analyzed: from });
            add({ id: id++, is: "coin", from });
          } else if (kind === "rephrase") {
            const text = rephrased(from, state.turn);
            set({ turn: state.turn + 1 });
            add({ id: id++, is: "text", pill: "Rephrased", from, text });
          } else add({ id: id++, is: "text", pill: TONES[tone], from, text: toned(from, tone) });
        }, ANSWER),
      ];
    }
  };
  const canUse = () => state.working === null && state.draft !== state.comments;
  const canAnalyze = () => state.working === null && state.draft !== state.analyzed && state.draft.trim().length > 0;
  const close = (use: boolean) => {
    halt();
    const { draft, working } = state;
    set({ moving: "out", popover: false });
    later(() => {
      const blocks: Block[] = working === null ? state.blocks : [...state.blocks, { id: id++, is: "stopped" }];
      const { comments, base } = state;
      set({ open: false, moving: null, working: null, blocks, ...(use && { undo: { comments, base }, comments: draft, base: draft }) });
    }, CLOSE);
  };
  // Maven asks once, when they have stopped typing and the review is still short.
  const waitForPause = () => {
    forget(pause);
    if (state.nudge !== "waiting" || state.used || !state.met) return;
    pause = later(() => {
      const written = state.comments.trim().length;
      if (!state.open && !state.used && written >= ENOUGH && written < 200) set({ nudge: "asking" });
    }, PAUSE);
  };

  return {
    now: () => state,
    listen: (changed: () => void) => {
      listeners.add(changed);
      return () => void listeners.delete(changed);
    },
    canUse,
    canAnalyze,
    write: (field: "comments" | "draft", text: string) => {
      if (field === "draft") return set({ draft: text });
      set({ comments: text, undo: null, nudge: state.nudge === "asking" ? "asked" : state.nudge });
      waitForPause();
    },
    meet: () => {
      set({ met: true });
      waitForPause();
    },
    tip: (tip: boolean) => set({ tip }),
    quiet: () => set({ nudge: "asked" }),
    open: () => {
      const { used, comments, draft, base } = state;
      if (state.open || (!used && comments.trim().length < ENOUGH)) return;
      later(() => set({ moving: null }), OPEN);
      const fresh = !used || draft === base; // nothing was changed in Maven since, so it takes what is in the form now
      set({ open: true, moving: "in", used: true, met: true, nudge: "asked", tip: false, undo: null, popover: false, ...(fresh && { draft: comments, base: comments }) });
      if (!used) run("analyze");
    },
    close: () => close(false),
    use: () => canUse() && close(true),
    undo: () => state.undo && set({ ...state.undo, undo: null }),
    analyze: () => canAnalyze() && run("analyze"),
    rephrase: () => run("rephrase"),
    popover: () => set({ popover: !state.popover, tone: NEUTRAL }),
    tone: (tone: number) => set({ tone }),
    apply: () => state.tone !== NEUTRAL && run("tone", state.tone),
    stop: () => {
      halt();
      add({ id: id++, is: "stopped" });
    },
    vote: (block: number, to: "up" | "down") =>
      set({ votes: { ...state.votes, [block]: state.votes[block] === to ? undefined : to }, whys: { ...state.whys, [block]: undefined } }),
    why: (block: number, why: string) => set({ whys: { ...state.whys, [block]: why } }),
    /** Only what a person copies goes to the clipboard. */
    copy: (key: string, text: string, person: boolean) => {
      if (person) navigator.clipboard?.writeText(text).catch(() => {});
      set({ copied: key });
      later(() => state.copied === key && set({ copied: null }), COPIED);
    },
    next: (to: Outcome) => (outcome = to),
    reset: () => {
      timers.forEach(forget);
      set(begin());
    },
    end: () => timers.forEach(forget),
  };
}
export type Review = ReturnType<typeof createReview>;
export const useReview = (review: Review) => useSyncExternalStore(review.listen, review.now, review.now);
