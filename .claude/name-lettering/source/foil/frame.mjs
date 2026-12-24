// The finished lettering's own coordinates (harsha-p.svg, 2000 wide, y down) and the frame the foil map covers. With SHAPE=pills, the menu's four pills instead.
import { readFileSync } from "node:fs";
export const SVG = readFileSync("C:/Users/harsh/port/.claude/name-lettering/harsha-p.svg", "utf8");
export const D = SVG.match(/ d="([^"]+)"/)[1];
export const SWELL = 6, RIM = 3.25, FULL = SWELL + RIM; // how far the foil's skin and its seam stand out past the lettering
const pills = process.env.SHAPE === "pills" ? await import("../shared/shape.mjs") : null;
export const [W, H] = pills ? [pills.MAP.width, pills.MAP.height] : [2048, 608]; export const FRAME = pills ? { x: pills.MAP.x, y: pills.MAP.y, w: W, h: H } : { x: -12.5, y: -14, w: 2025, h: (2025 * H) / W };
/** Closed loops flattened to short lines. */
export function loops(step = 3) {
  if (pills) return pills.loops;
  return D.split("Z").filter(Boolean).map((r) => { const n = r.match(/-?\d*\.?\d+/g).map(Number); const L = [[n[0], n[1]]]; for (let i = 2; i < n.length; i += 6) { const a = L.at(-1), b = n.slice(i, i + 6); const m = Math.max(2, Math.ceil(Math.hypot(b[4] - a[0], b[5] - a[1]) / step)); for (let j = 1; j <= m; j++) { const t = j / m, u = 1 - t; L.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * b[2] + t * t * t * b[4], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * b[3] + t * t * t * b[5]]); } } const a = L[0], z = L.at(-1); if (Math.hypot(a[0] - z[0], a[1] - z[1]) < 1e-3) L.pop(); return L; });
}
/** Signed distance to the lettering (positive inside) and the nearest point on it, fast enough for millions of points. */
export function distance(reach = 70, cell = 8) {
  const S = []; loops().forEach((L, li) => { let run = 0; const from = S.length; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; const len = Math.hypot(q[0] - p[0], q[1] - p[1]); S.push([p[0], p[1], q[0] - p[0], q[1] - p[1], run, len, 0]); run += len; }); for (let i = from; i < S.length; i++) S[i][6] = run; });
  const gx = FRAME.x - 20, gy = FRAME.y - 20, nx = Math.ceil((FRAME.w + 40) / cell), ny = Math.ceil((FRAME.h + 40) / cell); const near = Array.from({ length: nx * ny }, () => []); const half = cell * 0.7072;
  const toSeg = (s, x, y) => { let t = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[2] * s[2] + s[3] * s[3]); t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(x - s[0] - s[2] * t, y - s[1] - s[3] * t); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const cx = gx + (i + 0.5) * cell, cy = gy + (j + 0.5) * cell; const d = S.map((s) => toSeg(s, cx, cy)); const m = Math.min(...d); if (m > reach) continue; const lim = m + half * 2 + 1e-3; const l = near[j * nx + i]; d.forEach((v, k) => v <= lim && l.push(S[k])); }
  // inside or out, by rows
  const o = { d: 0, x: 0, y: 0, nx: 0, ny: 0 };
  const inside = (x, y) => { let c = false; for (const s of S) { const by = s[1] + s[3]; if (s[1] > y !== by > y && x < (s[2] * (y - s[1])) / s[3] + s[0]) c = !c; } return c; };
  const at = (x, y, isIn) => { const l = near[Math.floor((y - gy) / cell) * nx + Math.floor((x - gx) / cell)]; if (!l || !l.length) { o.d = isIn ? 1e3 : -1e3; return o; } let best = 1e9, bs = null, bt = 0; for (let k = 0; k < l.length; k++) { const s = l[k]; let t = ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[2] * s[2] + s[3] * s[3]); t = t < 0 ? 0 : t > 1 ? 1 : t; const cx = s[0] + s[2] * t, cy = s[1] + s[3] * t, d = (x - cx) ** 2 + (y - cy) ** 2; if (d < best) { best = d; o.x = cx; o.y = cy; bs = s; bt = t; } } const d = Math.sqrt(best); o.d = isIn ? d : -d; o.s = bs[4] + bs[5] * bt; o.round = bs[6]; if (d > 0.02) { const g = isIn ? -1 : 1; o.nx = ((x - o.x) / d) * g; o.ny = ((y - o.y) / d) * g; } else { const len = Math.hypot(bs[2], bs[3]); o.nx = bs[3] / len; o.ny = -bs[2] / len; o.unsure = true; } return o; };
  return { at, inside, S };
}
