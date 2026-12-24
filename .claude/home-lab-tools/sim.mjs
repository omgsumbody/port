// Let the cube drift for a long time in one window size and look for anything wrong.
// node sim.mjs <size index, 0-7> <minutes> [seed] [push]      It uses the page's own motion and size code (js.mjs) and layout (rooms.mjs).
import { readFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
const { createMotion } = await import(pathToFileURL("js/motion.js")); const { createSize } = await import(pathToFileURL("js/size.js"));
const [, , which, minutes, seed = "0", pushy = ""] = process.argv;
const R = JSON.parse(readFileSync("rooms.json", "utf8"))[+which]; for (const o of R.obstacles) o.lines = Float32Array.from(o.lines);
const NAME = R.obstacles.filter((o) => o.id === "name"), k = 2000 / R.name[2], ALL = NAME.flatMap((o) => [...o.lines]), MID = NAME[0].middle;
const FLOOR = Math.min(...R.obstacles.filter((o) => o.id.startsWith("block")).map((o) => o.top)); // the name's outline is only complete above the blocks
const FPS = +(process.env.FPS ?? 60);

// What the name does when it is hit, as CubeHome and the materials have it: all of them stand out as far.
let clock = 0, until = Infinity; const size = createSize(), standsOut = () => 9.25 * size.air(clock);
let foil = false, pops = 0; const fills = [], again = [], menu = [], hits = [], where = new Array(20).fill(0);
const onHit = (id, { force, x }) => {
  hits.push(clock); if (id.startsWith("menu")) menu.push(clock); if (id !== "name") return;
  where[Math.min(19, Math.max(0, Math.floor((((x - MID.x) / size.at(clock) + MID.x - R.name[0]) * k) / 100)))]++;
  const caught = size.air(clock) > 0, since = size.since(clock);
  if (size.hit(clock)) { fills.push(clock); if (!caught) foil = !foil; } else { again.push([clock, since, force]); if (foil && since > 0.9) { size.burst(clock); foil = false; pops++; } } // the first time it is foil, and foil pops
  until = clock + 3.6;
};
let s = (+seed + 1) * 7919; const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
const m = createMotion(R, { x: R.width - 159 * R.unit, y: 282 * R.unit, angle: +seed ? rnd() * Math.PI * 2 : Math.atan2(R.name[1] + R.name[3] * 0.24 - 282 * R.unit, R.name[0] + R.name[2] * 0.985 - (R.width - 159 * R.unit)) }, onHit);

const inside = (l, x, y) => { let odd = false; for (let i = 0; i < l.length; i += 4) if (l[i + 1] > y !== l[i + 3] > y && x < ((l[i + 2] - l[i]) * (y - l[i + 1])) / (l[i + 3] - l[i + 1]) + l[i]) odd = !odd; return odd; };
const gap = (l, x, y) => { let b = Infinity; for (let i = 0; i < l.length; i += 4) { const ux = l[i + 2] - l[i], uy = l[i + 3] - l[i + 1], t = Math.min(1, Math.max(0, ((x - l[i]) * ux + (y - l[i + 1]) * uy) / (ux * ux + uy * uy || 1))); b = Math.min(b, Math.hypot(x - l[i] - ux * t, y - l[i + 1] - uy * t)); } return b; };
let worst = [0], worstSolid = [0], jump = [0], fastest = [0], turned = [0], tight = 0, px = m.x, py = m.y; const still = [], trail = [], after = []; let h0 = { ...m.heading };
const steps = minutes * 60 * FPS;
for (let n = 0; n < steps; n++) {
  if (pushy && n % 400 > 340) m.pointer({ x: m.x + Math.sin(n / 9) * R.half * 3, y: m.y + Math.cos(n / 13) * R.half * 3 }); else if (pushy) m.pointer(null);
  clock += 1 / FPS; if (until <= clock) { size.release(clock); until = Infinity; }
  const big = size.at(clock), swell = (standsOut() * big) / k, was = hits.length; m.grow("name", big, swell); m.step(1 / FPS);
  const h = m.heading, moved = Math.hypot(m.x - px, m.y - py), due = (Math.max(h.speed, h0.speed) * R.unit) / FPS; px = m.x; py = m.y;
  if (moved - due > jump[0]) jump = [moved - due, clock]; if (h.speed > fastest[0]) fastest = [h.speed, clock];
  if (hits.length === was) { const a = Math.acos(Math.min(1, h.dx * h0.dx + h.dy * h0.dy)) * (180 / Math.PI); if (a > turned[0]) turned = [a, clock]; } h0 = { ...h }; // turned by something other than a bounce
  if (fills.length && Math.abs(clock - fills.at(-1) - 0.4) < 0.5 / FPS) after.push(h.speed);
  if (n % 3 === 0) { // is any part of it inside something?
    const o = m.outline, r = R.half * 1.8, nearName = (() => { const x = (m.x - MID.x) / big + MID.x, y = (m.y - MID.y) / big + MID.y, q = r / big + swell; return x > R.name[0] - q && x < R.name[0] + R.name[2] + q && y > R.name[1] - q; })();
    for (let i = 0; i < o.x.length; i += 2) { const x = m.x + o.x[i], y = m.y + o.y[i];
      const nx = (x - MID.x) / big + MID.x, ny = (y - MID.y) / big + MID.y;
      if (nearName && ny < FLOOR) { let d = Infinity; for (const p of NAME) if (nx > p.left - 12 && nx < p.right + 12 && ny > p.top - 12) d = Math.min(d, gap(p.lines, nx, ny)); const deep = d === Infinity ? -1 : inside(ALL, nx, ny) ? d * big + swell : swell - d * big; if (deep > worst[0]) worst = [deep, clock]; }
      for (const p of R.obstacles) if (p.id !== "name" && x > p.left && x < p.right && y > p.top && y < p.bottom && inside(p.lines, x, y)) { const d = gap(p.lines, x, y); if (d > worstSolid[0]) worstSolid = [d, clock, p.id]; }
      tight = Math.max(tight, -x, -y, x - R.width, y - R.height); } }
  if (n % (FPS / 2) === 0) { trail.push([m.x, m.y]); if (trail.length > 12) trail.shift(); if (trail.length === 12) { const xs = trail.map((p) => p[0]), ys = trail.map((p) => p[1]); if (Math.max(...xs) - Math.min(...xs) < R.half * 1.6 && Math.max(...ys) - Math.min(...ys) < R.half * 1.6) still.push([+clock.toFixed(1), Math.round(m.x), Math.round(m.y)]); } }
}
let most = 0, mostAt = 0; for (let i = 0, j = 0; i < hits.length; i++) { while (hits[i] - hits[j] > 2) j++; if (i - j + 1 > most) [most, mostAt] = [i - j + 1, hits[i]]; }
const gaps = fills.slice(1).map((t, i) => t - fills[i]).sort((a, b) => a - b), q = (l, p) => l[Math.min(l.length - 1, Math.floor(l.length * p))] ?? 0; after.sort((a, b) => a - b);
if (process.env.AGAIN) console.log("second hits (when, how long after the first, how hard):", JSON.stringify(again.filter((d) => d[1] > 0.45).slice(0, 10).map((d) => d.map((v) => +v.toFixed(2)))));
console.log(`${R.width}x${R.height}${+seed ? " #" + seed : ""}${pushy ? " pushed about" : ""}: fills every ${((minutes * 60) / fills.length).toFixed(1)} s (half within ${q(gaps, 0.5).toFixed(0)}, 9 in 10 within ${q(gaps, 0.9).toFixed(0)}, longest ${q(gaps, 1).toFixed(0)}), first at ${fills[0]?.toFixed(1)} s; hit again while full ${again.length} times (${again.filter((d) => d[1] < 0.35).length} within .35 s), popped ${pops} times; menu every ${((minutes * 60) / menu.length).toFixed(0)} s
    overlap: name ${worst[0].toFixed(2)} px${worst[1] ? " at " + worst[1].toFixed(1) : ""}, blocks/menu ${worstSolid[0].toFixed(2)}, walls ${tight.toFixed(2)}; biggest jump ${jump[0].toFixed(2)} px at ${jump[1]?.toFixed(1)}; lingering ${still.length}${still.length ? " " + JSON.stringify(still.slice(0, 3)) : ""}; most bounces in 2 s ${most} at ${mostAt.toFixed(1)}
    speed 0.4 s after a hit (cruise 170): half ${q(after, 0.5).toFixed(0)}, 9 in 10 ${q(after, 0.9).toFixed(0)}, most ${q(after, 1).toFixed(0)}; fastest ever ${fastest[0].toFixed(0)}; most turned in one frame without a bounce ${turned[0].toFixed(1)}° at ${turned[1]?.toFixed(1)}; where on the name: ${where.join(" ")}`);
