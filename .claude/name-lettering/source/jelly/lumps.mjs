/*
 * The jelly in the lumps it breaks into: node lumps.mjs [--install], about 8 seconds, writes lumps-cut.ts where it is
 * run. Cut across the strokes, about as long as they are wide, so that every lump can round itself off.
 */
import { N, X, Y, blow, edge, lines, rand } from "../shared/shape.mjs"; import { solids, write } from "../shared/solid.mjs"; const { hypot, min } = Math;
const full = blow(edge); const LONG = 118; // how much of a stroke goes into a lump
const seeds = []; for (const [k, line] of lines.entries()) { const many = Math.max(1, Math.round(line.long / LONG)); for (let i = 0; i < many; i++) { const at = Math.round(((i + 0.5 + 0.22 * (rand(k, i) - 0.5)) / many) * (line.p.length - 1)), [x, y] = line.p[at]; if (seeds.some((s) => hypot(s.x - x, s.y - y) < 74)) continue; seeds.push({ x, y, way: line.way[at] }); } }
const near = []; for (let i = 0; i < N; i++) if (edge[i] < 8) near.push(i); const far = (i, s) => { const dx = X(i) - s.x, dy = Y(i) - s.y; return hypot(dx, dy); };
const first = new Float32Array(N).fill(1e9), second = new Float32Array(N).fill(1e9), own = new Int16Array(N).fill(-1); for (const i of near) seeds.forEach((s, k) => { const d = far(i, s); if (d < first[i]) { second[i] = first[i]; first[i] = d; own[i] = k; } else second[i] = min(second[i], d); });
const borders = seeds.map((s, k) => { const f = new Float32Array(N).fill(9); for (const i of near) { const d = far(i, s); f[i] = d - (own[i] === k ? second[i] : first[i]); } return f; });
console.log(seeds.length + " lumps"); write("lumps-cut.ts", "LUMPS", "The jelly name in the lumps it breaks into, cut across its strokes.", solids(borders, full.g, { step: 13, least: 500, spots: 12 }));
