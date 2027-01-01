/*
 * Turns "Harsha Peddinti" set in bold Inter into one outline per letter, for the home page:
 * the page draws these, and the cube bounces off the same shapes.
 *
 *   node .claude/name-lettering/source/inter/name-outline.mjs      (run the dev server once first: it downloads Inter into .next)
 */
import fs from "node:fs";
import path from "node:path";
import fontkit from "next/dist/compiled/@next/font/dist/fontkit/index.js";

const openFont = fontkit.default ?? fontkit;

const TEXT = "Harsha Peddinti";
const WEIGHT = 700;
const OUT = ".claude/name-lettering/source/inter/name-outline.ts";

let file;
for (const dir of [".next/dev/static/media", ".next/static/media"].filter((d) => fs.existsSync(d))) {
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(".woff2"))) {
    const f = openFont(fs.readFileSync(path.join(dir, name)));
    if (f.familyName?.startsWith("Inter") && f.fvar && [...TEXT].every((c) => f.hasGlyphForCodePoint(c.codePointAt(0)))) file = path.join(dir, name);
  }
}
if (!file) throw new Error("Inter (latin) not found in .next; run the dev server once");

// Two copies: one hands over the regular outlines, the other knows how they move toward bold.
// (Asking the font reader for a bold instance directly fails on woff2 files.)
const regular = openFont(fs.readFileSync(file));
const varied = openFont(fs.readFileSync(file));
varied.variationCoords = varied.fvar.axis.map((a) => (a.axisTag.trim() === "wght" ? WEIGHT : a.axisTag.trim() === "opsz" ? a.maxValue : a.defaultValue));
const vary = varied._variationProcessor;

const point = (x, y, onCurve = true, endContour = false) => ({ x, y, onCurve, endContour, copy() { return point(this.x, this.y, this.onCurve, this.endContour); } });
// The font's four extra "phantom" points carry the advance width.
const move = (id, pts, advance) => {
  const all = [...pts, point(0, 0, true, true), point(advance, 0, true, true), point(0, 0, true, true), point(0, 0, true, true)];
  vary.transformPoints(id, all);
  return { pts: all.slice(0, pts.length), advance: all[pts.length + 1].x - all[pts.length].x };
};
function bold(id) {
  const glyph = regular.getGlyph(id);
  const raw = glyph._decode();
  if (raw.numberOfContours < 0) {
    const m = move(id, raw.components.map((c) => point(c.dx, c.dy, true, true)), glyph.advanceWidth);
    return { advance: m.advance, pts: raw.components.flatMap((c, i) => bold(c.glyphID).pts.map((p) => point(p.x + m.pts[i].x, p.y + m.pts[i].y, p.onCurve, p.endContour))) };
  }
  return move(id, (raw.points ?? []).map((p) => point(p.x, p.y, p.onCurve, p.endContour)), glyph.advanceWidth);
}

const n = (v) => Math.round(v * 10) / 10;
const xs = [];

// A contour as pieces: straight [p0, p1] or curved [p0, control, p1].
function pieces(contour) {
  // TrueType curves: two curve points in a row imply an on-curve point halfway between them.
  const full = [];
  contour.forEach((p, i) => {
    const q = contour[(i + 1) % contour.length];
    full.push(p);
    if (!p.on && !q.on) full.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, on: true });
  });
  const s = full.findIndex((p) => p.on);
  const o = [...full.slice(s), ...full.slice(0, s), full[s]];
  const out = [];
  for (let i = 1; i < o.length; i++) out.push(o[i].on ? [o[i - 1], o[i]] : [o[i - 1], o[i], o[++i]]);
  return out.filter((c) => c.length === 3 || Math.hypot(c[1].x - c[0].x, c[1].y - c[0].y) > 1e-6);
}
const mix = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, on: true });
const at = (c, t) => (c.length === 2 ? mix(c[0], c[1], t) : mix(mix(c[0], c[1], t), mix(c[1], c[2], t), t));
const before = (c, t) => (c.length === 2 ? [c[0], at(c, t)] : [c[0], mix(c[0], c[1], t), at(c, t)]);
const after = (c, t) => (c.length === 2 ? [at(c, t), c[1]] : [at(c, t), mix(c[1], c[2], t), c[2]]);

