/*
 * A brush pen. Give it the points a hand passes through and how hard it presses; it gives back
 * one solid outline with clean curves.
 *   1. spline(): the smoothest line through the points (Hobby's method, the one type designers use).
 *   2. ink():    a round tip dragged along it, its size following the pressure.
 *   3. shape():  everything merged into one solid, with the inner corners softened the way wet ink does.
 *   4. curves(): the edge as a few Bezier curves, with points at the extremes.
 */
const { sin, cos, atan2, hypot, PI, sqrt, min, max, abs, floor, ceil, exp } = Math;
const wrap = (a) => { while (a > PI) a -= 2 * PI; while (a <= -PI) a += 2 * PI; return a; };

// ─── 1. The line ───
// knots: [x, y, press?, {dir?: degrees the pen is heading here, y down; corner?: true}]
export function spline(knots) {
  const cuts = [0];
  knots.forEach((k, i) => { if (i && i < knots.length - 1 && (k[3]?.dir !== undefined || k[3]?.out !== undefined || k[3]?.turn)) cuts.push(i); });
  cuts.push(knots.length - 1);
  const segs = [];
  for (let c = 0; c + 1 < cuts.length; c++) segs.push(...open(knots.slice(cuts[c], cuts[c + 1] + 1)));
  return segs;
}
function open(k) {
  const n = k.length - 1, z = k.map((p) => [p[0], p[1]]);
  const d = [], a = [];
  for (let i = 0; i < n; i++) { d.push(hypot(z[i + 1][0] - z[i][0], z[i + 1][1] - z[i][1])); a.push(atan2(z[i + 1][1] - z[i][1], z[i + 1][0] - z[i][0])); }
  const psi = Array(n + 1).fill(0);
  for (let i = 1; i < n; i++) psi[i] = wrap(a[i] - a[i - 1]);
  const A = Array(n + 1).fill(0), B = Array(n + 1).fill(0), C = Array(n + 1).fill(0), R = Array(n + 1).fill(0);
  const rad = (deg) => (deg * PI) / 180;
  const lead = k[0][3]?.out ?? k[0][3]?.dir, tail = k[n][3]?.in ?? k[n][3]?.dir;
  if (lead !== undefined) { B[0] = 1; R[0] = wrap(rad(lead) - a[0]); } else { B[0] = 1; C[0] = 1; R[0] = -psi[1]; }
  for (let i = 1; i < n; i++) { A[i] = 1 / d[i - 1]; B[i] = 2 / d[i - 1] + 2 / d[i]; C[i] = 1 / d[i]; R[i] = -2 * psi[i] / d[i - 1] - (i + 1 <= n ? psi[i + 1] / d[i] : 0); }
  if (tail !== undefined) { B[n] = 1; R[n] = wrap(rad(tail) - a[n - 1]); } else { A[n] = 1; B[n] = 1; R[n] = 0; }
  for (let i = 1; i <= n; i++) { const m = A[i] / B[i - 1]; B[i] -= m * C[i - 1]; R[i] -= m * R[i - 1]; }
  const th = Array(n + 1).fill(0); th[n] = R[n] / B[n]; for (let i = n - 1; i >= 0; i--) th[i] = (R[i] - C[i] * th[i + 1]) / B[i];
  const f = (t, p) => (2 + sqrt(2) * (sin(t) - sin(p) / 16) * (sin(p) - sin(t) / 16) * (cos(t) - cos(p))) / (1 + 0.5 * (sqrt(5) - 1) * cos(t) + 0.5 * (3 - sqrt(5)) * cos(p));
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = th[i], p = i + 1 === n && tail !== undefined ? -th[n] : -psi[i + 1] - th[i + 1];
    const r = max(0.2, min(1.5, f(t, p))) * d[i] / 3, s = max(0.2, min(1.5, f(p, t))) * d[i] / 3;
    out.push([z[i], [z[i][0] + r * cos(a[i] + t), z[i][1] + r * sin(a[i] + t)], [z[i + 1][0] - s * cos(a[i] - p), z[i + 1][1] - s * sin(a[i] - p)], z[i + 1]]);
  }
  return out;
}
const bez = ([a, b, c, d], t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); };

