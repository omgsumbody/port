/*
 * Second pen: the thickness is set by hand at the points that matter and flows smoothly between them,
 * so no lump appears that wasn't drawn. Everything else comes from pen.mjs.
 */
import { spline } from "./pen.mjs";
const { hypot, max, min, ceil } = Math;
const bez = ([a, b, c, d], t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); };
// Smooth, never overshoots between two set values.
function flow(xs, ys) {
  const n = xs.length; if (n === 1) return () => ys[0];
  const h = [], s = []; for (let i = 0; i < n - 1; i++) { h.push(xs[i + 1] - xs[i]); s.push((ys[i + 1] - ys[i]) / h[i]); }
  const m = [s[0]]; for (let i = 1; i < n - 1; i++) { if (s[i - 1] * s[i] <= 0) m.push(0); else { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m.push((a + b) / (a / s[i - 1] + b / s[i])); } } m.push(s[n - 2]); m[0] = 0; m[n - 1] = 0;
  return (x) => { if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; let i = 0; while (x > xs[i + 1]) i++; const t = (x - xs[i]) / h[i], a = 1 - t; return (1 + 2 * t) * a * a * ys[i] + t * a * a * h[i] * m[i] + t * t * (3 - 2 * t) * ys[i + 1] + t * t * (t - 1) * h[i] * m[i + 1]; };
}
export function ink(stroke) {
  const segs = spline(stroke.at), N = 80, pts = [], at = [0];
  segs.forEach((s) => { for (let j = 0; j < N; j++) pts.push(bez(s, j / N)); }); pts.push(segs.at(-1)[3]);
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  for (let i = 1; i <= segs.length; i++) at.push(len[i * N]);
  const set = stroke.at.map((k, i) => [at[i], k[2]]).filter((k) => k[1]); const w = flow(set.map((k) => k[0]), set.map((k) => k[1]));
  const L = len.at(-1), n = ceil(L), P = [], Wd = []; let j = 0;
  for (let i = 0; i <= n; i++) { const s = (i / n) * L; while (j < len.length - 2 && len[j + 1] < s) j++; const t = (s - len[j]) / (len[j + 1] - len[j] || 1); P.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t]); Wd.push(w(s)); }
  return { name: stroke.name, points: P, width: Wd, length: L, segs };
}
/** The edge walked at an even pace and eased a hair, so the curves fitted to it are calm. */
export function calm(ring, g = 3) {
  const n0 = ring.length, len = [0]; for (let i = 1; i <= n0; i++) len.push(len[i - 1] + hypot(ring[i % n0][0] - ring[i - 1][0], ring[i % n0][1] - ring[i - 1][1]));
  const L = len[n0], n = Math.round(L), P = []; let j = 0; for (let i = 0; i < n; i++) { const s = (i / n) * L; while (len[j + 1] < s) j++; const t = (s - len[j]) / (len[j + 1] - len[j] || 1), a = ring[j], b = ring[(j + 1) % n0]; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  const K = ceil(g * 3), k = []; let q = 0; for (let i = -K; i <= K; i++) { k.push(Math.exp((-i * i) / (2 * g * g))); q += k.at(-1); }
  const ease = (A) => A.map((_, i) => { let x = 0, y = 0; for (let m = -K; m <= K; m++) { const p = A[(i + m + n * 4) % n]; x += p[0] * k[m + K]; y += p[1] * k[m + K]; } return [x / q, y / q]; });
  const one = ease(P), two = ease(one); return P.map((_, i) => [2 * one[i][0] - two[i][0], 2 * one[i][1] - two[i][1]]);
}
