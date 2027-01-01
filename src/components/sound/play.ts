import type { Sounds } from "./sounds";

/*
 * What can be heard on the home page and on About, which have it in common like the cube. All of it answers something that is
 * seen at that very moment: the cube touches or breaks something, or turns, the ball rolls, a word or a button is pointed at.
 *
 * The sounds aren't files, they are made here (sounds.ts), once and beforehand, whenever the browser has a moment. After that
 * they are only played, so nothing holds up the page right as something is hit. Only the ball's is made while it rolls,
 * because that goes by how fast it is.
 *
 * Browsers keep a page silent until somebody clicks, taps or presses a key on it. And whoever wants it silent has a switch for
 * that (SoundSwitch.tsx).
 */

let wanted: boolean | undefined; // whether the visitor wants to hear it, once that has been looked up
const told = new Set<() => void>(); // who wants to know when that changes
let context: AudioContext | null = null; // there is one from the first click on
let all: GainNode; // everything goes through this
let asked = 0; // when it was last asked to switch on
let made: Sounds | null = null;
let starts = 0; // where in them they begin
let making: Promise<void> | null = null;
let touching = () => {}; // stops the last touch
let ball: { source: AudioBufferSourceNode; low: BiquadFilterNode; level: GainNode; side: StereoPannerNode; until: number } | null = null;

const LOUD = 0.455; // all of it, of how loud it was made
const KEPT = "sound"; // where the browser keeps whether it is wanted
const FASTEST = 4.4; // blocks a second: the ball on its way from the first to the third
const SIGNS = ["pointerdown", "pointerup", "touchend", "click", "keydown"];

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
/** When the browser has some time to spare. Safari doesn't say so, there it is just a little later. */
const moment = () => new Promise<void>((go) => (window.requestIdleCallback ? window.requestIdleCallback(() => go(), { timeout: 2000 }) : setTimeout(go, 50)));

const isOn = () => {
  if (wanted === undefined)
    try {
      wanted = localStorage.getItem(KEPT) !== "off";
    } catch {
      wanted = true;
    }
  return wanted;
};

const wake = () => {
  if (!isOn() || context?.state === "running" || navigator.userActivation?.isActive === false) return;
  if (!context) {
    context = new AudioContext();
    all = context.createGain();
    all.gain.value = LOUD;
    all.connect(context.destination);
  }
  asked = performance.now();
  context.resume().catch(() => {});
};
/** Whoever looks at something else doesn't want to hear this. */
const onSight = () => {
  if (document.hidden) context?.suspend();
  else if (isOn()) context?.resume().catch(() => {});
};

/** Plays one, that loud, and that much faster and higher. Returns what stops it. */
function play(what?: AudioBuffer, loud = 1, rate = 1) {
  // Switching on takes a moment. What comes just then is a little late, but nothing may pile up until it does.
  if (!isOn() || !context || !what || (context.state !== "running" && performance.now() - asked > 400)) return () => {};
  const on = context;
  const source = on.createBufferSource();
  const level = on.createGain();
  source.buffer = what;
  source.playbackRate.value = rate;
  level.gain.value = loud;
  source.connect(level).connect(all);
  source.start(0, starts);
  return () => {
    level.gain.setTargetAtTime(0, on.currentTime, 0.008);
    source.stop(on.currentTime + 0.05);
  };
}
/** The harder, the louder. Left alone the cube hits with a force of up to 1, and pushed with one of up to 3. No two hits are quite alike. */
const hit = (what: AudioBuffer | undefined, force: number, least: number) => play(what, clamp((Math.max(force, 0) / 2.6) ** 0.9, least, 1), 0.97 + Math.random() * 0.06);

export const sound = {
  /** From now on a click switches it on. Returns what ends that. */
  begin() {
    for (const sign of SIGNS) window.addEventListener(sign, wake, { capture: true, passive: true });
    document.addEventListener("visibilitychange", onSight);
    onSight();
    return () => {
      for (const sign of SIGNS) window.removeEventListener(sign, wake, { capture: true });
      document.removeEventListener("visibilitychange", onSight);
      context?.suspend();
    };
  },
  /** Whether it is wanted, and who wants to know when that changes. */
  isOn,
  heed(tell: () => void) {
    told.add(tell);
    return () => void told.delete(tell);
  },
  /** The visitor switches it on or off, and finds it like that the next time. */
  switch(on: boolean) {
    wanted = on;
    try {
      localStorage.setItem(KEPT, on ? "on" : "off");
    } catch {} // then only for now
    told.forEach((tell) => tell());
    wake();
    if (!context) return;
    all.gain.cancelScheduledValues(context.currentTime);
    if (on) {
      all.gain.setValueAtTime(LOUD, context.currentTime);
      play(made?.switched);
    } else {
      all.gain.setTargetAtTime(0, context.currentTime, 0.01);
      setTimeout(() => wanted || context?.suspend(), 1000); // when what is still playing is over, or it would go on from there later
    }
  },
  /** Makes the sounds, if that isn't done yet. */
  load() {
    making ??= import("./sounds")
      .then(async ({ make, STARTS }) => {
        starts = STARTS;
        made = await make(moment);
      })
      .catch(() => {}); // then it stays silent
    return making;
  },

  /** The cube touches something of that material, in the order of MATERIALS (skin.ts). While the visitor is somewhere else it does so silently. */
  touch(material: number, force: number) {
    if (!document.hasFocus()) return;
    touching();
    touching = hit(made?.touches[material], force, 0.35);
  },
  /** And it breaks that. */
  breaks(material: number, force: number) {
    if (!document.hasFocus()) return;
    touching();
    hit(made?.breaks[material], force, 0.6);
  },
  /** The cube on About comes to a place: 0 CREATE, 1 DELIVER, 2 INSPIRE, 3 closed in the middle. */
  turn: (place: number) => void play(made?.turns[place]),
  /** The one tick. `step` is for those that come as three of a family: 0, 1 or 2, each a little higher. */
  tick: (step = 0) => void play(made?.ticks[step]),
  /** Copying copies itself. Returns what stops it. */
  copies: () => play(made?.copies),
  /** The ball rolls, so many blocks a second, and has got that far, 0 to 2. Once nobody says so any more it falls silent. */
  roll(speed: number, along: number) {
    const force = clamp(Math.abs(speed) / FASTEST, 0, 1) ** 0.62;
    if (!isOn() || !made || context?.state !== "running" || force < 0.08) return;
    const now = context.currentTime;
    if (!ball || now > ball.until - 0.1) {
      const [source, low, level, side] = [context.createBufferSource(), context.createBiquadFilter(), context.createGain(), context.createStereoPanner()];
      source.buffer = made.rumble;
      source.loop = true;
      level.gain.value = 0;
      source.connect(low).connect(level).connect(side).connect(all);
      source.start(0, Math.random() * made.rumble.duration);
      ball = { source, low, level, side, until: 0 };
    }
    const { source, low, level, side } = ball;
    low.frequency.setTargetAtTime(420 * (0.6 + force * 1.6), now, 0.012);
    side.pan.setTargetAtTime((along - 1) * 0.35, now, 0.012);
    level.gain.cancelScheduledValues(now);
    level.gain.setTargetAtTime(0.225 * force ** 1.4, now, 0.012);
    level.gain.setTargetAtTime(0, now + 0.1, 0.04); // which the next time puts off
    ball.until = now + 0.5;
    source.stop(ball.until);
  },
};