// ─── 2. The ink ───
// Pressure: heavier where the pen travels down, lighter going up and across, eased along the way so it
// never jumps; a knot's own number scales it. Ends are round, with a touch more ink where the pen lifts.
export function ink(stroke, nib) {
  const segs = spline(stroke.at), press = stroke.at.map((k) => k[2] ?? 1);
  const pts = [], own = []; const N = 60;
  segs.forEach((s, i) => { for (let j = 0; j < N; j++) { const t = j / N; pts.push(bez(s, t)); const e = t * t * (3 - 2 * t); own.push(press[i] * (1 - e) + press[i + 1] * e); } });
  pts.push(segs.at(-1)[3]); own.push(press.at(-1));
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = len.at(-1), n = ceil(L / 1.5), P = [], O = []; let j = 0;
  for (let i = 0; i <= n; i++) { const s = (i / n) * L; while (j < len.length - 2 && len[j + 1] < s) j++; const t = (s - len[j]) / (len[j + 1] - len[j] || 1); P.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t]); O.push(own[j] + (own[j + 1] - own[j]) * t); }
  const raw = P.map((_, i) => { const a = P[max(0, i - 2)], b = P[min(n, i + 2)]; const dy = (b[1] - a[1]) / (hypot(b[0] - a[0], b[1] - a[1]) || 1); return nib.light + (nib.heavy - nib.light) * max(0, dy) ** nib.bite; });
  const step = L / n, g = nib.ease / step, K = ceil(g * 3), w = [];
  for (let i = 0; i <= n; i++) { let s = 0, q = 0; for (let m = -K; m <= K; m++) { const e = exp((-m * m) / (2 * g * g)); s += raw[max(0, min(n, i + m))] * e; q += e; } w.push(max(nib.least, (s / q) * O[i])); }
  const pool = stroke.pool ?? [nib.pool, nib.pool];
  for (let i = 0; i <= n; i++) { const a = i * step, b = L - a; w[i] *= 1 + pool[0] * exp(-((a / 26) ** 2)) + pool[1] * exp(-((b / 26) ** 2)); }
  return { name: stroke.name, points: P, width: w, length: L, segs };
}

// ─── 3. One solid ───
function edt(f, W, H) {
  const pass = (n, get, set) => { const v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n); for (let i = 0; i < n; i++) g[i] = get(i); let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity; for (let q = 1; q < n; q++) { let s; do { s = (g[q] + q * q - g[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = Infinity; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; set(q, (q - v[k]) ** 2 + g[v[k]]); } };
  for (let x = 0; x < W; x++) pass(H, (i) => f[i * W + x], (i, v) => { f[i * W + x] = v; });
  for (let y = 0; y < H; y++) pass(W, (i) => f[y * W + i], (i, v) => { f[y * W + i] = v; });
  return f;
}
/** Signed distance to the edge of a field (negative inside), exact to a fraction of a cell. */
export function redistance(s, W, H) {
  const far = 1e10, inn = new Float64Array(W * H).fill(far), out = new Float64Array(W * H).fill(far);
  for (let i = 0; i < W * H; i++) { const v = s[i]; if (v <= 0) inn[i] = 0; else out[i] = 0; }
  edt(inn, W, H); edt(out, W, H);
  const r = new Float32Array(W * H); for (let i = 0; i < W * H; i++) r[i] = s[i] <= 0 ? -(sqrt(out[i]) - 0.5) : sqrt(inn[i]) - 0.5;
  // Right at the edge the original field knows better than whole cells do.
  for (let i = 0; i < W * H; i++) if (abs(s[i]) < 1.2) r[i] = s[i];
  return r;
}
function blur(s, W, H, g) { const K = ceil(g * 3), k = []; let q = 0; for (let i = -K; i <= K; i++) { k.push(exp((-i * i) / (2 * g * g))); q += k.at(-1); } const t = new Float32Array(W * H), o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 0; for (let i = -K; i <= K; i++) a += s[y * W + max(0, min(W - 1, x + i))] * k[i + K]; t[y * W + x] = a / q; } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 0; for (let i = -K; i <= K; i++) a += t[max(0, min(H - 1, y + i)) * W + x] * k[i + K]; o[y * W + x] = a / q; } return o; }
function closeCorners(s, W, H, r) {
  const edge = rings({ s: s.map((v) => v - r), W, H, x0: 0, y0: 0, cell: 1 }), B = max(4, r), nx = ceil(W / B) + 1, grid = new Map();
  for (const ring of edge) for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; const k = floor(p[1] / B) * nx + floor(p[0] / B); let g = grid.get(k); if (!g) grid.set(k, (g = [])); g.push(p[0], p[1], q[0], q[1]); }
  const o = s.slice();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = s[y * W + x]; if (v <= -0.5 || v >= r) continue; let best = 1e9; const gx = floor(x / B), gy = floor(y / B); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const g = grid.get((gy + j) * nx + gx + i); if (g) for (let k = 0; k < g.length; k += 4) { const ux = g[k + 2] - g[k], uy = g[k + 3] - g[k + 1], t = max(0, min(1, ((x - g[k]) * ux + (y - g[k + 1]) * uy) / (ux * ux + uy * uy || 1))); const d = hypot(x - g[k] - ux * t, y - g[k + 1] - uy * t); if (d < best) best = d; } } o[y * W + x] = min(v, r - min(best, 2 * r)); }
  return o;
}
/** cell: units per cell; soften: radius that fills inner corners. */
export function shape(inks, box, { cell = 1, soften = 12, grow = 0 } = {}) {
  const [x0, y0, x1, y1] = box, W = ceil((x1 - x0) / cell) + 1, H = ceil((y1 - y0) / cell) + 1; let s = new Float32Array(W * H).fill(1e4); const reach = soften + 8;
  for (const { points, width } of inks) for (let i = 0; i < points.length; i++) { const cx = (points[i][0] - x0) / cell, cy = (points[i][1] - y0) / cell, r = (width[i] / 2) / cell, R = r + reach / cell; for (let y = max(0, floor(cy - R)); y <= min(H - 1, cy + R); y++) for (let x = max(0, floor(cx - R)); x <= min(W - 1, cx + R); x++) { const d = hypot(x - cx, y - cy) - r; const q = y * W + x; if (d < s[q]) s[q] = d; } }
  if (soften) s = closeCorners(s, W, H, soften / cell);
  if (grow) s = s.map((v) => v - grow / cell);
  s = blur(s, W, H, 1.3 / cell);
  return { s, W, H, x0, y0, cell };
}