// Where two pieces cross, as how far along each it happens.
function crossing(c, d) {
  const steps = (k) => (k.length === 2 ? 1 : 200);
  for (let i = 0; i < steps(c); i++) {
    const [p, q] = [at(c, i / steps(c)), at(c, (i + 1) / steps(c))];
    for (let j = 0; j < steps(d); j++) {
      const [r, s] = [at(d, j / steps(d)), at(d, (j + 1) / steps(d))];
      const det = (q.x - p.x) * (s.y - r.y) - (q.y - p.y) * (s.x - r.x);
      if (Math.abs(det) < 1e-9) continue;
      const t = ((r.x - p.x) * (s.y - r.y) - (r.y - p.y) * (s.x - r.x)) / det;
      const v = ((r.x - p.x) * (q.y - p.y) - (r.y - p.y) * (q.x - p.x)) / det;
      if (t >= 0 && t <= 1 && v >= 0 && v <= 1) return [(i + t) / steps(c), (j + v) / steps(d)];
    }
  }
  return null;
}

// Where an arch meets its stem, bold Inter's outline runs a little way into the stem and back
// across itself. Browsers leave a nick there, so cut those small loops off at the crossing.
function untangle(c) {
  for (let i = 0; i < c.length; i++) {
    for (let j = i + 2; j < c.length && j - i <= 4; j++) {
      if (i === 0 && j === c.length - 1) continue;
      const hit = crossing(c[i], c[j]);
      if (!hit) continue;
      return untangle([...c.slice(0, i), before(c[i], hit[0]), after(c[j], hit[1]), ...c.slice(j + 1)]);
    }
  }
  return c;
}

function toPath(pts, ox) {
  const contours = [[]];
  for (const p of pts) {
    contours[contours.length - 1].push({ x: p.x + ox, y: -p.y, on: p.onCurve }); // y down, baseline at 0
    if (p.endContour) contours.push([]);
  }
  return contours.filter((c) => c.length > 2).map((contour) => {
    const c = untangle(pieces(contour));
    xs.push(...c.map(([p]) => n(p.x)));
    return `M${n(c[0][0].x)} ${n(c[0][0].y)}` + c.map((k) => (k.length === 2 ? "L" : "Q") + k.slice(1).map((p) => `${n(p.x)} ${n(p.y)}`).join(" ")).join("") + "Z";
  }).join("");
}

const run = regular.layout(TEXT);
let x = 0;
const letters = [];
run.glyphs.forEach((g, i) => {
  const b = bold(g.id);
  if (TEXT[i] !== " ") letters.push({ char: TEXT[i], d: toPath(b.pts, x) });
  x += b.advance + (run.positions[i].xAdvance - g.advanceWidth); // plus the pair's kerning
});
const H = bold(regular.glyphForCodePoint(72).id).pts;
const capHeight = Math.max(...H.map((p) => p.y));
fs.writeFileSync(OUT, `// Generated by .claude/name-lettering/source/inter/name-outline.mjs: "${TEXT}" in Inter ${WEIGHT}. Font units, y down, baseline at 0.
export const NAME = {
  text: ${JSON.stringify(TEXT)},
  left: ${Math.min(...xs)},
  right: ${Math.max(...xs)},
  capHeight: ${n(capHeight)},
  letters: ${JSON.stringify(letters, null, 2).replace(/\n/g, "\n  ")},
};
`);
console.log("upm", regular.unitsPerEm, "axes", varied.variationCoords, "cap", capHeight, "width", n(Math.max(...xs) - Math.min(...xs)), "letters", letters.length);
