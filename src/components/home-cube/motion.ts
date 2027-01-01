import { LOGO_POSE, outlinePoints } from "./cube-shape";

/*
 * How the cube moves. It drifts and turns forever at a calm cruising speed and bounces off
 * everything solid, like the DVD logo. The pointer can nudge it but not grab it:
 *   - pushed along its path it speeds up, to match the pointer at most;
 *   - pushed from the side its path bends, a little;
 *   - pushed against its path it only slows down. It never turns back.
 * Afterwards it settles into its cruise again.
 *
 * Its outline is worked out from its real shape and angle, so it touches things exactly where
 * they are drawn. Everything here is in CSS pixels, y down; no DOM and no three.js.
 */

// Speeds are in layout units a second. The layout is 2000 units wide (see CubeHome.tsx).
export const TUNING = {
  cruise: 170, // the speed it always comes back to
  max: 1000, // no push takes it past this
  crawl: 30, // as slow as pushing against it can make it
  settle: 1.7, // seconds to ease back down to cruise after a push…
  recover: 1.2, // …and back up to it after being slowed
  bounce: 0.86, // speed kept through a bounce; the rest comes back as it recovers
  bend: 0.5, // most one nudge can bend its path, in radians (about 29 degrees)
  lean: 0.21, // most a bounce can stray from true to reach something that reacts (12 degrees)
  shove: 340, // as fast as something that swells up against it can send it off
  roll: 0.36, // how much it turns for the distance it travels; 1 would be rolling on glass
  spin: 7, // fastest it turns, in radians a second
};

const FLATTEST = Math.sin((15 * Math.PI) / 180); // never drifts closer than this to dead level or dead upright

/**
 * A solid shape: closed outlines as x0, y0, x1, y1 segments, each with its solid side on the right.
 * The lively ones change when they are hit: for a while one may be `size` times as big, about its
 * middle, and stand out `swell` past its lines. One thing may be made of several obstacles that share
 * an id and a middle.
 */
export type Obstacle = {
  id: string;
  lively: boolean;
  lines: Float32Array;
  left: number;
  top: number;
  right: number;
  bottom: number;
  middle: { x: number; y: number };
  size: number;
  swell: number;
};
export type Room = { width: number; height: number; unit: number; half: number; obstacles: Obstacle[] };
/** A bounce: how hard, where, and the way out of the thing that was hit. */
export type Hit = { force: number; x: number; y: number; nx: number; ny: number };
export type Motion = ReturnType<typeof createMotion>;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
/** Share of the way to a target covered in `dt`, for a time constant of `t` seconds. */
const ease = (dt: number, t: number) => 1 - Math.exp(-dt / t);

const POINTS = outlinePoints();
const RAYS = 36; // directions checked over half a turn (even); the other half mirrors it

