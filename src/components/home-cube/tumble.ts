import { LETTERING } from "./lettering";
import type { Hit } from "./motion";

/*
 * How anything loose falls, lands and lies. Each thing is stiff, and feels the air, the floor and the cube at a
 * handful of places on it: that alone makes thin things sway and heavy ones tip over, roll and settle.
 *
 * Lengths are in layout units (1/2000 of a 16:9 screen) from the middle of the stage, x right, y up and z toward
 * the eye.
 */
export const WEIGHT = 3400; // gravity
export const EYE = 2300; // how far the eye is from the page
export const ONTO = 0.42; // the lower a thing is, the more it is seen from above; on the floor, this much
const ABOVE = 18; // how far the floor is above the bottom of the screen

export type Stage = { width: number; height: number; unit: number; blocks: { left: number; top: number; right: number; bottom: number }[] };
export type Ball = { x: number; y: number; vx: number; vy: number; r: number }; // the cube

/** The moment the name bursts: the hit in lettering units, where the name's middle is on the stage and how big a lettering unit is, in layout units. */
export type Burst = Hit & { now: number; middle: { x: number; y: number }; size: number };
/** Where a place on the lettering is on the stage then. */
export const placeOf = ({ middle, size }: Burst, x: number, y: number) => [middle.x + (x - LETTERING.width / 2) * size, middle.y - (y - LETTERING.height / 2) * size] as const;

export type Loose = {
  at: number; // when it comes loose
  p: Float64Array; // where its middle is, how fast that goes, how it is turned, how fast it turns
  spots: Float64Array; // its places: where each is seen from its middle, which way it faces, and its share of the weight, the thing itself not turned
  lies: readonly [number, number]; // which way its length lies on itself
  light: [number, number, number]; // how easily it turns about its length, its width, and flat
  reach: number; // from its middle to its furthest place
  hold: number; // how well the air holds it where it is broad…
  slip: number; // …and how much of that is left where it goes edge first
  bounce: number; // how much of its speed the floor gives back
  tame: number; // how soon it stops rocking once it is down
  drifts?: boolean; // light enough for a draught to take it to…
  goalX: number; // …where it comes down,
  goalZ: number; // how far back,
  beside: boolean; // and whether that is on the empty page
  touched: number; // for how long the floor has had it
  mark: Float64Array; // where it was when it last moved, and when that was
  since: number; // when it came to lie, or 0
  lie: number; // how many seconds it does that before it fades
  fade: number; // how much of it is left
  fades?: number; // how many seconds that takes, if not 0.9
};

/** What every loose thing starts out as, but for its own weight and shape. */
export const loose = () => ({ p: new Float64Array(13), goalX: 0, goalZ: 0, beside: false, touched: 0, mark: new Float64Array(8), since: 0, fade: 1 });

export type Chance = ReturnType<typeof chance>;
/** The same things happen again when it starts from the same moment. */
export function chance(now: number) {
  let seed = (Math.floor(now * 1000) * 7919 + 101) % 2147483647 || 1;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) random();
  return { random, between: (a: number, b: number) => a + (b - a) * random(), either: () => (random() < 0.5 ? -1 : 1) };
}

export type Tumble = ReturnType<typeof createTumble>;

