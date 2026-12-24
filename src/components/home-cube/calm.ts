/*
 * Loading a film's popup, a material or a whole page takes the browser long enough to be seen in anything that moves
 * meanwhile. So whatever loads in the background goes on only when nothing does.
 */

const moving = new Set<string>();
let waiting: (() => void)[] = [];

/** Something begins to move, or has come to rest. */
export function busy(what: string, on: boolean) {
  if (on) moving.add(what);
  else moving.delete(what);
  if (moving.size) return;
  for (const go of waiting) go();
  waiting = [];
}

/** When nothing moves. */
export const calm = () => (moving.size ? new Promise<void>((go) => waiting.push(go)) : Promise.resolve());

let line: Promise<unknown> = Promise.resolve();
/** Does what takes a while after everything else that does, or they would hold each other up. */
export function inTurn<T>(work: () => Promise<T>) {
  const done = line.then(calm).then(work);
  line = done.catch(() => {});
  return done;
}

const SIGNS = ["pointermove", "pointerdown", "wheel", "keydown", "scroll"];
/** Calls back whenever the visitor does something. Returns what ends that. */
function onTouch(touched: () => void) {
  for (const sign of SIGNS) window.addEventListener(sign, touched, { passive: true });
  return () => {
    for (const sign of SIGNS) window.removeEventListener(sign, touched);
  };
}

/** When nothing moves and nobody has touched anything for so many milliseconds. */
export async function quiet(ms: number) {
  let last = performance.now();
  const end = onTouch(() => (last = performance.now()));
  for (let left = ms; left > 0 || moving.size; left = ms - (performance.now() - last)) {
    await new Promise((go) => setTimeout(go, Math.max(left, 50)));
    await calm();
  }
  end();
}

/** From now on whoever touches something counts as moving, and for so many milliseconds after that. Returns what ends that. */
export function heed(ms: number) {
  let timer = 0;
  const rest = () => busy("the visitor", false);
  const end = onTouch(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(rest, ms);
    busy("the visitor", true);
  });
  return () => {
    end();
    window.clearTimeout(timer);
    rest();
  };
}
