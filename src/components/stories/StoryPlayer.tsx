"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import gsap from "gsap";
import { STILL_CLOCK, STILL_CLOCK_REDUCED, SlideClockContext, type SlideClock } from "./clock";
import { isPreloaded, preloadImage } from "./preload";
import { markSeen, startSlideFor } from "./seen";
import type { Story, StoryTone } from "./types";

// Instagram's story viewer, gesture for gesture. Tap the right of the screen for the next slide
// and the left third for the previous one. Hold to pause; the chrome hides while you hold. Swipe
// sideways to turn the cube to the next or previous story. Close with the X. A story grows out
// of its circle and shrinks back into it, and opening adds a history entry, so Back closes it.

const HOLD_MS = 180; // a press longer than this is a hold, not a tap
const TAP_SLOP = 10; // px a finger can wander and still count as a tap
const BACK_ZONE = 1 / 3; // share of the width, from the left, that goes back
const COMMIT = 0.22; // share of the width a swipe travels before it turns the cube
const FLICK = 0.45; // px per ms; a faster swipe turns however short it is
const INTERACTIVE = "button, a, input, select, textarea, label, [data-story-interactive]";

/** Why the clock is stopped. It runs only when there is no reason left. */
type Reason = "user" | "press" | "hidden" | "motion" | "loading";

type FaceEls = { el: HTMLElement; shade: HTMLElement };

/** What timers and listeners call, kept current after every render. */
type Actions = {
  tick: (dt: number) => void;
  next: () => void;
  prev: () => void;
  close: (fromHistory?: boolean) => void;
  togglePause: () => void;
};

type Press = {
  id: number;
  x: number;
  y: number;
  lastX: number;
  lastT: number;
  v: number;
  mode: "tap" | "swipe" | "scroll";
  held: boolean;
  timer: number;
};

const TONES: Record<StoryTone, { bg: string; fg: string; track: string; sub: string }> = {
  light: { bg: "#f8f8f6", fg: "#121212", track: "rgba(18, 18, 18, 0.18)", sub: "#6b6964" },
  dark: { bg: "#121212", fg: "#ffffff", track: "rgba(255, 255, 255, 0.36)", sub: "rgba(255, 255, 255, 0.72)" },
};

const cornerRadius = () => (window.matchMedia("(min-width: 768px)").matches ? 24 : 0);

/** Where the frame sits when it isn't animating. Its wrapper never moves, so this holds mid-tween too. */
const frameBox = (frame: HTMLElement) => (frame.parentElement ?? frame).getBoundingClientRect();

/**
 * How the frame is drawn while it opens or closes: moved, scaled and clipped. Kept as plain
 * numbers so a close can start from wherever an unfinished open left off.
 */
type Shape = { x: number; y: number; scale: number; inset: number; round: number };

const OPEN_SHAPE = (): Shape => ({ x: 0, y: 0, scale: 1, inset: 0, round: cornerRadius() });

/** The frame drawn as what it opens from, `o`: scaled down onto it and clipped to its shape, a circle unless it is told how round. */
function originShape(o: DOMRect, r: DOMRect, round = o.width / 2): Shape {
  const scale = o.width / r.width;
  return {
    x: o.left + o.width / 2 - (r.left + r.width / 2),
    y: o.top + o.height / 2 - (r.top + r.height / 2),
    scale,
    inset: Math.max(0, (r.height - o.height / scale) / 2),
    round: round / scale,
  };
}