// ─── 4. Its edge, as curves ───
export function rings({ s, W, H, x0, y0, cell }) {
  const id = (x, y, v) => (y * W + x) * 2 + v, link = new Map(), pos = new Map();
  const cut = (xa, ya, xb, yb, key) => { if (!pos.has(key)) { const a = s[ya * W + xa], b = s[yb * W + xb], t = a / (a - b); pos.set(key, [x0 + (xa + (xb - xa) * t) * cell, y0 + (ya + (yb - ya) * t) * cell]); } return key; };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const a = s[y * W + x] <= 0, b = s[y * W + x + 1] <= 0, c = s[(y + 1) * W + x + 1] <= 0, d = s[(y + 1) * W + x] <= 0; if (a === b && b === c && c === d) continue;
    const T = () => cut(x, y, x + 1, y, id(x, y, 0)), B = () => cut(x, y + 1, x + 1, y + 1, id(x, y + 1, 0)), Lf = () => cut(x, y, x, y + 1, id(x, y, 1)), Rt = () => cut(x + 1, y, x + 1, y + 1, id(x + 1, y, 1));
    const add = (p, q) => link.set(p, q); const k = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
    if (k === 8) add(Lf(), T()); else if (k === 4) add(T(), Rt()); else if (k === 2) add(Rt(), B()); else if (k === 1) add(B(), Lf()); else if (k === 12) add(Lf(), Rt()); else if (k === 6) add(T(), B()); else if (k === 3) add(Rt(), Lf()); else if (k === 9) add(B(), T()); else if (k === 14) add(Lf(), B()); else if (k === 13) add(B(), Rt()); else if (k === 11) add(Rt(), T()); else if (k === 7) add(T(), Lf()); else if (k === 10) { add(Lf(), T()); add(Rt(), B()); } else if (k === 5) { add(T(), Rt()); add(B(), Lf()); }
  }
  const out = []; while (link.size) { const first = link.keys().next().value; let k = first; const r = []; do { r.push(pos.get(k)); const n = link.get(k); link.delete(k); k = n; } while (k !== undefined && k !== first && link.has(k)); if (r.length > 12) out.push(r); }
  return out;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], dot = (a, b) => a[0] * b[0] + a[1] * b[1], unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l]; };
