import { createDrops } from "./drops";
import { createFeathers } from "./feathers";
import { createLumps } from "./lumps";
import { createKit, showCube, type Kit } from "./material";
import type { Hit } from "./motion";
import { createScraps } from "./scraps";
import type { Seen } from "./skin";
import { EYE, ONTO, createTumble, type Ball, type Burst, type Loose, type Stage, type Tumble } from "./tumble";
import { createYarn } from "./yarn";

/*
 * What is left of the name when it bursts, whatever it was made of: it comes off in front of the next material,
 * falls, mostly behind the blocks, and lies on the empty page beside them for a while. All of it is drawn on one
 * canvas over the whole stage. How things fall is in tumble.ts; what they are and look like, each kind knows.
 */
const MOST = 24; // more than this many never lie around: the oldest go as soon as new ones are on their way
const STRIP = 260; // how high up those that lie on the floor reach at most

/** What a kind needs to know to draw. `down`: all that is left is on the floor, and there is time to draw it well; `fine`: how many layout units go to a screen pixel. */
export type Frame = { now: number; half: { x: number; y: number }; down: boolean; fine: number };

export type Kind<T extends Loose = Loose> = {
  /** The ones that tumble. */
  items: T[];
  pop(burst: Burst): void;
  /** One that moves takes on the shape it has by now; and it springs, after every little step. */
  shape?(s: T, now: number): void;
  spring?(s: T, lift: number, dt: number): void;
  bump?(s: T, down: number, spot: number): void;
  /** Whatever doesn't tumble but moves in its own way. True while there is any. */
  move?(now: number, dt: number, cube: Ball): boolean;
  /** Its program is in use and has been told about the stage and the cube. Solid parts come first, then soft edges over them. */
  draw(frame: Frame, soft: boolean): void;
  program: WebGLProgram;
  at: (name: string) => WebGLUniformLocation | null;
  clear?(): void;
};
export type Make = (kit: Kit, tumble: Tumble) => Promise<Kind>;

const KINDS = { scraps: createScraps, feathers: createFeathers, yarn: createYarn, lumps: createLumps, drops: createDrops } satisfies Record<string, Make>;
export type Falls = keyof typeof KINDS | "shards"; // the shards are on hold, with the kintsugi (skin.ts)
export type Debris = ReturnType<typeof createDebris>;

