import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const CALM = "(prefers-reduced-motion: reduce)";
/** Whether the visitor wants things to be there instead of moving. */
export const still = () => window.matchMedia(CALM).matches;
const subscribe = (changed: () => void) => {
  const asked = window.matchMedia(CALM);
  asked.addEventListener("change", changed);
  return () => asked.removeEventListener("change", changed);
};
/** The same for what is rendered. */
export const useStill = () => useSyncExternalStore(subscribe, still, () => false);

const FAR = 100000;

/**
 * Which of several things in a column has come up to a line in the window: the last one whose top is above it, and the first
 * one from the start. The line is that share of the window down, or of what `cover` leaves of it. The browser says so by
 * itself whenever one of them crosses the line, so nothing is measured while the page scrolls.
 */
export function useReached(box: RefObject<HTMLElement | null>, things: string, share: number, cover?: RefObject<HTMLElement | null>) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    let watch: IntersectionObserver | undefined;
    const start = () => {
      watch?.disconnect();
      const above = new Set<Element>();
      const [height, foot] = [window.innerHeight, cover?.current?.offsetHeight ?? 0];
      const line = Math.round(foot + (height - foot) * share);
      watch = new IntersectionObserver(
        (all) => {
          for (const { isIntersecting, target } of all) above[isIntersecting ? "add" : "delete"](target);
          setAt(Math.max(0, above.size - 1));
        },
        { rootMargin: `${FAR}px 0px ${line - height}px 0px` },
      );
      box.current!.querySelectorAll(things).forEach((thing) => watch!.observe(thing));
    };
    start();
    window.addEventListener("resize", start);
    return () => {
      window.removeEventListener("resize", start);
      watch?.disconnect();
    };
  }, [box, things, share, cover]);
  return at;
}

/** Whether something is in sight. What goes on by itself only does so then. */
export function useSeen(ref: RefObject<HTMLElement | null>, share = 0.4) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([{ isIntersecting }]) => setSeen(isIntersecting), { threshold: share });
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, [ref, share]);
  return seen;
}

/** Goes through steps that last that many milliseconds each, again and again, as long as it is on. */
export function useBeat(lasts: readonly number[], on: boolean) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!on) return;
    const timer = window.setTimeout(() => setAt((at + 1) % lasts.length), lasts[at]);
    return () => window.clearTimeout(timer);
  }, [at, lasts, on]);
  return at;
}

/** True once `what` has stayed the same for that many milliseconds: so something can play whenever something new is shown. */
export function useAfter(what: number, ms: number, on = true) {
  const [done, setDone] = useState(-1);
  useEffect(() => {
    if (!on) return;
    const timer = window.setTimeout(() => setDone(what), ms);
    return () => window.clearTimeout(timer);
  }, [what, ms, on]);
  return done === what;
}