function fit(p, t1, t2, tol, out) {
  const n = p.length; if (n === 2) { const d = hypot(...sub(p[1], p[0])) / 3; out.push([p[0], [p[0][0] + t1[0] * d, p[0][1] + t1[1] * d], [p[1][0] + t2[0] * d, p[1][1] + t2[1] * d], p[1]]); return; }
  let u = [0]; for (let i = 1; i < n; i++) u.push(u[i - 1] + hypot(...sub(p[i], p[i - 1]))); u = u.map((v) => v / u.at(-1));
  let best, err, at;
  for (let it = 0; it < 12; it++) {
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0; const a = p[0], d = p[n - 1];
    for (let i = 0; i < n; i++) { const t = u[i], b0 = (1 - t) ** 3, b1 = 3 * t * (1 - t) ** 2, b2 = 3 * t * t * (1 - t), b3 = t ** 3; const A1 = [t1[0] * b1, t1[1] * b1], A2 = [t2[0] * b2, t2[1] * b2]; c00 += dot(A1, A1); c01 += dot(A1, A2); c11 += dot(A2, A2); const q = [p[i][0] - a[0] * (b0 + b1) - d[0] * (b2 + b3), p[i][1] - a[1] * (b0 + b1) - d[1] * (b2 + b3)]; x0 += dot(A1, q); x1 += dot(A2, q); }
    const det = c00 * c11 - c01 * c01, L = hypot(...sub(d, a)); let l = det ? (x0 * c11 - x1 * c01) / det : 0, r = det ? (c00 * x1 - c01 * x0) / det : 0; if (l < 1e-3 * L || r < 1e-3 * L) l = r = L / 3;
    best = [a, [a[0] + t1[0] * l, a[1] + t1[1] * l], [d[0] + t2[0] * r, d[1] + t2[1] * r], d]; err = 0; at = n >> 1;
    for (let i = 1; i < n - 1; i++) { const q = bez(best, u[i]), e = hypot(...sub(q, p[i])); if (e > err) { err = e; at = i; } }
    if (err < tol) { out.push(best); return; }
    if (err > tol * 14) break;
    const [P0, P1, P2, P3] = best; u = u.map((t, i) => { const q = sub(bez(best, t), p[i]); const v = 1 - t; const d1 = [0, 1].map((k) => 3 * (v * v * (P1[k] - P0[k]) + 2 * v * t * (P2[k] - P1[k]) + t * t * (P3[k] - P2[k]))), d2 = [0, 1].map((k) => 6 * (v * (P2[k] - 2 * P1[k] + P0[k]) + t * (P3[k] - 2 * P2[k] + P1[k]))); const den = dot(d1, d1) + dot(q, d2); return den ? min(1, max(0, t - dot(q, d1) / den)) : t; });
  }
  at = max(2, min(n - 3, at)); if (n < 6) { out.push(best); return; }
  const m = unit(sub(p[max(0, at - 3)], p[min(n - 1, at + 3)])); fit(p.slice(0, at + 1), t1, m, tol, out); fit(p.slice(at), [-m[0], -m[1]], t2, tol, out);
}
/** Few points, set where each curve is furthest left, right, up or down. */
export function curves(ring, tol = 0.35) {
  const n = ring.length, S = 5, tan = ring.map((_, i) => unit(sub(ring[(i + S) % n], ring[(i - S + n) % n]))); const cuts = [];
  for (let i = 0; i < n; i++) { const a = tan[i], b = tan[(i + 1) % n]; for (const k of [0, 1]) if (a[k] === 0 || a[k] * b[k] < 0) { if (!cuts.length || i - cuts.at(-1)[0] > 14) cuts.push([i, k]); break; } }
  if (cuts.length > 1 && cuts[0][0] + n - cuts.at(-1)[0] <= 14) cuts.pop();
  const out = [];
  for (let c = 0; c < cuts.length; c++) { const [i, ki] = cuts[c], [j0, kj] = cuts[(c + 1) % cuts.length], j = j0 <= i ? j0 + n : j0; const p = []; for (let q = i; q <= j; q++) p.push(ring[q % n]); const ti = tan[i % n], tj = tan[j % n]; const t1 = ki === 0 ? [0, Math.sign(ti[1])] : [Math.sign(ti[0]), 0], t2 = kj === 0 ? [0, -Math.sign(tj[1])] : [-Math.sign(tj[0]), 0]; fit(p, t1, t2, tol, out); }
  return out;
}
const f1 = (v) => String(+v.toFixed(1));
export const path = (segs, close = true) => `M${f1(segs[0][0][0])} ${f1(segs[0][0][1])}` + segs.map((s) => `C${f1(s[1][0])} ${f1(s[1][1])} ${f1(s[2][0])} ${f1(s[2][1])} ${f1(s[3][0])} ${f1(s[3][1])}`).join("") + (close ? "Z" : "");