function drawShape(frame: HTMLElement, s: Shape) {
  frame.style.willChange = "transform"; // painted once, and only scaled from then on
  frame.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) scale(${s.scale})`;
  frame.style.clipPath = `inset(${s.inset}px 0px round ${s.round}px)`;
}

function clearShape(frame: HTMLElement) {
  frame.style.willChange = "";
  frame.style.transform = "";
  frame.style.clipPath = "";
}

function trapFocus(e: KeyboardEvent, root: HTMLElement | null) {
  if (!root) return;
  const items = Array.from(root.querySelectorAll<HTMLElement>("button, a[href], [tabindex]:not([tabindex='-1'])")).filter(
    (el) => !el.closest("[inert]") && el.offsetParent !== null,
  );
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || active === root)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}

export type StoryPlayerProps = {
  stories: Story[];
  /** Index of the story to open on. */
  startStory: number;
  /** Slide to open that story on. Defaults to its first unwatched slide. */
  startSlide?: number;
  /** Where a story's circle is on the page, so the player can grow out of it and shrink back in. */
  originOf?: (storyId: string) => DOMRect | null;
  /** How round the corners of that are, in CSS pixels, if it isn't a circle. */
  originRound?: number;
  /** A bar fixed under the stories, e.g. Resume and LinkedIn. It hides while the visitor holds. */
  footer?: ReactNode;
  /** Called once the close animation has finished; unmount the player then. */
  onClose: () => void;
  /** Called whenever a different story starts showing. */
  onStoryChange?: (storyId: string) => void;
  /** Called whenever a slide starts showing. The first is 1. It has to stay the same function. */
  onSlide?: (storyId: string, nth: number) => void;
  /** Where focus goes back to after closing, usually the circle that opened it. */
  returnFocusTo?: HTMLElement | null;
  /** URL search param that names the open story. */
  param?: string;
  /** Accessible name of the viewer. */
  label?: string;
};

export default function StoryPlayer({
  stories,
  startStory,
  startSlide,
  originOf,
  originRound,
  footer,
  onClose,
  onStoryChange,
  onSlide,
  returnFocusTo,
  param = "story",
  label = "Stories",
}: StoryPlayerProps) {
  const [reduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [index, setIndex] = useState(startStory);
  const [slide, setSlide] = useState(
    () => startSlide ?? startSlideFor(stories[startStory].id, stories[startStory].slides.length),
  );
  // The slide each story was left on during this visit, so turning back lands where you were.
  const [entries, setEntries] = useState<Record<string, number>>({});
  const [userPaused, setUserPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusBack] = useState(() => returnFocusTo ?? null);

  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  // Latest values for timers, gestures and listeners, which outlive a render.
  const live = useRef({ index, slide, entries, stories, onClose, onStoryChange, originOf });
  const elapsed = useRef(0);
  const ended = useRef(false);
  const reasons = useRef(new Set<Reason>(["motion"])); // held until the open animation lands
  const listeners = useRef(new Set<(ms: number) => void>());
  const faces = useRef(new Map<string, FaceEls>());
  const turn = useRef({ p: 0 }); // -1…1: how far the cube has turned towards the previous or next story
  const turnTween = useRef<gsap.core.Tween | null>(null);
  const shape = useRef<Shape | null>(null); // set only while the frame grows or shrinks
  const press = useRef<Press | null>(null);
  const closing = useRef(false);
  const pushed = useRef(false);
  const historySet = useRef(false);
  const actions = useRef<Actions>({ tick: () => {}, next: () => {}, prev: () => {}, close: () => {}, togglePause: () => {} });

  // ─── Clock ───

  const durationNow = () => {
    const { stories: all, index: i, slide: s } = live.current;
    return all[i].slides[s].duration;
  };

  const paint = () => {
    const d = durationNow();
    if (fillRef.current) fillRef.current.style.transform = `scaleX(${d > 0 ? Math.min(elapsed.current / d, 1) : 0})`;
    listeners.current.forEach((fn) => fn(elapsed.current));
  };

  const restartClock = () => {
    elapsed.current = 0;
    ended.current = false;
  };

  const tick = (dt: number) => {
    if (closing.current || reasons.current.size > 0) return;
    const d = durationNow();
    elapsed.current = Math.min(elapsed.current + dt, d);
    paint();
    if (elapsed.current >= d && !ended.current) {
      ended.current = true;
      next();
    }
  };

  const busy = () => closing.current || reasons.current.has("motion");

  const goSlide = (n: number) => {
    live.current.slide = n;
    restartClock();
    setSlide(n);
  };

  // ─── Cube ───

  /** Places every rendered story face for the current turn. */
  const applyTurn = () => {
    const p = turn.current.p;
    const w = stageRef.current?.clientWidth || window.innerWidth;
    // A real cube's edge would poke out of the screen mid-turn; push it back so it stays inside.
    const push = 0.21 * w * Math.sin(Math.PI * Math.min(Math.abs(p), 1));
    const { stories: all, index: current } = live.current;
    faces.current.forEach(({ el, shade }, id) => {
      const rel = all.findIndex((s) => s.id === id) - current - p;
      if (Math.abs(rel) >= 1) {
        el.style.visibility = "hidden";
        el.style.transform = "";
        el.style.opacity = "";
        shade.style.opacity = "0";
        return;
      }
      el.style.visibility = "visible";
      if (reduced) {
        el.style.opacity = String(1 - Math.abs(rel));
        return;
      }
      el.style.transform =
        rel === 0 ? "" : `translateZ(${-w / 2 - push}px) rotateY(${rel * 90}deg) translateZ(${w / 2}px)`;
      shade.style.opacity = String(Math.abs(rel) * 0.5);
    });
  };

  const turnTo = (target: number, onDone: () => void, fromSwipe = false) => {
    turnTween.current?.kill();
    reasons.current.add("motion");
    const distance = Math.abs(target - turn.current.p);
    turnTween.current = gsap.to(turn.current, {
      p: target,
      duration: reduced ? 0.2 : Math.max(0.14, (fromSwipe ? 0.34 : 0.48) * distance),
      ease: fromSwipe ? "power2.out" : "power2.inOut",
      onUpdate: applyTurn,
      onComplete: () => {
        turnTween.current = null;
        onDone();
      },
    });
  };

  /** The cube has turned all the way: the neighbouring story becomes the one playing. */
  const commitTurn = (dir: 1 | -1) => {
    const { stories: all, index: from, slide: leftOn, entries: map } = live.current;
    const to = from + dir;
    const arriving = all[to];
    const nextEntries = { ...map, [all[from].id]: leftOn };
    const entry = map[arriving.id] ?? startSlideFor(arriving.id, arriving.slides.length);
    live.current = { ...live.current, index: to, slide: entry, entries: nextEntries };
    restartClock();
    turn.current.p = 0;
    setEntries(nextEntries);
    setIndex(to);
    setSlide(entry);
    applyTurn();
    reasons.current.delete("motion");
    reasons.current.delete("press");
  };

  // ─── Navigation ───

  const next = () => {
    if (busy()) return;
    const { stories: all, index: i, slide: s } = live.current;
    if (s < all[i].slides.length - 1) goSlide(s + 1);
    else if (i < all.length - 1) turnTo(1, () => commitTurn(1));
    else close();
  };

  const prev = () => {
    if (busy()) return;
    const { stories: all, index: i, slide: s, entries: map } = live.current;
    if (s > 0) {
      goSlide(s - 1);
    } else if (i > 0) {
      // Back from a story's first slide lands on the last slide of the story before.
      const before = all[i - 1];
      const nextEntries = { ...map, [before.id]: before.slides.length - 1 };
      live.current.entries = nextEntries;
      setEntries(nextEntries);
      reasons.current.add("motion");
      // Let that face render its last slide before the cube turns to it.
      requestAnimationFrame(() => turnTo(-1, () => commitTurn(-1)));
    } else {
      restartClock();
      paint();
    }
  };

  const togglePause = () => {
    const paused = !reasons.current.has("user");
    if (paused) reasons.current.add("user");
    else reasons.current.delete("user");
    setUserPaused(paused);
  };

  // ─── Open and close ───

  const close = (fromHistory = false) => {
    if (closing.current) return;
    closing.current = true;
    turnTween.current?.kill();
    turnTween.current = null;
    reasons.current.add("motion");

    if (!fromHistory) {
      if (pushed.current) {
        pushed.current = false;
        window.history.back();
      } else {
        const url = new URL(window.location.href);
        url.searchParams.delete(param);
        window.history.replaceState(window.history.state, "", url);
      }
    }

    const done = () => live.current.onClose();
    const frame = frameRef.current;
    const backdrop = backdropRef.current;
    if (!frame || !backdrop) return done();
    gsap.killTweensOf([frame, backdrop]);
    if (shape.current) gsap.killTweensOf(shape.current);
    gsap.to(backdrop, { opacity: 0, duration: 0.28, ease: "power1.in" });

    const { stories: all, index: i, originOf: origin } = live.current;
    const o = reduced ? null : (origin?.(all[i].id) ?? null);
    if (!o) {
      gsap.to(frame, { opacity: 0, scale: 0.96, duration: 0.2, ease: "power2.in", onComplete: done });
      return;
    }
    // Start from wherever the frame is, even halfway through opening.
    const s = shape.current ?? OPEN_SHAPE();
    shape.current = s;
    // The last stretch fades, so the story melts into the circle's own picture instead of swapping.
    gsap.to(frame, { opacity: 0, duration: 0.12, delay: 0.22, ease: "power1.in" });
    gsap.to(s, {
      ...originShape(o, frameBox(frame), originRound),
      duration: 0.34,
      ease: "power3.inOut",
      onUpdate: () => drawShape(frame, s),
      onComplete: done,
    });
  };

  // ─── Gestures ───

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (press.current || busy()) return;
    if ((e.target as Element).closest(INTERACTIVE)) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // The pointer is already gone; the press still works without capture.
    }
    reasons.current.add("press"); // the story stops the moment a finger lands, as on Instagram
    const p: Press = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
      mode: "tap",
      held: false,
      timer: 0,
    };
    p.timer = window.setTimeout(() => {
      if (press.current === p && p.mode === "tap") {
        p.held = true;
        setHolding(true);
      }
    }, HOLD_MS);
    press.current = p;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || e.pointerId !== p.id) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (p.mode === "tap") {
      if (Math.hypot(dx, dy) < TAP_SLOP) return;
      clearTimeout(p.timer);
      if (p.held) {
        p.held = false;
        setHolding(false);
      }
      p.mode = Math.abs(dx) > Math.abs(dy) ? "swipe" : "scroll";
    }
    if (p.mode !== "swipe") return;

    const w = stageRef.current?.clientWidth || window.innerWidth;
    const { stories: all, index: i } = live.current;
    let t = -dx / w;
    // Past the first or last story the cube resists, like a rubber band.
    if ((t > 0 && i >= all.length - 1) || (t < 0 && i <= 0)) t *= 0.35;
    turn.current.p = Math.max(-1, Math.min(1, t));
    applyTurn();

    const dt = e.timeStamp - p.lastT;
    if (dt > 0) {
      p.v = 0.7 * ((e.clientX - p.lastX) / dt) + 0.3 * p.v;
      p.lastX = e.clientX;
      p.lastT = e.timeStamp;
    }
  };

  const settleSwipe = (p: Press) => {
    const t = turn.current.p;
    const dir: 1 | -1 = t > 0 ? 1 : -1;
    const flick = dir === 1 ? p.v < -FLICK : p.v > FLICK;
    const commit = Math.abs(t) > COMMIT || flick;
    const { stories: all, index: i } = live.current;
    const hasNeighbour = dir === 1 ? i < all.length - 1 : i > 0;
    if (commit && hasNeighbour) {
      turnTo(dir, () => commitTurn(dir), true);
    } else if (commit && dir === 1) {
      // Swiping on past the last story leaves the viewer, as Instagram does. The cube eases flat
      // while the story shrinks away, so nothing snaps.
      reasons.current.delete("press");
      close();
      gsap.to(turn.current, { p: 0, duration: 0.3, ease: "power2.out", onUpdate: applyTurn });
    } else {
      turnTo(
        0,
        () => {
          reasons.current.delete("motion");
          reasons.current.delete("press");
        },
        true,
      );
    }
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || e.pointerId !== p.id) return;
    press.current = null;
    clearTimeout(p.timer);
    if (p.held) setHolding(false);
    if (p.mode === "swipe") return settleSwipe(p);
    reasons.current.delete("press");
    if (p.mode === "tap" && !p.held) {
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX - r.left < r.width * BACK_ZONE) prev();
      else next();
    }
  };

  const onPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || e.pointerId !== p.id) return;
    press.current = null;
    clearTimeout(p.timer);
    if (p.held) setHolding(false);
    if (p.mode === "swipe") {
      p.v = 0;
      turn.current.p = Math.sign(turn.current.p) * Math.min(Math.abs(turn.current.p), COMMIT);
      return settleSwipe(p);
    }
    reasons.current.delete("press");
  };

  // ─── Effects ───

  // Keep the refs current after every render. Declared first so the effects below see them.
  useLayoutEffect(() => {
    live.current = { index, slide, entries, stories, onClose, onStoryChange, originOf };
    actions.current = { tick, next, prev, close, togglePause };
  });

  // Faces mount and unmount as the cube turns; place them for the current turn.
  useLayoutEffect(() => {
    applyTurn();
  });

  // Grow out of the circle (or fade in when there is none), then start the clock.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const backdrop = backdropRef.current;
    if (!frame || !backdrop) return;
    const { stories: all, index: first, originOf: origin } = live.current;
    const o = reduced ? null : (origin?.(all[first].id) ?? null);
    const landed = () => {
      reasons.current.delete("motion");
    };
    const ctx = gsap.context(() => {
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
      if (!o) {
        gsap.fromTo(
          frame,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.24, ease: "power2.out", clearProps: "opacity,transform", onComplete: landed },
        );
        return;
      }
      const s = originShape(o, frameBox(frame), originRound);
      shape.current = s;
      drawShape(frame, s);
      gsap.fromTo(frame, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: "power1.out", clearProps: "opacity" });
      gsap.to(s, {
        ...OPEN_SHAPE(),
        duration: 0.46,
        ease: "expo.out",
        onUpdate: () => drawShape(frame, s),
        onComplete: () => {
          shape.current = null;
          clearShape(frame);
          landed();
        },
      });
    });
    rootRef.current?.focus({ preventScroll: true });
    return () => {
      ctx.revert();
      shape.current = null;
      clearShape(frame);
    };
  }, [reduced, originRound]);

  // One clock for the whole viewer.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(Math.max(t - last, 0), 64);
      last = t;
      actions.current.tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Opening adds a history entry, so the phone's Back gesture closes the viewer.
  useEffect(() => {
    if (!historySet.current) {
      historySet.current = true;
      const url = new URL(window.location.href);
      const id = live.current.stories[live.current.index].id;
      // Opened from a link that already names the story: there is nothing to go back to.
      if (url.searchParams.get(param) !== id) {
        url.searchParams.set(param, id);
        window.history.pushState(null, "", url);
        pushed.current = true;
      }
    }
    const onPop = () => {
      if (closing.current || new URL(window.location.href).searchParams.has(param)) return;
      pushed.current = false;
      actions.current.close(true);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [param]);

  // The URL names the story that is showing, so a copied link opens on it.
  useEffect(() => {
    const id = stories[index].id;
    live.current.onStoryChange?.(id);
    if (closing.current) return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has(param) || url.searchParams.get(param) === id) return;
    url.searchParams.set(param, id);
    window.history.replaceState(window.history.state, "", url);
  }, [index, stories, param]);

  useEffect(() => {
    const s = stories[index];
    markSeen(s.id, slide, s.slides.length);
    onSlide?.(s.id, slide + 1);
  }, [index, slide, stories, onSlide]);

  // A slide's clock waits for its images; the next slide's images load in the background.
  useEffect(() => {
    const s = stories[index];
    const after = s.slides[slide + 1] ?? stories[index + 1]?.slides[0];
    after?.preload?.forEach((src) => void preloadImage(src));
    const urls = s.slides[slide].preload ?? [];
    if (urls.every(isPreloaded)) return;
    let alive = true;
    const why = reasons.current;
    why.add("loading");
    const spinner = window.setTimeout(() => alive && setLoading(true), 400);
    const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 4000));
    void Promise.race([Promise.all(urls.map(preloadImage)), timeout]).then(() => {
      if (!alive) return;
      clearTimeout(spinner);
      why.delete("loading");
      setLoading(false);
    });
    return () => {
      alive = false;
      clearTimeout(spinner);
      why.delete("loading");
      setLoading(false);
    };
  }, [index, slide, stories]);

  // Leaving the tab pauses the story.
  useEffect(() => {
    const why = reasons.current;
    const onVisibility = () => (document.hidden ? why.add("hidden") : why.delete("hidden"));
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const a = actions.current;
      if (e.key === "Escape") {
        e.preventDefault();
        a.close();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        a.next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        a.prev();
      } else if (e.key === " " || e.key === "k") {
        if ((e.target as Element | null)?.closest?.("button, a")) return;
        e.preventDefault();
        a.togglePause();
      } else if (e.key === "Tab") {
        trapFocus(e, rootRef.current);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The page underneath doesn't scroll or bounce while the viewer is open.
  useEffect(() => {
    const html = document.documentElement;
    const before = { overflow: html.style.overflow, overscroll: html.style.overscrollBehavior };
    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    return () => {
      html.style.overflow = before.overflow;
      html.style.overscrollBehavior = before.overscroll;
    };
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    const backdrop = backdropRef.current;
    return () => {
      turnTween.current?.kill();
      if (press.current) clearTimeout(press.current.timer);
      gsap.killTweensOf([frame, backdrop]);
      focusBack?.focus({ preventScroll: true });
    };
  }, [focusBack]);

  // ─── Render ───

  const story = stories[index];
  const playingDuration = story.slides[slide].duration;
  // A new clock per slide, so the slide's timeline is rebuilt from its start.
  const clock = useMemo<SlideClock>(
    () => ({
      now: () => elapsed.current,
      duration: playingDuration,
      subscribe: (fn) => {
        listeners.current.add(fn);
        return () => {
          listeners.current.delete(fn);
        };
      },
      reduced,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, slide, playingDuration, reduced],
  );

  const shown = [index - 1, index, index + 1].filter((i) => i >= 0 && i < stories.length);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className="fixed inset-0 z-[200] font-ui outline-none"
    >
      <div ref={backdropRef} className="absolute inset-0 bg-[#0d0d0c]/90" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative h-full w-full md:aspect-[9/19] md:h-[min(calc(100dvh-48px),880px)] md:w-auto">
          <div ref={frameRef} className="flex h-full w-full flex-col overflow-hidden bg-parchment md:rounded-[24px]">
            <div
              ref={stageRef}
              className="relative min-h-0 flex-1 touch-none select-none overflow-hidden [-webkit-touch-callout:none] [perspective:1100px]"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
              onLostPointerCapture={onPointerCancel}
              onContextMenu={(e) => e.preventDefault()}
            >
              {shown.map((i) => {
                const s = stories[i];
                const active = i === index;
                return (
                  <Face
                    key={s.id}
                    story={s}
                    slideIndex={active ? slide : (entries[s.id] ?? startSlideFor(s.id, s.slides.length))}
                    active={active}
                    clock={active ? clock : reduced ? STILL_CLOCK_REDUCED : STILL_CLOCK}
                    holding={holding}
                    paused={userPaused}
                    loading={active && loading}
                    fillRef={fillRef}
                    faces={faces}
                    onPause={togglePause}
                    onClose={() => close()}
                  />
                );
              })}
            </div>
            {footer && (
              <div className="relative z-10 shrink-0 transition-opacity duration-200" style={{ opacity: holding ? 0 : 1 }}>
                {footer}
              </div>
            )}
          </div>

          {/* Beside the frame on wide screens; for screen readers on phones. */}
          <button
            type="button"
            onClick={() => prev()}
            aria-label="Previous slide"
            className="absolute top-1/2 -left-16 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink md:flex"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M12 4l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => next()}
            aria-label="Next slide"
            className="absolute top-1/2 -right-16 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink md:flex"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M8 4l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" onClick={() => prev()} className="sr-only md:hidden">
            Previous slide
          </button>
          <button type="button" onClick={() => next()} className="sr-only md:hidden">
            Next slide
          </button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {`${story.title}, slide ${slide + 1} of ${story.slides.length}`}
      </p>
    </div>
  );
}

type FaceProps = {
  story: Story;
  slideIndex: number;
  active: boolean;
  clock: SlideClock;
  holding: boolean;
  paused: boolean;
  loading: boolean;
  fillRef: RefObject<HTMLSpanElement | null>;
  faces: RefObject<Map<string, FaceEls>>;
  onPause: () => void;
  onClose: () => void;
};

/** One story: its slide, its progress bars and header, and the shade it darkens under as it turns away. */
function Face({ story, slideIndex, active, clock, holding, paused, loading, fillRef, faces, onPause, onClose }: FaceProps) {
  const el = useRef<HTMLElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const map = faces.current;
    const id = story.id;
    if (el.current && shade.current) map.set(id, { el: el.current, shade: shade.current });
    return () => {
      map.delete(id);
    };
  }, [faces, story.id]);

  const slide = story.slides[slideIndex];
  const tone = TONES[slide.tone ?? story.tone ?? "light"];

  return (
    <section
      ref={el}
      inert={!active}
      aria-label={story.title}
      className="absolute inset-0 overflow-hidden [backface-visibility:hidden]"
      style={{ background: tone.bg, visibility: active ? "visible" : "hidden" }}
    >
      <SlideClockContext.Provider value={clock}>
        <div key={`${slide.id}:${active ? "playing" : "still"}`} className="absolute inset-0">
          {slide.content}
        </div>
      </SlideClockContext.Provider>

      <div
        className="absolute inset-x-0 top-0 z-10 px-2 pt-[max(8px,env(safe-area-inset-top))] transition-opacity duration-200"
        style={{ opacity: holding ? 0 : 1, color: tone.fg }}
      >
        {/* Keyed by slide so every bar is redrawn from scratch when the slide changes. */}
        <div key={slideIndex} className="flex gap-[3px] px-0.5" aria-hidden="true">
          {story.slides.map((s, i) => (
            <span key={s.id} className="h-[2.5px] flex-1 overflow-hidden rounded-full" style={{ background: tone.track }}>
              <span
                ref={active && i === slideIndex ? fillRef : undefined}
                className="block h-full w-full origin-left rounded-full"
                style={{ background: tone.fg, transform: `scaleX(${i < slideIndex ? 1 : 0})` }}
              />
            </span>
          ))}
        </div>
        <div className="mt-1.5 flex items-center gap-2.5 pl-1">
          <span className="size-8 shrink-0 overflow-hidden rounded-full">{story.avatar}</span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[14px] leading-[1.25] font-semibold">{story.title}</span>
            {story.subtitle && (
              <span className="truncate text-[12px] leading-[1.25]" style={{ color: tone.sub }}>
                {story.subtitle}
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={onPause}
            aria-label={paused ? "Play" : "Pause"}
            className="flex size-11 shrink-0 items-center justify-center"
          >
            {paused ? (
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M6 4.5v11l9.5-5.5L6 4.5z" fill="currentColor" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <rect x="5" y="4" width="3" height="12" rx="1" fill="currentColor" />
                <rect x="12" y="4" width="3" height="12" rx="1" fill="currentColor" />
              </svg>
            )}
          </button>
          <button type="button" onClick={onClose} aria-label="Close" className="-ml-1 flex size-11 shrink-0 items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {loading && (
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 z-10 size-8 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-2 border-current border-t-transparent"
          style={{ color: tone.fg }}
        />
      )}

      <div ref={shade} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0" />
    </section>
  );
}