/** Throws where WebGL 2 isn't available. Loading goes on whenever `calm` says so. */
export function createDebris(canvas: HTMLCanvasElement, calm = () => Promise.resolve()) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("no WebGL 2");
  const kit = createKit(gl);
  const tumble = createTumble();
  const made = new Map<string, Kind>();
  let gone = false;
  let real = false; // something has really burst

  // Those that lie on the floor are drawn on a strip of their own along the bottom, which evens out the steps in
  // their outlines. In the air nobody sees those, and it would take too long.
  const strip = gl.createFramebuffer();
  const [ink, depth] = [gl.createRenderbuffer(), gl.createRenderbuffer()];
  let stripHigh = 1;
  const fitStrip = () => {
    stripHigh = Math.min(Math.ceil((STRIP / (tumble.half.y * 2)) * canvas.height), canvas.height);
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindFramebuffer(gl.FRAMEBUFFER, strip);
    for (const [target, format, place] of [[ink, gl.RGBA8, gl.COLOR_ATTACHMENT0], [depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]] as const) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, target);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, canvas.width, stripHigh);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, place, gl.RENDERBUFFER, target);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  let shown = false;
  let moved = false; // something has changed since it was last drawn
  let moving = false; // something is about that doesn't tumble
  let clock = 0;
  let seenCube = { x: 0, y: 0 };
  const all = () => [...made.values()].flatMap((kind) => kind.items);

  const load = async (): Promise<void> => {
    // One after the other: the page is running already.
    for (const [name, make] of Object.entries(KINDS)) {
      await calm();
      const kind = await make(kit, tumble).catch((why) => (console.warn(`no ${name}:`, why), null));
      if (gone) return;
      if (kind) made.set(name, kind);
      if (kind) await rehearse(name, kind);
    }
    if (!made.size) throw new Error("nothing can fall");
  };
  /*
   * The first time is slow: the browser has to make room for a canvas it has never shown (up to a tenth of a
   * second), and code that has never run runs slowly. So while the page is still loading the canvas shows for a
   * moment, empty, and everything bursts a few times, a little longer each time, without ever being drawn.
   */
  const rehearse = async (name: string, kind: Kind): Promise<void> => {
    canvas.style.display = "";
    for (let i = 0; i < 8; i++) {
      await new Promise((resolve) => setTimeout(resolve, 70));
      await calm();
      if (gone || real) return; // a real one was faster
      self.pop(name as Falls, { x: 1000, y: 285, nx: 0, ny: -1, force: 1 }, { x: tumble.half.x * tumble.unit, y: tumble.half.y * tumble.unit, pixels: tumble.unit * 0.6 }, clock);
      for (let k = 1; k <= i; k++) self.step(clock + 0.02, 0.02, { x: 0, y: 0, half: 1 });
      kind.items = [];
      kind.clear?.();
      real = shown = moving = false;
    }
    canvas.style.display = "none";
  };

  const self = {
    /** Resolves once everything that can load has. */
    ready: Promise.resolve(),
    /** Whether this can fall already. */
    has: (kind: Falls) => made.has(kind),
    /** How many there are, for checks. */
    get count() {
      return { all: all().length, lying: all().filter((s) => s.since).length, low: all().filter((s) => s.touched).length };
    },
    get kinds() {
      return made;
    },
    resize(next: Stage) {
      tumble.resize(next, all());
      const pixels = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(next.width * pixels);
      canvas.height = Math.round(next.height * pixels);
      canvas.style.width = `${next.width}px`;
      canvas.style.height = `${next.height}px`;
      fitStrip();
      moved = true;
    },
    /**
     * The name bursts. `name` is where the lettering's middle is on the stage and how many CSS pixels go to one of
     * its units, as big as it is right now; the hit is in lettering units. False if it can't yet.
     */
    pop(kind: Falls, hit: Hit, name: { x: number; y: number; pixels: number }, now: number) {
      const falls = made.get(kind);
      if (!falls) return false;
      clock = now;
      falls.pop({ ...hit, now, middle: { x: name.x / tumble.unit - tumble.half.x, y: tumble.half.y - name.y / tumble.unit }, size: name.pixels / tumble.unit });
      canvas.style.display = "";
      real = shown = moved = true;
      return true;
    },
    /** `cube`: its middle on the stage and half its size, in CSS pixels. */
    step(now: number, dt: number, cube: { x: number; y: number; half: number }) {
      clock = now;
      const items = all();
      if (!(items.length || moving || moved) || dt <= 0) return;
      const { half, unit } = tumble;
      const c = { x: cube.x / unit - half.x, y: half.y - cube.y / unit, r: (cube.half / unit) * 1.18, vx: 0, vy: 0 };
      if (seenCube.x || seenCube.y) [c.vx, c.vy] = [(c.x - seenCube.x) / dt, (c.y - seenCube.y) / dt];
      if (Math.hypot(c.vx, c.vy) > 3000) c.vx = c.vy = 0;
      seenCube = { x: c.x, y: c.y };
      const lying = items.filter((s) => s.since && s.fade === 1).sort((a, b) => a.since - b.since);
      const crowd = lying.length + items.filter((s) => s.beside && !s.since).length - MOST;
      // One that the cube keeps moving lies longer, but not for ever.
      lying.forEach((s, i) => (i < crowd || now - s.since > s.lie || now - s.at > s.lie + 8) && (s.fade = 0.999));
      const n = Math.min(Math.ceil(dt * 240), 14);
      moving = false;
      for (const kind of made.values()) {
        if (kind.move?.(now, dt, c)) moving = moved = true;
        for (const s of kind.items) {
          if (s.fade < 1) s.fade = Math.max(s.fade - dt / (s.fades ?? 0.9), 0);
          if (now < s.at) continue;
          if (s.since) {
            const far = Math.hypot(s.p[0] - c.x, s.p[1] - c.y);
            if (far < c.r * 5 || s.fade < 1) moved = true; // it mirrors the cube going by
            if (far > c.r + s.reach) continue; // it lies still
            s.mark[7] = now;
            s.touched = 0.02;
            if (s.fade === 1) s.since = 0;
          }
          moved = true;
          kind.shape?.(s, now);
          const bump = kind.bump && ((down: number, spot: number) => kind.bump!(s, down, spot));
          for (let i = 0; i < n; i++) {
            const lift = tumble.step(s, dt / n, c, bump);
            kind.spring?.(s, lift, dt / n);
          }
          if (!s.since && tumble.resting(s, now)) s.since = now;
        }
        const left = kind.items.filter((s) => s.fade > 0 && !(now - s.at > 0.115 && tumble.hidden(s)));
        if (left.length === kind.items.length) continue;
        kind.items = left;
        moved = true;
      }
    },
    draw(cube: Seen | null) {
      const about = [...made.values()].filter((kind) => kind.items.length || (moving && kind.move));
      if (!moved || !(about.length || shown)) return;
      moved = false;
      shown = about.length > 0;
      if (!shown) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        canvas.style.display = "none";
        return;
      }
      const { half, unit } = tumble;
      const down = !moving && all().every((s) => s.touched && s.p[1] + s.reach * (1 + ONTO) < STRIP - half.y);
      if (down) gl.bindFramebuffer(gl.FRAMEBUFFER, strip);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      const seen = cube && { ...cube, x: cube.x / unit - half.x, y: half.y - cube.y / unit, half: cube.half / unit };
      const frame = { now: clock, half, down, fine: (half.x * 2) / canvas.width };
      for (const soft of [false, true]) {
        gl.depthMask(!soft);
        for (const kind of about) {
          gl.useProgram(kind.program);
          if (!soft) {
            showCube(gl, kind.at, seen);
            gl.uniform3f(kind.at("stage"), half.x, half.y, EYE);
          }
          kind.draw(frame, soft);
        }
      }
      // Whatever still loads finds everything the way it was.
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      if (!down) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, strip);
      gl.blitFramebuffer(0, 0, canvas.width, stripHigh, 0, 0, canvas.width, stripHigh, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    },
    /** Where everything is, for checks. */
    dump: () => all().map((s) => [s.p[0], s.p[1], s.p[2], s.p[6], (s as Loose & { curl?: number }).curl ?? 0, s.since, s.fade].map((v) => +v.toFixed(6))),
    dispose() {
      gone = true;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
  self.ready = load();
  return self;
}
