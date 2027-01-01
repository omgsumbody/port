/*
 * The lettering cast in jelly: node make.mjs [--install], about 5 seconds, writes jelly.webp where it is run.
 * Like a gummy out of its mould: a rounded rim, then a soft step down to a middle that is not quite even.
 */
import { N, X, Y, blow, blur, codes, edge, facing, noise, smooth, store } from "../shared/shape.mjs";
const RIM = 13, STEP = 4.2; // how wide the rounded rim is, and how far the middle is pressed in
const { sqrt, max, min } = Math;

const full = blow(edge), high = new Float32Array(N), thick = new Float32Array(N);
for (const i of full.inside) { const x = X(i), y = Y(i), d = -edge[i], r = min(d / RIM, 1), sway = 5 * (noise(x / 46, y / 40, 1) - 0.5) + 2 * (noise(x / 17, y / 15, 2) - 0.5); const middle = smooth(RIM - 1 + sway, RIM + 6 + sway, d);
  const body = 10 * sqrt(max(0, 1 - (1 - r) ** 2)) + 0.62 * sqrt(full.g[i]); thick[i] = (body - STEP * middle) / 34; high[i] = body - STEP * middle + middle * (4.2 * (noise(x / 42, y / 36, 3) - 0.5) + 1.1 * (noise(x / 15, y / 13, 4) - 0.5)); }
const even = blur(high, 1); for (const i of full.inside) if (-edge[i] < 5) even[i] = high[i];
const { nx, ny } = facing(edge, { g: full.g, inside: full.inside }, even, 0); await store("jelly", [[nx, codes.way], [ny, codes.way], [edge, codes.far], [blur(thick, 1), codes.plain]], 1040, { nearLossless: true, quality: 60 });
