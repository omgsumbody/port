"use client";

import { createContext, useContext, useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";

// Every slide plays against the player's clock. Pausing, holding, restarting and the end of
// the slide all come from that one clock, so a slide's own animation can never drift from
// its progress bar.

export type SlideClock = {
  /** Time spent on the slide so far, in milliseconds. */
  now: () => number;
  /** How long the slide plays, in milliseconds. */
  duration: number;
  /** Called on every frame the slide plays, with the time spent so far. Returns an unsubscribe. */
  subscribe: (listener: (ms: number) => void) => () => void;
  /** The visitor asked for reduced motion: show end states instead of animating. */
  reduced: boolean;
};

const none = () => () => {};

/**
 * The clock of a slide that isn't playing, e.g. the next story's slide while the cube turns.
 * It holds the slide on its first frame, so a slide's first frame shouldn't be empty.
 */
export const STILL_CLOCK: SlideClock = { now: () => 0, duration: 0, subscribe: none, reduced: false };
export const STILL_CLOCK_REDUCED: SlideClock = { ...STILL_CLOCK, reduced: true };

export const SlideClockContext = createContext<SlideClock>(STILL_CLOCK);

export const useSlideClock = () => useContext(SlideClockContext);

/**
 * Builds a paused GSAP timeline that the slide's clock scrubs. Write the slide's animation as a
 * normal timeline; the player decides when it moves. `scope` limits selector text to the slide.
 */
export function useSlideTimeline(build: (tl: gsap.core.Timeline) => void, scope?: RefObject<HTMLElement | null>) {
  const clock = useSlideClock();

  useLayoutEffect(() => {
    let tl: gsap.core.Timeline | null = null;
    const ctx = gsap.context(() => {
      tl = gsap.timeline({ paused: true });
      build(tl);
    }, scope?.current ?? undefined);

    const seek = (ms: number) => {
      if (!tl) return;
      if (clock.reduced) tl.progress(1);
      else tl.time(Math.min(ms / 1000, tl.duration()));
    };
    seek(clock.now());
    const unsubscribe = clock.subscribe(seek);

    return () => {
      unsubscribe();
      ctx.revert();
    };
    // Built once per slide mount: the player remounts a slide whenever it starts playing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock]);
}
