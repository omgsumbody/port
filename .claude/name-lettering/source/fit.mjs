/*
 * Turns a calm edge into as few curves as possible. Tries every sensible place for a point and keeps the
 * set with the fewest curves that stays within `tol` of the edge. Points like to sit where the edge is
 * furthest left, right, up or down, which is where a type designer would put them.
 */
const { hypot, min, max, abs, sign } = Math;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1], unit = (a) => { const l = hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const at = (b, t) => { const u = 1 - t, a = u * u * u, c = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t; return [a * b[0][0] + c * b[1][0] + d * b[2][0] + e * b[3][0], a * b[0][1] + c * b[1][1] + d * b[2][1] + e * b[3][1]]; };
function one(p, t1, t2, tol) {
  const n = p.length, a = p[0], d = p[n - 1], u = [0]; for (let i = 1; i < n; i++) u.push(u[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const L = u[n - 1]; for (let i = 0; i < n; i++) u[i] /= L; const chord = hypot(d[0] - a[0], d[1] - a[1]);
  let best = null, low = Infinity;
  for (let it = 0; it < 7; it++) {
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
    for (let i = 0; i < n; i++) { const t = u[i], v = 1 - t, b0 = v * v * v, b1 = 3 * t * v * v, b2 = 3 * t * t * v, b3 = t * t * t, k = dot(t1, t2); c00 += b1 * b1; c01 += b1 * b2 * k; c11 += b2 * b2; const qx = p[i][0] - a[0] * (b0 + b1) - d[0] * (b2 + b3), qy = p[i][1] - a[1] * (b0 + b1) - d[1] * (b2 + b3); x0 += b1 * (t1[0] * qx + t1[1] * qy); x1 += b2 * (t2[0] * qx + t2[1] * qy); }
    const det = c00 * c11 - c01 * c01; let l = (x0 * c11 - x1 * c01) / det, r = (c00 * x1 - c01 * x0) / det; if (!(l > 0.08 * chord) || !(r > 0.08 * chord) || l > 1.4 * L || r > 1.4 * L) { if (it) break; l = r = L / 3; }
    const b = [a, [a[0] + t1[0] * l, a[1] + t1[1] * l], [d[0] + t2[0] * r, d[1] + t2[1] * r], d]; let err = 0; for (let i = 1; i < n - 1; i++) { const q = at(b, u[i]); err = max(err, hypot(q[0] - p[i][0], q[1] - p[i][1])); }
    if (err < low) { low = err; best = b; } if (err < tol * 0.5 || err > tol * 20) break;
    for (let i = 1; i < n - 1; i++) { const t = u[i], v = 1 - t, q = at(b, t), e = [q[0] - p[i][0], q[1] - p[i][1]]; const D = [0, 1].map((k) => 3 * (v * v * (b[1][k] - b[0][k]) + 2 * v * t * (b[2][k] - b[1][k]) + t * t * (b[3][k] - b[2][k]))), E = [0, 1].map((k) => 6 * (v * (b[2][k] - 2 * b[1][k] + b[0][k]) + t * (b[3][k] - 2 * b[2][k] + b[1][k]))); const den = dot(D, D) + dot(e, E); if (den > 0) u[i] = min(1, max(0, t - dot(e, D) / den)); }
  }
  return [best, low];
}
export function clean(ring, tol = 0.5, step = 9, reach = 46) {
  const n = ring.length, S = 6; const tan = ring.map((_, i) => { let x = 0, y = 0; for (let m = 1; m <= S; m++) { const a = ring[(i + m) % n], b = ring[(i - m + n) % n]; x += a[0] - b[0]; y += a[1] - b[1]; } return unit([x, y]); });
  const cand = new Map(); for (let i = 0; i < n; i++) for (const k of [0, 1]) { const p = tan[(i - 1 + n) % n][k], q = tan[i][k]; if (p * q <= 0 && p !== q) { const o = 1 - k; const T = [0, 0]; T[o] = sign(tan[i][o]); cand.set(i, T); } }
  const ex = [...cand.keys()].sort((a, b) => a - b); const kept = []; for (const i of ex) if (!kept.length || i - kept.at(-1) > 5) kept.push(i); if (!kept.length) kept.push(0);
  const start = kept[0], all = []; for (let j = 0; j < kept.length; j++) { const a = kept[j], b = j + 1 < kept.length ? kept[j + 1] : kept[0] + n; all.push([a, cand.get(a) ?? tan[a], 0.62]); const m = Math.floor((b - a) / step); for (let q = 1; q < m; q++) { const i = Math.round(a + ((b - a) * q) / m); all.push([i, tan[i % n], 1]); } } all.push([start + n, all[0][1], 0]);
  const N = all.length, cost = Array(N).fill(Infinity), from = Array(N).fill(-1), seg = Array(N); cost[0] = 0;
  for (let j = 1; j < N; j++) for (let i = j - 1; i >= max(0, j - reach); i--) { if (cost[i] + 0.62 >= cost[j]) continue; const p = []; for (let q = all[i][0]; q <= all[j][0]; q += 1) p.push(ring[q % n]); if (p.length < 4) continue; const [b, e] = one(p, all[i][1], [-all[j][1][0], -all[j][1][1]], tol); if (e > tol) continue; const c = cost[i] + all[j][2] + 1.3 * (e / tol) ** 2; if (c < cost[j]) { cost[j] = c; from[j] = i; seg[j] = b; } }
  const out = []; for (let j = N - 1; j > 0; j = from[j]) { if (from[j] < 0) throw new Error("no fit"); out.unshift(seg[j]); } return out;
}
