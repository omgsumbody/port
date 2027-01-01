import { sound } from "@/components/sound/play";
import type { Hit } from "./motion";
import type { Pills } from "./pills";

/*
 * The menu's items and what they turn into. The home page and About share one menu, which stays where it is as one gives way
 * to the other, and also as About scrolls. All places are those on its canvas. They change as long as they are pointed at. At
 * home the cube changes them too, and they go back by themselves; pointing at one that it has just hit does nothing to that.
 * The one for the page we are on stays changed. On a phone some of them are behind a burger, and only come out changed.
 */

export type Box = { left: number; top: number; width: number; height: number };
export type Menu = ReturnType<typeof createMenu>;

// Plain colours for the pills, until their materials are there or if they can't be drawn.
const TONES = ["#ffd84d", "#cdd3da", "#f2542d", "#fba531"];
const STAYS = TONES[1]; // and for the page we are on, which is silver foil with them
export const FOIL = 0; // that is the first of them (skin.ts)
const NOWHERE = { x: -1e5, y: -1e5, half: 1, turn: [0, 0, 0, 1] } as const; // the cube, when there is none to mirror

/** `items` are what the menu's items stand on, each followed by its label; `colours` those of the pills that some of them always have. `knob` switches the sounds. */
export function createMenu(canvas: HTMLCanvasElement, items: HTMLElement[], colours: (string | undefined)[], burger: HTMLElement, knob: HTMLElement) {
  let pills: Pills | null = null;
  let loading: Promise<void> | null = null;
  let boxes: Box[] = [];
  let clock = 0;
  let tone = 0;
  const until = new Map<number, number>(); // what has changed, and when each goes back
  const held = new Set<number>(); // what is pointed at, and doesn't go back before that is over
  const wanted: (number | undefined)[] = []; // the material that each has to be, if it does
  let wearing = () => -1; // the one that the name is made of, which none of them turns into meanwhile
  let led = false; // the home page moves it along with everything else there
  let raf = 0;
  let last = 0;

  /** Where something is in the menu. That goes by what the canvas stands in, because the canvas itself moves to where the pills are. */
  const boxOf = (el: HTMLElement): Box => {
    const from = canvas.parentElement!.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return { left: b.left - from.left, top: b.top - from.top, width: b.width, height: b.height };
  };
  const measure = () => (boxes = items.map(boxOf));
  const goBack = (i: number) => {
    until.delete(i);
    delete items[i].dataset.hit;
    pills?.release(i, clock);
    kick();
  };
  const step = (dt: number) => {
    clock += dt;
    for (const [i, when] of until) if (when <= clock && !held.has(i)) goBack(i);
  };
  const loop = (now: number) => {
    raf = 0;
    if (led) return;
    // A frame can have begun before what it is to show has happened. Then nothing moves yet, and it goes on with the next one.
    const early = now <= last;
    if (!early) {
      step(Math.min((now - last) / 1000, 1 / 20));
      last = now;
      pills?.draw(clock, NOWHERE);
    }
    if (early || pills?.moving(clock) || [...until.values()].some(Number.isFinite)) raf = requestAnimationFrame(loop);
  };
  const kick = () => {
    if (led || raf) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };
  const lost = () => {
    pills?.dispose();
    pills = null;
  };
  canvas.addEventListener("webglcontextlost", lost);

  const change = (i: number, seconds: number, hit?: Hit, as?: number) => {
    until.set(i, clock + seconds); // counted from the last time it was hit
    wanted[i] = as;
    if (pills?.hit(i, hit, clock, wearing(), as)) {
      delete items[i].dataset.hit;
      if (hit) sound.touch(pills.on(i), hit.force);
    } else if (items[i].dataset.hit === undefined) {
      items[i].style.setProperty("--tone", as === undefined ? TONES[tone++ % TONES.length] : STAYS);
      items[i].dataset.hit = "";
    }
    kick();
  };

  return {
    measure,
    /** Where the round button beside them is, which nothing changes: on a phone the burger, otherwise the one for the sounds. */
    button: () => boxOf(burger.offsetWidth ? burger : knob),
    get boxes() {
      return boxes;
    },
    get pills() {
      return pills;
    },
    /** The materials. Without them, or until they are there, the items turn into plain pills. */
    load() {
      loading ??= import("./pills")
        .then(async ({ createPills }) => {
          const made = createPills(canvas, items.map((rest, i) => ({ rest, label: rest.nextElementSibling as HTMLElement, colour: colours[i] ?? "#ffffff" })));
          pills = made;
          made.resize(measure());
          await made.first;
          // Whatever is a plain pill by now gets its material.
          items.forEach((el, i) => el.dataset.hit !== undefined && until.has(i) && change(i, until.get(i)! - clock, undefined, wanted[i]));
          await made.all;
        })
        .catch(lost);
      return loading;
    },
    /** For so many seconds an item is changed, maybe by a hit there; `as` says into what, instead of the next material. */
    change,
    release(i: number) {
      if (until.has(i)) until.set(i, -Infinity);
      if (until.has(i) && !held.has(i)) goBack(i);
    },
    /** From now on it is pointed at, which changes it if nothing has yet. */
    point(i: number, as?: number) {
      held.add(i);
      if (until.has(i)) return;
      change(i, -Infinity, undefined, as);
      sound.tick();
    },
    /** And now no more. If the cube has hit it, it has until its time is up. */
    leave(i: number) {
      held.delete(i);
      if ((until.get(i) ?? Infinity) <= clock) goBack(i);
    },
    /** How many times its own size it is, and how far it stands out past its box then, in CSS pixels. */
    grown: (i: number) => pills?.grown(i, clock) ?? { size: 1, swell: 0 },
    /** From now on whoever calls this moves it, and says what the name is `made` of, or it does that by itself again. */
    lead(on: boolean, made = () => -1) {
      led = on;
      wearing = made;
      kick();
    },
    step,
    draw: (cube: Parameters<Pills["draw"]>[1]) => pills?.draw(clock, cube),
    resize() {
      measure();
      pills?.resize(boxes);
      if (!led) pills?.draw(clock, NOWHERE);
    },
    dispose() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", lost);
      lost();
    },
  };
}
