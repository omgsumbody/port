/*
 * The lettering as a black puffer: node make.mjs [--install], about 8 seconds, writes puffer.webp where it is run.
 * Seams are sewn across every stroke, well clear of where strokes meet. The down plumps it up between them, and the
 * nylon is gathered into pleats at every seam and, most of all, in the inner corners.
 */
import { N, W, H, X, Y, at, blow, clamp, codes, distance, edge as whole, facing, PARTS, PILLS, lines, nearest, noise, rand, rings, smooth, store } from "../shared/shape.mjs";
const APART = PILLS ? 62 : 122; // seam to seam
const PINCH = 4.5; // how far a seam draws the outline in
const HELD = 0.26; // how high it still stands there, squared
const { hypot, exp, abs, floor, min, max, round, PI } = Math;

// how far it is to either edge, straight across a stroke
const across = (line, s) => { const i = clamp(round(s / line.step), 0, line.p.length - 1), [x, y] = line.p[i], [dx, dy] = line.way[i]; const go = (sign) => { let d = 0; while (d < 66 && at(whole, x - dy * d * sign, y + dx * d * sign) < 0) d += 0.5; return d; }; return { x, y, dx, dy, a: go(1), b: go(-1) }; };
const fits = ({ a, b }) => a > 22 && b > 22 && a < 54 && b < 54 && abs(a - b) < 17;
const seams = []; if (PILLS) for (const line of lines) { const many = Math.round((line.long + 40) / APART); for (let i = 0; i < many; i++) { const s = line.long / 2 + (i - (many - 1) / 2) * APART; seams.push({ ...across(line, s), s }); } } // evenly from the middle
else for (const line of lines) { let next = APART * 0.5; while (next < line.long - 36) { let found = null; for (const shift of [0, 9, -9, 18, -18, 27, -27, 36]) { const s = next + shift; if (s < 38 || s > line.long - 38) continue; const c = across(line, s), near = [across(line, s - 17), across(line, s + 17)]; if (!fits(c) || near.some((o) => !fits(o) || abs(o.a - c.a) + abs(o.b - c.b) > 13)) continue; if (seams.some((o) => hypot(o.x - c.x, o.y - c.y) < 74)) continue; found = { ...c, s }; break; } if (found) { seams.push(found); next = found.s + APART; } else next += 30; } }
const sewn = seams.map(({ x, y, dx, dy, a, b }) => [[x + dy * (b + 6), y - dx * (b + 6)], [x - dy * (a + 6), y + dx * (a + 6)]]);
const by = nearest(), off = distance(sewn, null, 60, { near: by, open: true }); for (let i = 0; i < N; i++) if (by.id[i] >= 0 && (by.at[i] <= 0 || by.at[i] >= 1) && off[i] > 1) off[i] = 60;

// its outline, drawn in at the seams
const drawn = whole.map((v, i) => v + PINCH * exp(-((off[i] / 10) ** 2))); const outline = rings(drawn); const next = nearest(); const edge = distance(outline, (i) => drawn[i] < 0, 64, { near: next });
// where it turns inward, and how many pleats there are up to each of its points
const round1 = outline.map((r, id) => { const n = r.length, p = (i) => r[((i % n) + n) % n]; const way = r.map((_, i) => Math.atan2(p(i + 6)[1] - p(i - 6)[1], p(i + 6)[0] - p(i - 6)[0])); let side = 0; for (let i = 0; i < n; i += 9) side += at(drawn, p(i)[0] - Math.sin(way[i]) * 3, p(i)[1] + Math.cos(way[i]) * 3) < 0 ? 1 : -1; side = Math.sign(side); const inward = r.map((_, i) => { let t = way[(i + 8) % n] - way[(i - 8 + n) % n]; t -= 2 * PI * round(t / (2 * PI)); return clamp((-t * side) / 1.2); }); const soft = r.map((_, i) => { let s = 0; for (let k = -12; k <= 12; k++) s += inward[(i + k + n) % n]; return clamp((s / 25) * 1.6); }); const many = [0]; for (let i = 0; i < n; i++) many.push(many[i] + (hypot(p(i + 1)[0] - r[i][0], p(i + 1)[1] - r[i][1]) / 10.5) * (1 + 5 * inward[i])); return { soft, many, id }; });

const free = blow(edge); const held = new Float64Array(N).fill(NaN); for (const i of free.inside) if (off[i] < 0.8) held[i] = free.g[i] * HELD; const full = blow(edge, 2.15, held, free.g);
const tent = (v) => 1 - abs(2 * (v - floor(v)) - 1); const rough = new Float32Array(N), shade = new Float32Array(N).fill(1);
for (const i of full.inside) { const x = X(i), y = Y(i), deep = -edge[i], calm = PILLS ? 1 - 0.9 * smooth(32, 17, abs(y - PILLS.high / 2)) : 1; // behind a label its pleats lie flatter and its seams are dark: a bright one could be a letter
  let h = 1.3 * noise(x / 37, y / 33, 1) + 0.55 * noise(x / 11, y / 12, 2);
  if (next.id[i] >= 0 && deep < 60) { const r = round1[next.id[i]], k = min(floor(next.at[i]), r.soft.length - 1), c = r.soft[k], phase = r.many[k] + (r.many[k + 1] - r.many[k]) * (next.at[i] - k), cell = floor(phase); const p = rand(cell, r.id, 11), q = rand(cell, r.id, 12); const long = 5 + 9 * q + c * (14 + 34 * q); h += (0.4 + 1.3 * p * p + c * (1.2 + 2.4 * p)) * (tent(phase) - 0.5) * exp(-((deep / long) ** 1.4)) * smooth(0, 3, deep); }
  if (off[i] < 56) { const s = by.id[i], o = seams[s], u = (by.at[i] - 0.5) * (o.a + o.b + 12), side = (x - o.x) * o.dx + (y - o.y) * o.dy > 0 ? 1 : 0; const phase = (u + off[i] * 0.55 * (noise(u / 16, s * 3 + side, 5) - 0.5)) / 8.2 + 50, cell = floor(phase); const p = rand(cell, s * 2 + side, 13), q = rand(cell, s * 2 + side, 14); h += (0.9 + 2.6 * p * p) * (tent(phase) - 0.5) * exp(-((off[i] / (9 + 27 * q)) ** 1.3)) * smooth(0, 9, deep) * calm; shade[i] = 1 - (0.8 + 0.2 * (1 - calm)) * exp(-((off[i] / (1.9 + 7 * (1 - calm))) ** 2)); }
  rough[i] = h; }
const { nx, ny } = facing(edge, full, rough);
if (nx.some(Number.isNaN) || outline.length !== PARTS) throw new Error("the shape is broken"); console.log(seams.length + " seams");
await store("puffer", [[nx, codes.way], [ny, codes.way], [edge, codes.far], [shade, codes.plain]], 1664, { quality: 88 });
