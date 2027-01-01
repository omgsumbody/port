import { KNOCKS, createKit, knockFrom, knockedAt, paint, parts, type Knock, type Material, type Shape } from "./material";
import type { Hit } from "./motion";
import { createSize } from "./size";
import { MATERIALS, type Seen } from "./skin";

/*
 * What the menu's items turn into when they are hit: a pill of the same materials as the name's, at the same scale. They
 * swell up out of nothing, or out of the plain pill they were, in the same 0.3 seconds, and go back the same way. All of
 * them paint on one small canvas behind the labels. The labels ride along, white on everything but the soap film.
 */

// The pictures show the four pills side by side, each about as wide as its label makes it, in lettering units.
// Made by .claude/name-lettering/source, with SHAPE=pills; it has the same numbers in shared/shape.mjs.
const PILLS = { high: 82, wide: [175, 223.5, 193, 225.7], apart: 60 };
const SHAPE: Shape = { added: "-pills", x: -20, y: -20, across: 1040, down: 122, width: 1040 };
const AROUND = 34; // what one may take up beyond its own box, when it is full, at the top of its swing and knocked

type Box = { left: number; top: number; width: number; height: number };
export type Pills = ReturnType<typeof createPills>;

/** `rest` is what an item stands on when it hasn't changed, `colour` that one's. Throws where WebGL 2 isn't available. */
export function createPills(canvas: HTMLCanvasElement, items: { label: HTMLElement; rest: HTMLElement; colour: string }[]) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("no WebGL 2");
  const kit = createKit(gl);
  const made: (Material | null)[] = MATERIALS.map(() => null);
  const coming = MATERIALS.map(async (create, i) => {
    const material = await create(kit, SHAPE);
    kit.warm(material);
    made[i] = material;
  });

  const pills = items.map(({ label, rest, colour }, i) => ({
    label,
    rest,
    bare: parts(colour),
    ink: getComputedStyle(label).color.match(/[\d.]+/g)!.slice(0, 3).map(Number),
    size: createSize(),
    middle: PILLS.wide.slice(0, i).reduce((a, wide) => a + wide + PILLS.apart, 0) + PILLS.wide[i] / 2, // where it is on the pictures
    straight: (PILLS.wide[i] - PILLS.high) / 2, // half its straight part there…
    long: 1, // …and on the page
    x: 0,
    y: 0,
    on: -1, // the material it is made of
    fresh: false,
    knocks: [] as Knock[],
    moved: false,
  }));
  type Pill = (typeof pills)[number];

  let last = 1; // so the first one isn't what the name turns into first
  let corner = { x: 0, y: 0 }; // the canvas's, in CSS pixels
  let scale = 1; // lettering units to a CSS pixel
  let pixels = 1;
  let shown = false;
  let idle = 0;

  /** The label goes where the middle of its pill goes. */
  const carry = (pill: Pill, now: number) => {
    const air = pill.size.air(now);
    if (air <= 0 && !pill.moved) return;
    pill.moved = air > 0;
    pill.rest.style.visibility = air > 0 ? "hidden" : "";
    if (air <= 0) {
      pill.label.style.transform = pill.label.style.color = "";
      return;
    }
    const big = pill.size.at(now);
    const [x, y] = knockedAt(pill.knocks, pill.middle, PILLS.high / 2, now).map((v) => (v * big) / scale);
    pill.label.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${big.toFixed(4)})`;
    // Its colour goes over together with the pill's, but to white all at once, as the pill passes the grey that black and white stand out from alike.
    // (Green is what makes a colour light or dark.)
    const k = Math.min(air / 0.8, 1);
    let share = k * k * (3 - 2 * k);
    const dark = made[pill.on]?.dark;
    if (dark) share = Math.min(Math.max((Math.max(140, dark + 45) - pill.bare[1] * 255 * (1 - share) - dark * share) / 40, 0), 1);
    pill.label.style.color = `rgb(${pill.ink.map((c) => Math.round(c + ((dark ? 255 : 0) - c) * share)).join(" ")})`;
  };

  return {
    /** Rejects if none of the materials arrives. */
    first: Promise.any(coming),
    all: Promise.allSettled(coming),
    /**
     * It swells up into the next material that no other item is made of just then, and if it can, not into the one the name
     * is `wearing`. While it is up it only wobbles, if it is hit, there on the page. False if there are no materials yet.
     * `as` is the one it has to be, if that is there.
     */
    hit(i: number, hit: Hit | undefined, now: number, wearing: number, as?: number) {
      if (!made.some(Boolean)) return false;
      const pill = pills[i];
      const caught = pill.size.air(now) > 0; // on its way back: then it swells up again as what it was
      if (!pill.size.hit(now)) {
        if (!hit) return true;
        const units = scale / pill.size.at(now);
        pill.knocks = [...pill.knocks, knockFrom(hit, pill.middle + (hit.x - pill.x) * units, PILLS.high / 2 + (hit.y - pill.y) * units, now)].slice(-KNOCKS);
      } else if (!caught) {
        const others = pills.filter((other) => other.size.air(now) > 0).map((other) => other.on);
        const order = made.map((_, k) => (last + 1 + k) % made.length).filter((k) => made[k]);
        const free = order.filter((k) => !others.includes(k));
        pill.on = as !== undefined && made[as] ? as : (last = free.find((k) => k !== wearing) ?? free[0] ?? order[0]);
        pill.fresh = true;
        pill.knocks = [];
      }
      return true;
    },
    release: (i: number, now: number) => pills[i].size.release(now),
    /** What it is made of, in the order of MATERIALS. */
    on: (i: number) => pills[i].on,
    /** Whether anything on them moves: they swell, go back or wobble, or are of a material that never stands still. */
    moving: (now: number) => pills.some(({ on, size, knocks, moved }) => moved && (made[on]?.flows || knocks.some((k) => now - k.at < 0.5) || !size.steady(now))),
    /** How many times its own size it is, and how far it stands out past its box then, in CSS pixels. */
    grown(i: number, now: number) {
      const { size, on } = pills[i];
      return { size: size.at(now), swell: ((made[on]?.swell ?? 0) * size.air(now) * size.at(now)) / scale };
    },
    /** Put the canvas behind the menu, on whole screen pixels. The boxes are the items', on the stage. */
    resize(boxes: Box[]) {
      pixels = window.devicePixelRatio || 1;
      scale = PILLS.high / boxes[0].height;
      const around = AROUND / scale;
      const left = Math.floor((Math.min(...boxes.map((b) => b.left)) - around) * pixels) / pixels;
      const top = Math.floor((Math.min(...boxes.map((b) => b.top)) - around) * pixels) / pixels;
      const width = Math.ceil((Math.max(...boxes.map((b) => b.left + b.width)) + around - left) * pixels);
      const height = Math.ceil((Math.max(...boxes.map((b) => b.top + b.height)) + around - top) * pixels);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      canvas.style.width = `${width / pixels}px`;
      canvas.style.height = `${height / pixels}px`;
      canvas.style.transform = `translate(${left}px, ${top}px)`;
      corner = { x: left, y: top };
      pills.forEach((pill, i) => {
        const b = boxes[i];
        pill.x = b.left + b.width / 2;
        pill.y = b.top + b.height / 2;
        pill.long = Math.max((b.width * scale - PILLS.high) / 2, 1);
      });
    },
    draw(now: number, cube: Seen) {
      for (const pill of pills) carry(pill, now);
      const up = pills.filter(({ on, size }) => made[on] && size.air(now) > 0);
      // At rest it goes on every third time with nothing on it, like the name's (skin.ts).
      if (up.length || shown || idle++ % 3 === 0) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      shown = up.length > 0;
      if (!shown) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.enable(gl.SCISSOR_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const pill of up) {
        const big = pill.size.at(now);
        const units = scale / big;
        const [middle, half] = [pill.middle, PILLS.high / 2];
        const [w, h] = [(pill.long + half + AROUND) / scale, (half + AROUND) / scale];
        const [left, bottom] = [Math.floor((pill.x - w - corner.x) * pixels), Math.floor(canvas.height - (pill.y + h - corner.y) * pixels)];
        gl.scissor(left, bottom, Math.ceil(w * 2 * pixels) + 1, Math.ceil(h * 2 * pixels) + 1);
        pill.knocks = pill.knocks.filter((k) => now - k.at < 0.5);
        paint(gl, made[pill.on]!, {
          now,
          air: pill.size.air(now),
          bare: pill.bare,
          knocks: pill.knocks,
          fresh: pill.fresh,
          fine: units / pixels,
          origin: [middle + (corner.x - pill.x) * units, half + (corner.y - pill.y) * units],
          wide: [middle, pill.long, pill.straight / pill.long],
          cube: { x: middle + (cube.x - pill.x) * units, y: half + (cube.y - pill.y) * units, half: cube.half * units, turn: cube.turn },
        });
        pill.fresh = false;
      }
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
    },
    dispose() {
      for (const { label, rest } of pills) label.style.transform = label.style.color = rest.style.visibility = "";
      if (!gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
