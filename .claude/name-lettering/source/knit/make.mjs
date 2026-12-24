/*
 * The lettering as cable knitting: node make.mjs [--install], about 15 seconds, writes knit.webp where it is run.
 * Every pen line is a rope of three knitted tubes wound round each other. Where lines cross, the one written later
 * goes over the other. Wool is matt and nothing on it moves, so its light, shadows and all, is worked out here.
 */
import { N, PILLS, W, X, Y, at, blur, clamp, codes, distance, edge as whole, lines, nearest, noise, rand, rings, store } from "../shared/shape.mjs";
const TURN = PILLS ? 3.9 : 5.2; // how far a strand goes until it is back on top, in half widths
const OFF = 0.41, TUBE = 0.65, RISE = 0.44; // how far the strands lie from the middle, how thick they are and how high they climb, in half widths
const WALES = 8, STITCH = 8.6; // columns of stitches round the half of a tube that shows, and how long a stitch is
const { hypot, abs, floor, min, max, sqrt, sin, cos, asin, PI } = Math;

// a line rises where it goes over one that was there before
const lifts = lines.map((line, k) => { const hit = line.p.map(([x, y]) => (lines.slice(0, k).some((o) => o.p.some(([a, b], i) => hypot(a - x, b - y) < o.wide[i] * 0.92)) ? 1 : 0)); return hit.map((_, i) => { let s = 0, n = 0; for (let j = max(0, i - 9); j <= min(hit.length - 1, i + 9); j++) { s += hit[j]; n++; } return s / n; }); });
const high = new Float32Array(N).fill(-1), fine = new Float32Array(N), fibre = new Float32Array(N), lobe = new Float32Array(N).fill(1), soft = new Float32Array(N);
lines.forEach((line, k) => { const by = nearest(), off = distance([line.p], null, 56, { near: by, open: true }); const start = rand(k, 7) * 2 * PI, last = line.p.length - 1;
  for (let n = 0; n < N; n++) { if (by.id[n] < 0 || whole[n] > 4) continue; const f = by.at[n], i = min(floor(f), last - 1), t = f - i, mix = (a) => a[i] * (1 - t) + a[i + 1] * t; const w = mix(line.wide); if (off[n] > w + 9) continue;
    const dx = line.way[i][0] * (1 - t) + line.way[i + 1][0] * t, dy = line.way[i][1] * (1 - t) + line.way[i + 1][1] * t, px = X(n) - mix(line.xs), py = Y(n) - mix(line.ys); const side = -px * dy + py * dx, on = f <= 0 || f >= last ? abs(px * dx + py * dy) : 0; const cap = sqrt(max(0.02, 1 - (on / (w + 1)) ** 2)), s = f * line.step + (f <= 0 ? -on : on) * 0.8, fat = w * cap;
    let best = null; for (let q = 0; q < 3; q++) { const turn = (2 * PI * s) / (TURN * w) + (2 * PI * q) / 3 + start, c = OFF * fat * sin(turn), slant = OFF * w * ((2 * PI) / (TURN * w)) * cos(turn), up = 1 / sqrt(1 + slant * slant), r = TUBE * fat; const a = clamp(((side - c) * up) / r, -1.4, 1.4), z = RISE * w * cos(turn) * cap + (abs(a) < 1 ? 0.92 * r * sqrt(1 - a * a) : -(abs(a) - 1) * r * 2); if (!best || z > best.z) best = { z, a, along: s * 1.08 + (side - c) * slant * up, q }; }
    const z = best.z + mix(lifts[k]) * w * 0.95; if (z <= high[n]) continue; high[n] = z;
    const col = (asin(clamp(best.a, -1, 1)) / PI) * WALES + 20, v = col - floor(col) - 0.5, leg = (abs(v) - 0.25) / 0.25, row = best.along / STITCH - abs(v) * 1.25, r = row - floor(row); fine[n] = sqrt(max(0, 1 - leg * leg)) * (0.5 + 0.5 * sin(PI * r) ** 0.7);
    fibre[n] = noise(best.along / 2.1 + best.q * 40, col * 7, k) * 0.6 + noise(best.along / 5, col * 15, k + 20) * 0.4; soft[n] = abs(best.a);
    const out = max(...[0, 1, 2].map((q) => sin((2 * PI * s) / (TURN * w) + (2 * PI * q) / 3 + start) * (side < 0 ? -1 : 1))); lobe[n] = clamp((out - 0.866) / 0.134); } });
// its outline follows the strands, and the wool is a little hairy
const drawn = whole.map((v, i) => v + 3.4 * (1 - lobe[i]) + 1.1 * (noise(X(i) / 2.6, Y(i) / 2.6, 3) - 0.5)); const edge = distance(rings(drawn), (i) => drawn[i] < 0, 64);

const z = high.map((v, i) => (edge[i] < 0 ? max(v, 0) + 3.1 * fine[i] : 0)), wide = blur(z, 9), close = blur(z, 3); const shade = new Float32Array(N), hair = new Float32Array(N); const L = [-0.46, -0.6, 0.655], flat = hypot(L[0], L[1]);
for (let i = 0; i < N; i++) { if (edge[i] >= 1.5) continue; const lim = (v) => clamp(v, -2.6, 2.6), gx = lim((z[i + 1] - z[i - 1]) / 2), gy = lim((z[i + W] - z[i - W]) / 2), l = hypot(gx, gy, 1); const lit = max(0, (-gx * L[0] - gy * L[1] + L[2]) / l), wrap = max(0, ((-gx * L[0] - gy * L[1] + L[2]) / l + 0.5) / 1.5);
  let dark = 0; for (let d = 2.5; d < 46; d += 2) { const j = i + Math.round((L[0] / flat) * d) + W * Math.round((L[1] / flat) * d); if (j < 0) break; dark = max(dark, (z[j] - z[i] - (d * L[2]) / flat) / (2.5 + d * 0.16)); } const sun = 1 - clamp(dark);
  const open = clamp(1 - 0.045 * max(0, wide[i] - z[i]) - 0.085 * max(0, close[i] - z[i]), 0.12, 1); shade[i] = (0.13 * open + 1.08 * lit * sun * (0.35 + 0.65 * open) + 0.13 * wrap * open) * (0.86 + 0.28 * fibre[i]); hair[i] = clamp(soft[i] ** 3 * open * (0.5 + fibre[i])); }
if (shade.some(Number.isNaN)) throw new Error("the shade is broken"); const code = (v) => sqrt(clamp(v / 1.4));
// right at the edge it looks like the wool a little further in, so nothing dark frames it
const in1 = (i) => { const dx = edge[i + 1] - edge[i - 1], dy = edge[i + W] - edge[i - W], l = hypot(dx, dy) || 1, back = edge[i] + 3.2; return at(shade, X(i) - (dx / l) * back, Y(i) - (dy / l) * back); }; const own = Float32Array.from(shade); for (let i = W; i < N - W; i++) if (edge[i] > -3.2 && edge[i] < 12) own[i] = max(in1(i) * (0.8 + 0.2 * clamp(-edge[i] / 3.2)), edge[i] < 0 ? shade[i] : 0); const mass = blur(edge.map((v) => (v < 0 ? 1 : 0)), 6), mean = blur(shade.map((v, i) => (edge[i] < 0 ? v : 0)), 6); for (let i = 0; i < N; i++) if (edge[i] > -4) own[i] = max(own[i], (0.62 * mean[i]) / max(mass[i], 0.02)); shade.set(own); await store("knit", [[shade, code], [hair, codes.plain], [edge, codes.far], [shade, () => 0.5]], 1664, { quality: 86 });
