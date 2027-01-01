import { still } from "@/components/case-study/watch";

/** What the small pointer can do in a demo: go somewhere, press, type, wait. Everything has a name there, in data-go. */
export type Hand = {
  wait: (ms: number) => Promise<void>;
  /** Moves to something, and rests on it. */
  to: (name: string, rest?: number) => Promise<HTMLElement>;
  press: (name: string) => Promise<void>;
  /** Changes a text into another one, letter by letter, only where the two differ. */
  type: (name: string, from: string, to: string, set: (text: string) => void) => Promise<void>;
  /** Pulls the handle of a slider from one step to another. */
  pull: (name: string, steps: number[], of: number, set: (step: number) => void) => Promise<void>;
};
export type Tour = (hand: Hand) => Promise<void>;

/** Goes on as long as nothing stops it. When something does, whatever it was waiting for never happens. */
export function createHand(stage: HTMLElement, pointer: HTMLElement, stop: AbortSignal): Hand {
  let [x, y] = [stage.clientWidth * 0.62, stage.clientHeight * 0.9];
  const wait = (ms: number) =>
    new Promise<void>((done, fail) => {
      if (stop.aborted) return fail(stop.reason);
      const timer = window.setTimeout(() => {
        stop.removeEventListener("abort", end);
        done();
      }, ms);
      const end = () => {
        window.clearTimeout(timer);
        fail(stop.reason);
      };
      stop.addEventListener("abort", end, { once: true });
    });
  const find = async (name: string) => {
    for (let tries = 0; tries < 40; tries++) {
      const found = [...stage.querySelectorAll<HTMLElement>(`[data-go="${name}"]`)].at(-1); // of several answers, the newest
      if (found) return found;
      await wait(100);
    }
    throw new Error(`Nothing here is called ${name}`);
  };
  const go = async (toX: number, toY: number) => {
    const time = Math.min(900, 340 + Math.hypot(toX - x, toY - y) * 0.9);
    [x, y] = [toX, toY];
    pointer.style.transitionDuration = `${time}ms`;
    pointer.style.transform = `translate(${x}px, ${y}px)`;
    await wait(time);
  };
  const place = (thing: HTMLElement, across = 0.5, down = 0.5) => {
    const [at, all] = [thing.getBoundingClientRect(), stage.getBoundingClientRect()];
    return [at.left - all.left + at.width * across, at.top - all.top + at.height * down] as const;
  };
  const down = async (thing: HTMLElement) => {
    pointer.dataset.down = "";
    thing.dataset.pressed = "";
    try {
      await wait(130);
    } finally {
      delete pointer.dataset.down;
      delete thing.dataset.pressed;
    }
  };

  const to: Hand["to"] = async (name, rest = 160) => {
    const thing = await find(name);
    const text = thing.tagName === "TEXTAREA";
    await go(...place(thing, text ? 0.4 : 0.55, text ? 0.36 : 0.6));
    await wait(rest);
    return thing;
  };
  const press: Hand["press"] = async (name) => {
    await to(name);
    const thing = await find(name);
    await down(thing);
    thing.click();
    await wait(120);
  };
  const type: Hand["type"] = async (name, from, text, set) => {
    await down(await to(name));
    let [head, tail] = [0, 0];
    while (head < from.length && from[head] === text[head]) head++;
    while (tail < from.length - head && tail < text.length - head && from.at(-1 - tail) === text.at(-1 - tail)) tail++;
    const [before, after] = [text.slice(0, head), text.slice(text.length - tail)];
    for (let i = from.length - tail; i > head; i -= 2) {
      set(from.slice(0, i) + after);
      await wait(18);
    }
    set(before + after);
    const fresh = text.slice(head, text.length - tail);
    const letter = Math.max(9, Math.min(30, 2600 / fresh.length)); // a long text doesn't take longer than a short one
    for (let i = 1; i <= fresh.length; i++) {
      set(before + fresh.slice(0, i) + after);
      await wait(fresh[i - 1] === " " ? letter * 1.6 : letter);
    }
    await wait(220);
  };
  const pull: Hand["pull"] = async (name, steps, of, set) => {
    const thing = await find(name);
    const at = (step: number) => place(thing, (11.5 + (step * (266 - 23)) / of) / 266, 0.6);
    await go(...at(steps[0]));
    await wait(200);
    pointer.dataset.down = "";
    try {
      for (const step of steps.slice(1)) {
        await go(...at(step));
        set(step);
        await wait(420);
      }
    } finally {
      delete pointer.dataset.down;
    }
    await wait(260);
  };
  return { wait, to, press, type, pull };
}

/** Shows a tour again and again. `fresh` puts everything back before each round. */
export async function show(tour: Tour, stage: HTMLElement, pointer: HTMLElement, fresh: () => void, stop: AbortSignal) {
  try {
    for (;;) {
      fresh();
      if (!still()) stage.firstElementChild?.animate([{ opacity: 0.3 }, { opacity: 1 }], 380);
      const hand = createHand(stage, pointer, stop);
      await hand.wait(900);
      pointer.dataset.on = "";
      await tour(hand);
      delete pointer.dataset.on;
      await hand.wait(1600);
    }
  } catch (why) {
    if (!stop.aborted) throw why;
  } finally {
    delete pointer.dataset.on;
  }
}
