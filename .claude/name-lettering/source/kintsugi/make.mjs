/*
 * The lettering in black glazed ware that broke and was mended with gold: node make.mjs [--install], about 10
 * seconds, writes kintsugi.webp and shards-cut.ts where it is run. The pieces are uneven cells with wandering borders; each sits
 * the least bit crooked, the way mended pieces do, so what the glaze mirrors breaks off at every crack.
 */
import { N, PILLS, W, X, Y, bare, blow, clamp, codes, distance, edge, facing, noise, rand, rings, store } from "../shared/shape.mjs"; import { solids, write } from "../shared/solid.mjs";
const { hypot, exp, max, min, PI, cos, sin } = Math;

const full = blow(edge); // the pieces: as far apart as they get, but not evenly so
const seeds = []; { const spots = full.inside.filter((i) => bare[i] < -12 && rand(i, 5) < 0.02), far = spots.map(() => 1e9); let next = 40; while (seeds.length < 44) { const i = spots[next], s = { x: X(i), y: Y(i), own: 0.72 + 0.6 * rand(i, 9) }; seeds.push(s); spots.forEach((j, k) => (far[k] = min(far[k], hypot(X(j) - s.x, Y(j) - s.y) / s.own))); next = far.indexOf(max(...far)); if (far[next] < 60) break; } }
const first = new Float32Array(N).fill(1e9), second = new Float32Array(N).fill(1e9), third = new Float32Array(N).fill(1e9), piece = new Int16Array(N).fill(-1);
const wx = new Float32Array(N), wy = new Float32Array(N), near = []; for (let i = 0; i < N; i++) if (edge[i] < 8) { const x = X(i), y = Y(i); wx[i] = x + 46 * (noise(x / 62, y / 62, 1) - 0.5) + 17 * (noise(x / 19, y / 19, 2) - 0.5) + 5 * (noise(x / 7, y / 7, 6) - 0.5); wy[i] = y + 46 * (noise(x / 62, y / 62, 3) - 0.5) + 17 * (noise(x / 19, y / 19, 4) - 0.5) + 5 * (noise(x / 7, y / 7, 7) - 0.5); near.push(i); }
const far = (i, s) => hypot(wx[i] - s.x, wy[i] - s.y) / s.own;
for (const i of near) seeds.forEach((s, k) => { const d = far(i, s); if (d < first[i]) { third[i] = second[i]; second[i] = first[i]; first[i] = d; piece[i] = k; } else if (d < second[i]) { third[i] = second[i]; second[i] = d; } else if (d < third[i]) third[i] = d; });
const cracks = [], borders = []; seeds.forEach((s, k) => { const f = new Float32Array(N).fill(1); borders.push(f); let any = false; for (const i of near) { const d = far(i, s); if (d > first[i] + 60) continue; f[i] = d - (piece[i] === k ? second[i] : first[i]); any = true; } if (!any) return; for (const r of rings(f)) { let run = []; for (const p of [...r, r[0]]) { const j = Math.round(p[1] + 59.5) * W + Math.round(p[0] + 59.5); if (edge[j] < 7) run.push(p); else { if (run.length > 1) cracks.push(run); run = []; } } if (run.length > 1) cracks.push(run); } });
const off = distance(cracks, null, 22, { open: true });
// how wide the gold runs: uneven, and it pools where three pieces meet
const gold = off.map((d, i) => (edge[i] < 8 ? d - (1.7 + 2.9 * noise(X(i) / 31, Y(i) / 31, 8) ** 1.5 + 2.4 * exp(-(((third[i] - first[i]) / 17) ** 2)) + 0.9 * (noise(X(i) / 6, Y(i) / 6, 9) - 0.5)) : 10));
const { nx, ny } = facing(edge, full); for (const i of full.inside) { const k = piece[i], a = rand(k, 21) * 2 * PI, t = 0.035 + 0.06 * rand(k, 22), x = X(i), y = Y(i); nx[i] = clamp(nx[i] + cos(a) * t + 0.03 * (noise(x / 30, y / 30, 10) - 0.5), -0.99, 0.99); ny[i] = clamp(ny[i] + sin(a) * t + 0.03 * (noise(x / 30, y / 30, 11) - 0.5), -0.99, 0.99); }
console.log(`${new Set(full.inside.map((i) => piece[i])).size} pieces`); await store("kintsugi", [[nx, codes.way], [ny, codes.way], [edge, codes.far], [gold, (v) => (v + 7) / 16]], 1248, { nearLossless: true, quality: 50 });
if (!PILLS) write("shards-cut.ts", "SHARDS", "The black and gold name in the pieces it breaks into, cut along its own gold lines.", solids(borders, full.g));