export function createMotion(room: Room, start: { x: number; y: number; angle: number }, onHit: (id: string, hit: Hit) => void) {
  let { width, height, unit, half } = room;
  let obstacles = room.obstacles;

  let x = start.x;
  let y = start.y;
  let dx = Math.cos(start.angle);
  let dy = Math.sin(start.angle);
  let speed = 0; // in layout units; it eases up to cruise from rest
  const turn: [number, number, number, number] = [...LOGO_POSE];

  // Spin, in radians a second about screen axes (x right, y up, z toward us):
  // rolling with its travel, what the pointer gave it, and the twist from off-centre hits.
  let rollX = 0;
  let rollY = 0;
  let pushX = 0;
  let pushY = 0;
  let twist = 0;

  // ─── Outline ───
  const sx = new Float32Array(POINTS.length / 3);
  const sy = new Float32Array(POINTS.length / 3);
  const hullX = new Float64Array(RAYS * 2);
  const hullY = new Float64Array(RAYS * 2);
  const coreX = new Float64Array(RAYS * 2); // the same, drawn in by `skin`
  const coreY = new Float64Array(RAYS * 2);
  const reach = new Float64Array(RAYS);
  let radius = 0; // furthest the outline gets from its centre
  let skin = 0;

  const outline = () => {
    const [qx, qy, qz, qw] = turn;
    const a = (1 - 2 * (qy * qy + qz * qz)) * half;
    const b = 2 * (qx * qy - qz * qw) * half;
    const c = 2 * (qx * qz + qy * qw) * half;
    const d = -2 * (qx * qy + qz * qw) * half; // screen y runs down
    const e = -(1 - 2 * (qx * qx + qz * qz)) * half;
    const f = -2 * (qy * qz - qx * qw) * half;
    for (let i = 0, p = 0; i < sx.length; i++, p += 3) {
      sx[i] = a * POINTS[p] + b * POINTS[p + 1] + c * POINTS[p + 2];
      sy[i] = d * POINTS[p] + e * POINTS[p + 1] + f * POINTS[p + 2];
    }
    radius = 0;
    for (let k = 0; k < RAYS; k++) {
      const cos = Math.cos((k * Math.PI) / RAYS);
      const sin = Math.sin((k * Math.PI) / RAYS);
      let best = 0;
      let at = 0;
      for (let i = 0; i < sx.length; i++) {
        const v = sx[i] * cos + sy[i] * sin;
        if (v > best || -v > best) {
          best = Math.abs(v);
          at = v > 0 ? i + 1 : -(i + 1);
        }
      }
      const s = Math.sign(at);
      const px = sx[Math.abs(at) - 1] * s;
      const py = sy[Math.abs(at) - 1] * s;
      const len = Math.hypot(px, py);
      const inner = 1 - skin / len;
      reach[k] = best;
      radius = Math.max(radius, len);
      hullX[k] = px;
      hullY[k] = py;
      hullX[k + RAYS] = -px;
      hullY[k + RAYS] = -py;
      coreX[k] = px * inner;
      coreY[k] = py * inner;
      coreX[k + RAYS] = -px * inner;
      coreY[k + RAYS] = -py * inner;
    }
  };

  // ─── Contact ───
  // The deepest overlap found, as the way out of it and how far, and where on the cube it is.
  const hit = { depth: 0, nx: 0, ny: 0, px: 0, py: 0, by: null as Obstacle | "wall" | null };

  // How far the cube reaches past the line through (lx, ly) with outward normal (nx, ny).
  const overlap = (nx: number, ny: number, lx: number, ly: number, by: Obstacle | "wall") => {
    let low = Infinity;
    let at = 0;
    for (let k = 0; k < RAYS * 2; k++) {
      const v = hullX[k] * nx + hullY[k] * ny;
      if (v < low) {
        low = v;
        at = k;
      }
    }
    const depth = lx * nx + ly * ny - low;
    if (depth <= hit.depth) return;
    hit.depth = depth;
    hit.nx = nx;
    hit.ny = ny;
    hit.px = hullX[at];
    hit.py = hullY[at];
    hit.by = by;
  };

  // The nearest pair of points found so far between a line and the cube's core: how far apart
  // (squared), the way from the line to the cube, and the point on the line.
  const near = { d: 0, x: 0, y: 0, lx: 0, ly: 0 };
  const measure = (px: number, py: number, ax: number, ay: number, bx: number, by: number, pointIsCube: boolean) => {
    const ux = bx - ax;
    const uy = by - ay;
    const t = clamp(((px - ax) * ux + (py - ay) * uy) / (ux * ux + uy * uy || 1), 0, 1);
    const gx = px - (ax + ux * t);
    const gy = py - (ay + uy * t);
    const d = gx * gx + gy * gy;
    if (d >= near.d) return;
    near.d = d;
    near.x = pointIsCube ? gx : -gx;
    near.y = pointIsCube ? gy : -gy;
    near.lx = pointIsCube ? px - gx : px;
    near.ly = pointIsCube ? py - gy : py;
  };

  const against = (o: Obstacle) => {
    const { size, swell } = o;
    const within = radius + swell;
    // Everything from the cube's centre, with the thing as big as it is right now.
    const zx = o.middle.x * (1 - size) - x;
    const zy = o.middle.y * (1 - size) - y;
    if (o.right * size + zx < -within || o.left * size + zx > within || o.bottom * size + zy < -within || o.top * size + zy > within) return;
    for (let i = 0; i < o.lines.length; i += 4) {
      const ax = o.lines[i] * size + zx;
      const ay = o.lines[i + 1] * size + zy;
      const bx = o.lines[i + 2] * size + zx;
      const by = o.lines[i + 3] * size + zy;
      const len = Math.hypot(bx - ax, by - ay);
      if (len < 1e-6) continue;
      const ox = (by - ay) / len; // outward normal
      const oy = (ax - bx) / len;
      const away = -(ax * ox + ay * oy); // how far in front of this line the cube's centre is
      if (away < 0 || away > within) continue;
      near.d = Infinity;
      measure(0, 0, ax, ay, bx, by, true);
      if (near.d > within * within) continue;

      // The nearest points of the line and the cube's core give the direction of contact.
      near.d = Infinity;
      for (let k = 0; k < RAYS * 2; k++) {
        const m = (k + 1) % (RAYS * 2);
        measure(coreX[k], coreY[k], ax, ay, bx, by, true);
        measure(ax, ay, coreX[k], coreY[k], coreX[m], coreY[m], false);
        measure(bx, by, coreX[k], coreY[k], coreX[m], coreY[m], false);
      }
      const d = Math.sqrt(near.d);
      if (d > skin * 1.5 + swell) continue;
      let nx = near.x / d;
      let ny = near.y / d;
      // If the core has crossed the line that direction means nothing; go straight out instead.
      let clear = d > 1e-3;
      for (let k = 0; clear && k < RAYS * 2; k++) clear = (coreX[k] - near.lx) * nx + (coreY[k] - near.ly) * ny > -0.25;
      if (!clear) {
        nx = ox;
        ny = oy;
      }
      overlap(nx, ny, near.lx + nx * swell, near.ly + ny * swell, o);
    }
  };

  // ─── Luck ───
  // Left to chance, most bounces lead to a bare wall and long spells go by with nothing changing.
  // So each bounce may lean a few degrees, if that is all it takes to reach something lively.
  let clock = 0;
  const met = new Map<string, number>(); // when each thing was last hit

  // Seconds at cruise until a path would reach something lively, up to three bounces on. It takes
  // the cube for a ball and everything else for boxes, which is plenty to choose a path by.
  const SOON = 14;
  const wait = (hx: number, hy: number) => {
    const r = radius * 0.85;
    let fx = clamp(x, r, width - r);
    let fy = clamp(y, r, height - r);
    let far = 0;
    for (let leg = 0; leg < 4; leg++) {
      const wx = hx > 0 ? (width - r - fx) / hx : (r - fx) / hx;
      const wy = hy > 0 ? (height - r - fy) / hy : (r - fy) / hy;
      let d = Math.min(wx, wy);
      let sideways = wx < wy;
      let first: Obstacle | null = null;
      for (const o of obstacles) {
        const enterX = ((hx > 0 ? o.left - r : o.right + r) - fx) / hx;
        const leaveX = ((hx > 0 ? o.right + r : o.left - r) - fx) / hx;
        const enterY = ((hy > 0 ? o.top - r : o.bottom + r) - fy) / hy;
        const leaveY = ((hy > 0 ? o.bottom + r : o.top - r) - fy) / hy;
        const enter = Math.max(enterX, enterY);
        if (enter <= 1 || enter >= d || enter > Math.min(leaveX, leaveY)) continue;
        d = enter;
        sideways = enterX > enterY;
        first = o;
      }
      far += d;
      if (first?.lively) {
        const ago = clock - (met.get(first.id) ?? -Infinity);
        return far / (TUNING.cruise * unit) + 4 * Math.exp(-ago / 15); // rather somewhere it hasn't just been
      }
      fx += hx * d;
      fy += hy * d;
      if (sideways) hx = -hx;
      else hy = -hy;
    }
    return SOON;
  };
  const lean = (nx: number, ny: number) => {
    let best = Infinity;
    let bx = dx;
    let by = dy;
    for (let i = -10; i <= 10; i++) {
      const a = (i / 10) * TUNING.lean;
      const hx = dx * Math.cos(a) - dy * Math.sin(a);
      const hy = dx * Math.sin(a) + dy * Math.cos(a);
      const stuck = (nx !== 0 || ny !== 0) && hx * nx + hy * ny < 0.2; // back into what it just hit
      if (stuck || Math.abs(hx) < FLATTEST || Math.abs(hy) < FLATTEST) continue;
      const cost = wait(hx, hy) + Math.abs(i) * 0.12; // straighter is better
      if (cost < best) [best, bx, by] = [cost, hx, hy];
    }
    dx = bx;
    dy = by;
  };

  // ─── Bounces ───
  const due = new Map<string, { size: number; swell: number }>(); // what a thing comes to by the end of the step
  let growing: { o: Obstacle; size: number; swell: number }[] = []; // what is on its way there, and how fast, a second

  // Something that grows faster than the cube is getting away from it shoves it along.
  const shove = () => {
    const g = growing.find(({ o }) => o === hit.by);
    if (!g) return;
    const { middle, size } = g.o;
    const pace = Math.min(((g.size / size) * ((x + hit.px - middle.x) * hit.nx + (y + hit.py - middle.y) * hit.ny) + g.swell) / unit, TUNING.shove);
    const more = pace - (dx * hit.nx + dy * hit.ny) * speed;
    if (pace <= 0 || more <= 0) return;
    const vx = dx * speed + hit.nx * more;
    const vy = dy * speed + hit.ny * more;
    const v = Math.hypot(vx, vy);
    dx = vx / v;
    dy = vy / v;
    speed = Math.min(v, TUNING.max);
  };

  const bounce = () => {
    const into = dx * hit.nx + dy * hit.ny;
    if (into > -1e-3) return;
    const id = hit.by === "wall" ? "wall" : hit.by!.id;
    dx -= 2 * into * hit.nx;
    dy -= 2 * into * hit.ny;
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    const force = -into * speed;
    // An off-centre hit sets it twisting, and it starts rolling its new way at once.
    twist = clamp(twist - ((hit.px * hit.ny - hit.py * hit.nx) / radius) * ((force * unit) / radius) * 1.5, -3, 3);
    const k = (TUNING.roll * speed * unit) / radius;
    rollX += (dy * k - rollX) * 0.5;
    rollY += (dx * k - rollY) * 0.5;
    speed *= TUNING.bounce;
    met.set(id, clock);
    lean(hit.nx, hit.ny);
    onHit(id, { force: force / TUNING.cruise, x: x + hit.px, y: y + hit.py, nx: hit.nx, ny: hit.ny });
  };

  const move = (dt: number) => {
    x += dx * speed * unit * dt;
    y += dy * speed * unit * dt;

    let wx = rollX + pushX;
    let wy = rollY + pushY;
    let wz = twist;
    const w = Math.hypot(wx, wy, wz);
    if (w > 1e-6) {
      const angle = (Math.min(w, TUNING.spin) * dt) / 2;
      const s = Math.sin(angle) / w;
      const c = Math.cos(angle);
      wx *= s;
      wy *= s;
      wz *= s;
      const [qx, qy, qz, qw] = turn;
      turn[0] = c * qx + wx * qw + wy * qz - wz * qy;
      turn[1] = c * qy - wx * qz + wy * qw + wz * qx;
      turn[2] = c * qz + wx * qy - wy * qx + wz * qw;
      turn[3] = c * qw - wx * qx - wy * qy - wz * qz;
      const n = Math.hypot(...turn);
      for (let i = 0; i < 4; i++) turn[i] /= n;
    }
    outline();

    // A corner can touch two things at once: settle them one at a time, deepest first.
    for (let pass = 0; pass < 5; pass++) {
      hit.depth = 1e-3;
      hit.by = null;
      const across = reach[0];
      const upright = reach[RAYS / 2];
      if (across - x > hit.depth) overlap(1, 0, -x, 0, "wall");
      if (x + across - width > hit.depth) overlap(-1, 0, width - x, 0, "wall");
      if (upright - y > hit.depth) overlap(0, 1, 0, -y, "wall");
      if (y + upright - height > hit.depth) overlap(0, -1, 0, height - y, "wall");
      for (const o of obstacles) against(o);
      if (!hit.by) break;
      x += hit.nx * hit.depth;
      y += hit.ny * hit.depth;
      bounce();
      shove();
    }
  };

  // ─── Pointer ───
  let seen: { x: number; y: number } | null = null;
  let last: { x: number; y: number } | null = null;
  let pace = 0; // the pointer's speed, smoothed, in layout units a second
  let bent = 0; // how far the current nudge has bent the path so far
  let since = 1; // seconds since the pointer last touched the cube

  const touches = (px: number, py: number) => {
    const slack = 5 * unit; // fingers and cursors aren't points
    for (let k = 0; k < RAYS; k++) {
      if (Math.abs(px * Math.cos((k * Math.PI) / RAYS) + py * Math.sin((k * Math.PI) / RAYS)) > reach[k] + slack) return false;
    }
    return true;
  };

  const nudge = (dt: number) => {
    since += dt;
    if (since > 0.3) bent = 0;
    if (!seen) {
      last = null;
      pace = 0;
      return;
    }
    if (!last) last = { ...seen };
    const mx = seen.x - last.x;
    const my = seen.y - last.y;
    const moved = Math.hypot(mx, my);
    pace += (moved / unit / dt - pace) * ease(dt, 0.04);
    if (moved > 0) {
      // How much of this stroke was over the cube, in layout units.
      const steps = Math.ceil(moved / (4 * unit));
      let inside = 0;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        if (touches(last.x + mx * t - x, last.y + my * t - y)) inside += moved / unit / steps;
      }
      if (inside > 0) {
        since = 0;
        const ux = mx / moved;
        const uy = my / moved;
        const along = ux * dx + uy * dy; // 1 with its path, -1 against it
        const side = dx * uy - dy * ux;

        const target = Math.min(pace * Math.max(along, 0), TUNING.max);
        if (target > speed) speed += (target - speed) * (1 - Math.exp(-inside / 45));
        if (along < 0) speed = Math.max(speed * Math.exp((along * inside) / 60), Math.min(speed, TUNING.crawl));

        if (along > -0.5) {
          const firm = Math.min(pace / 500, 1);
          const bend = clamp(bent + side * firm * 0.7 * (1 - Math.exp(-inside / 70)), -TUNING.bend, TUNING.bend) - bent;
          bent += bend;
          const c = Math.cos(bend);
          const s = Math.sin(bend);
          [dx, dy] = [dx * c - dy * s, dx * s + dy * c];
          // The surface is dragged along under the pointer, like a ball under a hand.
          const drag = (Math.min(pace, TUNING.max) * unit * 0.4) / radius;
          const grip = (1 - Math.exp(-inside / 50)) * (1 - Math.max(-along, 0));
          pushX += (uy * drag - pushX) * grip;
          pushY += (ux * drag - pushY) * grip;
        }
      }
    }
    last = { ...seen };
  };

  // Left alone, a path close to level or upright would bounce between the same two things forever.
  const steer = (dt: number) => {
    const level = Math.abs(dy) < FLATTEST;
    const upright = Math.abs(dx) < FLATTEST;
    if (!level && !upright) return;
    const rate = 0.35 * dt * (level ? 1 : -1) * (Math.sign(dx) || 1) * (Math.sign(dy) || 1);
    const c = Math.cos(rate);
    const s = Math.sin(rate);
    [dx, dy] = [dx * c - dy * s, dx * s + dy * c];
  };

  const resize = (next: Room) => {
    // Keep its place in the open room as the window changes; anything it lands in pushes it out.
    x *= next.width / width;
    y *= next.height / height;
    for (const o of next.obstacles) {
      const same = obstacles.find(({ id }) => id === o.id);
      if (same) [o.size, o.swell] = [same.size, (same.swell * next.unit) / unit];
    }
    ({ width, height, unit, half, obstacles } = next);
    skin = 8 * unit;
    outline();
    x = clamp(x, radius, Math.max(width - radius, radius));
    y = clamp(y, radius, Math.max(height - radius, radius));
  };
  resize(room);
  lean(0, 0); // set off toward something

  return {
    turn,
    get x() {
      return x;
    },
    get y() {
      return y;
    },
    get heading() {
      return { dx, dy, speed };
    },
    get unit() {
      return unit;
    },
    get outline() {
      return { x: hullX, y: hullY };
    },
    resize,
    /** Where the pointer is now, or null when it leaves. */
    pointer(at: { x: number; y: number } | null) {
      seen = at;
    },
    /** Forget where the pointer was, so a new touch doesn't sweep across from the last one. */
    lift() {
      seen = last = null;
    },
    /** How big something is by the end of the next step: `size` times itself, standing out `swell` past its lines. */
    grow(id: string, size: number, swell: number) {
      due.set(id, { size, swell });
    },
    step(dt: number) {
      clock += dt;
      nudge(dt);
      steer(dt);
      speed += (TUNING.cruise - speed) * ease(dt, speed > TUNING.cruise ? TUNING.settle : TUNING.recover);
      const roll = (TUNING.roll * speed * unit) / radius;
      rollX += (dy * roll - rollX) * ease(dt, 0.3);
      rollY += (dx * roll - rollY) * ease(dt, 0.3);
      const fade = ease(dt, 1.4);
      pushX -= pushX * fade;
      pushY -= pushY * fade;
      twist -= twist * ease(dt, 2.4);

      const spin = Math.min(Math.hypot(rollX + pushX, rollY + pushY, twist), TUNING.spin);
      // Whatever is growing gets there along with the cube, a bit at a time.
      let edge = 0; // the fastest any of it moves
      growing = [];
      for (const o of obstacles) {
        const to = due.get(o.id);
        if (!to || (to.size === o.size && to.swell === o.swell)) continue;
        const g = { o, size: (to.size - o.size) / dt, swell: (to.swell - o.swell) / dt };
        const { x: mx, y: my } = o.middle;
        const far = Math.hypot(Math.max(mx - o.left, o.right - mx), Math.max(my - o.top, o.bottom - my));
        edge = Math.max(edge, Math.abs(g.size) * far + Math.abs(g.swell));
        growing.push(g);
      }
      const n = clamp(Math.ceil(((Math.max(speed * unit, spin * radius) + edge) * dt) / (skin * 0.5)), 1, 16);
      for (let i = 0; i < n; i++) {
        for (const g of growing) {
          g.o.size += (g.size * dt) / n;
          g.o.swell += (g.swell * dt) / n;
        }
        move(dt / n);
      }
      for (const { o } of growing) Object.assign(o, due.get(o.id));
    },
  };
}