export function createTumble() {
  let stage: Stage = { width: 1, height: 1, unit: 1, blocks: [] };
  let half = { x: 1, y: 1 };

  // One place on a thing, seen from its middle, is pushed along x y z. How that turns the thing depends on how it
  // lies: it turns most easily about its own length.
  const m = new Float64Array(9); // how it is turned
  const lever = new Float64Array(3);
  const pry = (s: Loose, rx: number, ry: number, rz: number, x: number, y: number, z: number) => {
    const tx = ry * z - rz * y;
    const ty = rz * x - rx * z;
    const tz = rx * y - ry * x;
    const lx = m[0] * tx + m[3] * ty + m[6] * tz;
    const ly = m[1] * tx + m[4] * ty + m[7] * tz;
    lever[0] = lx * s.lies[0] - ly * s.lies[1];
    lever[1] = -lx * s.lies[1] - ly * s.lies[0];
    lever[2] = m[2] * tx + m[5] * ty + m[8] * tz;
  };
  const shove = (s: Loose, rx: number, ry: number, rz: number, x: number, y: number, z: number, share: number) => {
    const p = s.p;
    p[3] += x * share;
    p[4] += y * share;
    p[5] += z * share;
    pry(s, rx, ry, rz, x, y, z);
    const a = lever[0] * s.light[0] * share;
    const b = lever[1] * s.light[1] * share;
    const c = lever[2] * s.light[2] * share;
    const wx = a * s.lies[0] - b * s.lies[1];
    const wy = -a * s.lies[1] - b * s.lies[0];
    p[10] += m[0] * wx + m[1] * wy + m[2] * c;
    p[11] += m[3] * wx + m[4] * wy + m[5] * c;
    p[12] += m[6] * wx + m[7] * wy + m[8] * c;
  };
  /** The share of a push that makes the place itself go exactly that much faster. */
  const give = (s: Loose, rx: number, ry: number, rz: number, x: number, y: number, z: number) => {
    pry(s, rx, ry, rz, x, y, z);
    return 1 / (1 + lever[0] ** 2 * s.light[0] + lever[1] ** 2 * s.light[1] + lever[2] ** 2 * s.light[2]);
  };

  return {
    get half() {
      return half;
    },
    get unit() {
      return stage.unit;
    },
    /** How far from the middle the row of blocks ends. */
    get blocksEnd() {
      return stage.blocks.length ? stage.blocks[stage.blocks.length - 1].right / stage.unit - half.x : 0;
    },
    get floor() {
      return -half.y + ABOVE;
    },
    /** The window changed: the floor goes, whatever is about goes along, and stays spread over what is empty beside the blocks. */
    resize(next: Stage, about: Loose[]) {
      const [was, end, empty] = [half.y, this.blocksEnd, half.x - this.blocksEnd];
      stage = next;
      half = { x: next.width / next.unit / 2, y: next.height / next.unit / 2 };
      for (const s of about) {
        s.p[1] += was - half.y;
        const out = Math.abs(s.p[0]) - end;
        if (out > 0) s.p[0] = Math.sign(s.p[0]) * (this.blocksEnd + (out * (half.x - this.blocksEnd)) / empty);
      }
    },
    /** On by a moment. Tells how hard the air held it up; `bump` hears how fast which place hit the floor. */
    step(s: Loose, dt: number, cube: Ball, bump?: (down: number, spot: number) => void) {
      const p = s.p;
      p[4] -= WEIGHT * dt;
      // A light draught takes it to its place.
      if (!s.touched && s.drifts) {
        p[3] += (s.goalX - p[0]) * 20 * dt;
        p[5] += (s.goalZ - p[2]) * 11 * dt;
      }
      const x = p[6];
      const y = p[7];
      const z = p[8];
      const w = p[9];
      m[0] = 1 - 2 * (y * y + z * z);
      m[1] = 2 * (x * y - z * w);
      m[2] = 2 * (x * z + y * w);
      m[3] = 2 * (x * y + z * w);
      m[4] = 1 - 2 * (x * x + z * z);
      m[5] = 2 * (y * z - x * w);
      m[6] = 2 * (x * z - y * w);
      m[7] = 2 * (y * z + x * w);
      m[8] = 1 - 2 * (x * x + y * y);
      const beside = Math.hypot(p[0] - cube.x, p[1] - cube.y) < cube.r + s.reach;
      const low = p[1] - s.reach < -half.y + ABOVE;
      let [touching, pushed, lift] = [false, false, 0];
      for (let o = 0; o < s.spots.length; o += 7) {
        const q = s.spots;
        const rx = m[0] * q[o] + m[1] * q[o + 1] + m[2] * q[o + 2];
        const ry = m[3] * q[o] + m[4] * q[o + 1] + m[5] * q[o + 2];
        const rz = m[6] * q[o] + m[7] * q[o + 1] + m[8] * q[o + 2];
        const nx = m[0] * q[o + 3] + m[1] * q[o + 4] + m[2] * q[o + 5];
        const ny = m[3] * q[o + 3] + m[4] * q[o + 4] + m[5] * q[o + 5];
        const nz = m[6] * q[o + 3] + m[7] * q[o + 4] + m[8] * q[o + 5];
        const vx = p[3] + p[11] * rz - p[12] * ry;
        const vy = p[4] + p[12] * rx - p[10] * rz;
        const vz = p[5] + p[10] * ry - p[11] * rx;
        // The air: it holds what comes at it flat, and more so toward the front edge, which is what makes thin things flutter.
        const flat = vx * nx + vy * ny + vz * nz;
        const sx = vx - flat * nx;
        const sy = vy - flat * ny;
        const sz = vz - flat * nz;
        const slip = Math.hypot(sx, sy, sz) + 1;
        const lead = 1 + ((0.75 * (rx * sx + ry * sy + rz * sz)) / (slip * s.reach)) * Math.min(slip / (Math.abs(flat) + 60), 1);
        const held = s.hold * Math.abs(flat) * dt * lead;
        const f = (-flat * held) / (1 + held);
        const drawn = s.hold * s.slip * slip * dt;
        const g = -drawn / (1 + drawn);
        lift += f * q[o + 6];
        shove(s, rx, ry, rz, f * nx + g * sx, f * ny + g * sy, f * nz + g * sz, q[o + 6]);
        // The floor.
        const deep = -half.y + ABOVE - p[1] - ry;
        if (low && deep > 0) {
          touching = true;
          const down = p[4] + p[12] * rx - p[10] * rz;
          if (down < 0) {
            shove(s, rx, ry, rz, 0, -down * (down < -120 ? 1 + s.bounce : 1), 0, give(s, rx, ry, rz, 0, 1, 0));
            const across = p[3] + p[11] * rz - p[12] * ry;
            const back = p[5] + p[10] * ry - p[11] * rx;
            const fast = Math.hypot(across, back) + 1;
            const rub = Math.min((-0.7 * down) / fast, 0.6);
            shove(s, rx, ry, rz, -across * rub, 0, -back * rub, give(s, rx, ry, rz, across / fast, 0, back / fast));
            bump?.(down, o / 7);
          }
          p[1] += deep * 0.12;
        }
        // The cube: it goes through them at any depth.
        if (beside) {
          const cx = p[0] + rx - cube.x;
          const cy = p[1] + ry - cube.y;
          const far = Math.hypot(cx, cy) || 1;
          if (far < cube.r) {
            pushed = true;
            const ux = cx / far;
            const uy = Math.max(cy / far, low ? 0.15 : -1);
            const into = (vx - cube.vx) * ux + (vy - cube.vy) * uy;
            if (into < 0) shove(s, rx, ry, rz, -into * ux * 1.1, -into * uy * 1.1, 0, give(s, rx, ry, rz, ux, uy, 0));
            p[0] += ux * (cube.r - far) * 0.1;
            p[1] += uy * (cube.r - far) * 0.1;
          }
        }
      }
      if (pushed) s.touched = Math.min(s.touched, 0.02);
      else if (touching) {
        s.touched += dt;
        const calm = Math.exp(-dt * (6 + s.touched * s.tame)); // it slides and rocks less and less
        p[3] *= calm;
        p[5] *= calm;
        for (let k = 10; k < 13; k++) p[k] *= calm;
      }
      // The walls; and it neither comes too close nor goes too far back.
      const wall = half.x - s.reach * 0.6;
      if (Math.abs(p[0]) > wall) {
        p[0] = Math.sign(p[0]) * wall;
        if (p[3] * p[0] > 0) p[3] *= -0.3;
      }
      if (p[2] > 160) p[5] -= (p[2] - 160) * 60 * dt;
      if (p[2] < -420) p[5] += (-420 - p[2]) * 40 * dt;
      for (let k = 0; k < 3; k++) p[k] += p[3 + k] * dt;
      const a = p[10] * dt * 0.5;
      const b = p[11] * dt * 0.5;
      const c = p[12] * dt * 0.5;
      p[6] = x + a * w + b * z - c * y;
      p[7] = y + b * w + c * x - a * z;
      p[8] = z + c * w + a * y - b * x;
      p[9] = w - a * x - b * y - c * z;
      const l = Math.hypot(p[6], p[7], p[8], p[9]);
      for (let k = 6; k < 10; k++) p[k] /= l;
      return lift;
    },
    /** The nearest place to x where a block hides something that reaches this far. */
    behind(x: number, reach: number) {
      const spots = stage.blocks.map((b) => {
        const [left, right] = [b.left / stage.unit - half.x + reach + 12, b.right / stage.unit - half.x - reach - 12];
        return left > right ? (left + right) / 2 : Math.min(Math.max(x, left), right);
      });
      return spots.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a), spots[0] ?? x);
    },
    /** Sends a heavy thing off so that it comes down where it should, going up as fast as it does. */
    throwAt({ p, goalX, goalZ }: Loose) {
      const takes = (p[4] + Math.sqrt(p[4] ** 2 + 2 * WEIGHT * Math.max(p[1] + half.y - ABOVE, 1))) / WEIGHT;
      p[3] = p[3] * 0.4 + (goalX - p[0]) / takes;
      p[5] = (goalZ - p[2]) / takes;
    },
    /** Whether it has been about where it is for a while. */
    resting({ p, mark, touched }: Loose, now: number) {
      const turned = 1 - Math.abs(p[6] * mark[3] + p[7] * mark[4] + p[8] * mark[5] + p[9] * mark[6]);
      if (touched && Math.hypot(p[0] - mark[0], p[1] - mark[1], p[2] - mark[2]) < 2.5 && turned < 2e-4) return now - mark[7] > 0.3;
      for (let k = 0; k < 7; k++) mark[k] = p[k < 3 ? k : k + 3];
      mark[7] = now;
      return false;
    },
    /** Whether the blocks cover all of it. */
    hidden(s: Loose) {
      const row = stage.blocks;
      if (!row.length) return false;
      const k = 1 / (1 - s.p[2] / EYE); // things further back are seen closer to the middle
      const x = (half.x + s.p[0] * k) * stage.unit;
      const y = (half.y - s.p[1] * k) * stage.unit;
      const r = Math.min(s.reach * k * stage.unit, (row[0].bottom - row[0].top) * 0.45); // the longest never fit quite
      if (y - r < row[0].top || y + r > row[0].bottom) return false;
      return x - r > row[0].left && x + r < row[row.length - 1].right && row.some((b) => x > b.left && x < b.right);
    },
    /**
     * Most of what falls goes down behind the blocks. Of those near either end, the likeliest come down on the
     * empty page beside them, `apart` from each other: the outermost furthest out, all over it.
     */
    scatter<T extends Loose>(pieces: T[], { between }: Chance, apart: number, most: number, likely: (s: T, end: number) => number, send: (s: T) => void) {
      const inside = Math.max(this.blocksEnd - 150, 0);
      for (const s of pieces) s.goalX = Math.min(Math.max(s.p[0], -inside), inside);
      const room = half.x - this.blocksEnd - 90;
      const many = Math.min(Math.max(Math.round(room / apart), 1), most);
      for (const end of [-1, 1]) {
        const chosen = pieces
          .filter((s) => s.p[0] * end > 90)
          .map((s) => ({ s, score: likely(s, end) }))
          .sort((a, b) => b.score - a.score)
          .slice(0, many)
          .map(({ s }) => s)
          .sort((a, b) => (b.p[0] - a.p[0]) * end);
        chosen.forEach((s, i) => {
          s.beside = true;
          s.goalX = end * (half.x - 65 - (room * (i + 0.5 + between(-0.35, 0.35))) / chosen.length);
          send(s);
        });
      }
    },
  };
}
