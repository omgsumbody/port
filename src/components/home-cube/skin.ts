import { createFoil } from "./foil";
import { createJelly } from "./jelly";
import { LETTERING } from "./lettering";
import { KNOCKS, createKit, knockFrom, paint, parts, type Knock, type Material } from "./material";
import type { Hit } from "./motion";
import { createPuffer } from "./puffer";
import { createSoap } from "./soap";

/*
 * What the name is made of while it is changed. Every hit brings the next material; they all paint on
 * this one canvas over the lettering, as full and as big as they are told (size.ts).
 * On hold: the knit and the kintsugi. To bring one back, put createKnit (knit.ts) or createKintsugi (kintsugi.ts) in again before
 * the soap, what is left of it, yarn or shards, in debris.ts, and its sounds in the same place in sound/sounds.ts.
 */
export const MATERIALS = [createFoil, createPuffer, createJelly, createSoap];

const AROUND = { x: -22, y: -24, width: 2070, height: 634 }; // what they may paint on
const MIDDLE = { x: LETTERING.width / 2, y: LETTERING.height / 2 }; // the name grows about this

export type Seen = { x: number; y: number; half: number; turn: readonly [number, number, number, number] };
export type Skin = ReturnType<typeof createSkin>;

/** Throws where WebGL 2 isn't available. */
export function createSkin(canvas: HTMLCanvasElement, bare: string) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("no WebGL 2");
  const kit = createKit(gl);
  const colour = parts(bare);

  const made: (Material | null)[] = MATERIALS.map(() => null);
  const coming = MATERIALS.map(async (create, i) => {
    const material = await create(kit);
    kit.warm(material);
    made[i] = material;
  });

  let on = -1; // the one it is made of
  let fresh = false;
  let knocks: Knock[] = [];
  let corner = { x: 0, y: 0 }; // the canvas's, and…
  let fine = 1; // …the size of a screen pixel, both in lettering units at its own size
  let shown = false;
  let idle = 0;
  let leaving: { was: Material; x: number; y: number; at: number; size: number } | null = null; // burst, but not gone yet

  return {
    /** When the first one has arrived. Rejects if none does. */
    first: Promise.any(coming),
    all: Promise.allSettled(coming),
    /** On to the next material. False if there is none yet. */
    next() {
      for (let i = 1; i <= made.length; i++) {
        const k = (on + i) % made.length;
        if (!made[k]) continue;
        on = k;
        fresh = true;
        knocks = [];
        return true;
      }
      return false;
    },
    /** Which one it is made of, in the order above. */
    get on() {
      return on;
    },
    /** Whether there is still something left of the last one. */
    get leaving() {
      return leaving !== null;
    },
    /** How far it stands out past the bare lettering when it is full. */
    get swell() {
      return made[on]?.swell ?? 0;
    },
    /** How long it holds out when it is hit again; it shakes meanwhile. */
    get holds() {
      return made[on]?.holds ?? 0;
    },
    shake(now: number) {
      made[on]?.shake?.(now);
    },
    /** What it bursts into then, if it does. */
    get falls() {
      return made[on]?.falls;
    },
    /**
     * Put the canvas over the lettering, on whole screen pixels. That stands at `box` on the stage at its
     * own size, and gets `most` times as big.
     */
    resize(box: { left: number; top: number; width: number }, most: number) {
      const pixels = window.devicePixelRatio || 1;
      const scale = LETTERING.width / box.width; // lettering units to a CSS pixel
      const left = Math.floor((box.left + (MIDDLE.x + (AROUND.x - MIDDLE.x) * most) / scale) * pixels) / pixels;
      const top = Math.floor((box.top + (MIDDLE.y + (AROUND.y - MIDDLE.y) * most) / scale) * pixels) / pixels;
      const width = Math.ceil(((AROUND.width * most) / scale) * pixels) + 1;
      const height = Math.ceil(((AROUND.height * most) / scale) * pixels) + 1;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      canvas.style.width = `${width / pixels}px`;
      canvas.style.height = `${height / pixels}px`;
      canvas.style.transform = `translate(${left}px, ${top}px)`;
      corner = { x: (left - box.left) * scale, y: (top - box.top) * scale };
      fine = scale / pixels;
    },
    /** Hit while it is full, at a place in lettering units: it is knocked back there, and wobbles. */
    knock(hit: Hit, now: number) {
      knocks = [...knocks, knockFrom(hit, hit.x, hit.y, now)].slice(-KNOCKS);
    },
    /** It bursts: the next material takes its place, over which what is left of it goes. It was hit there, that big. */
    burst(x: number, y: number, now: number, size: number) {
      const was = made[on];
      if (this.next() && was?.goes) leaving = { was, x, y, at: now, size };
    },
    /** How full it is, and how many times its own size. The cube is in lettering units too, so they go by that size. */
    draw(now: number, air: number, size: number, cube: Seen | null) {
      const material = made[on];
      if (leaving && now - leaving.at > LETTERING.width / leaving.was.goes!.fast) leaving = null;
      if (!material || (air <= 0 && !leaving)) {
        // A canvas that has stopped drawing can take the browser up to a quarter of a second to get going again, and
        // that would be right as the name is hit. So it goes on every third time, with nothing on it.
        if (shown || idle++ % 3 === 0) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
        shown = false;
        return;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      const put = (what: Material, air: number, size: number, torn?: number[]) =>
        paint(gl, what, { now, air, torn, bare: colour, knocks, cube, fresh, fine: fine / size, origin: [MIDDLE.x + (corner.x - MIDDLE.x) / size, MIDDLE.y + (corner.y - MIDDLE.y) / size] });
      knocks = knocks.filter((k) => now - k.at < 0.5);
      put(material, air, size);
      fresh = false;
      shown = true;
      if (!leaving) return;
      const { was, x, y, at: when } = leaving;
      const { fast, ragged, slack = 0 } = was.goes!;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      put(was, 1 - slack * Math.min((now - when) / 0.1, 1), leaving.size, [x, y, Math.max((now - when) * fast, 1e-3), ragged]);
      gl.disable(gl.BLEND);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext(); // browsers cap how many contexts a page may hold
    },
  };
}
