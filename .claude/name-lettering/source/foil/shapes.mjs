// The letters as shapes one capital high: x right, y up, baseline at 0.
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../inter/name-outline.ts", import.meta.url), "utf8");
export const NAME = eval("(" + src.slice(src.indexOf("{"), src.lastIndexOf("}") + 1) + ")");
export function glyph(i, curve = 14) {
  const loops = []; const k = 1 / NAME.capHeight;
  for (const [, c, r] of NAME.letters[i].d.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const n = r.split(" ").map(Number); const L = loops[loops.length - 1];
    if (c === "M") loops.push([[n[0], n[1]]]); else if (c === "L") L.push([n[0], n[1]]);
    else if (c === "Q") { const [x0, y0] = L[L.length - 1]; for (let j = 1; j <= curve; j++) { const t = j / curve, u = 1 - t; L.push([u * u * x0 + 2 * u * t * n[0] + t * t * n[2], u * u * y0 + 2 * u * t * n[1] + t * t * n[3]]); } }
  }
  const left = Math.min(...loops.flat().map((p) => p[0]));
  const out = loops.map((L) => { const o = L.map(([x, y]) => [(x - left) * k, -y * k]); const a = o[0], b = o[o.length - 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6) o.pop(); return o; });
  return { loops: out, left: left * k, width: Math.max(...out.flat().map((p) => p[0])), height: 1 };
}
export function pill(w, h, n = 40) { const r = h / 2, o = []; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI; o.push([w - r + Math.cos(a) * r, r + Math.sin(a) * r]); } for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + (i / n) * Math.PI; o.push([r + Math.cos(a) * r, r + Math.sin(a) * r]); } return { loops: [o], left: 0, width: w, height: h }; }
/** Signed distance (positive inside) and the nearest point on the outline. */
export function distance(shape) {
  const S = []; for (const L of shape.loops) L.forEach((p, i) => { const q = L[(i + 1) % L.length]; S.push([p[0], p[1], q[0] - p[0], q[1] - p[1]]); });
  const o = { d: 0, x: 0, y: 0 };
  return (x, y) => { let best = 1e9, inn = false; for (let i = 0; i < S.length; i++) { const s = S[i], ax = s[0], ay = s[1], ux = s[2], uy = s[3]; let t = ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy); t = t < 0 ? 0 : t > 1 ? 1 : t; const cx = ax + ux * t, cy = ay + uy * t; const d = (x - cx) ** 2 + (y - cy) ** 2; if (d < best) { best = d; o.x = cx; o.y = cy; } const by = ay + uy; if ((ay > y) !== (by > y) && x < (ux * (y - ay)) / uy + ax) inn = !inn; } o.d = Math.sqrt(best) * (inn ? 1 : -1); return o; };
}

/** One separate piece of the hand lettering, 300 drawing units to 1, y up, feet at 0. */
export function piece(file, which, unit = 300, floor = 753, left = 97) {
  const { d } = JSON.parse(readFileSync(file, "utf8")); const loops = d.split("Z").filter(Boolean).map((r) => { const n = r.match(/-?\d*\.?\d+/g).map(Number); const L = [[n[0], n[1]]]; for (let i = 2; i < n.length; i += 6) { const a = L.at(-1), b = n.slice(i, i + 6); const m = Math.max(3, Math.ceil(Math.hypot(b[4] - a[0], b[5] - a[1]) / 6)); for (let j = 1; j <= m; j++) { const t = j / m, u = 1 - t; L.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * b[2] + t * t * t * b[4], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * b[3] + t * t * t * b[5]]); } } L.pop(); return L; });
  const area = (L) => L.reduce((s, p, i) => { const q = L[(i + 1) % L.length]; return s + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0); const inside = (p, L) => { let c = false; L.forEach((a, i) => { const b = L[(i + 1) % L.length]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };
  const outer = loops.filter((L) => Math.sign(area(L)) === Math.sign(area(loops.reduce((a, b) => (Math.abs(area(a)) > Math.abs(area(b)) ? a : b))))).sort((a, b) => Math.min(...a.map((p) => p[0])) - Math.min(...b.map((p) => p[0]))); const O = outer[which]; const mine = [O, ...loops.filter((L) => !outer.includes(L) && inside(L[0], O))];
  const x0 = Math.min(...O.map((p) => p[0])), y1 = Math.max(...O.map((p) => p[1])); const out = mine.map((L) => L.map(([x, y]) => [(x - x0) / unit, (y1 - y) / unit]));
  return { loops: out, left: 0, width: Math.max(...out[0].map((p) => p[0])), height: Math.max(...out[0].map((p) => p[1])), at: [x0, y1, unit] };
}
