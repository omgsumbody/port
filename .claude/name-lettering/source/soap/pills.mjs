/*
 * The menu's four pills blown into soap bubbles: SHAPE=pills node pills.mjs [--install], about a second, writes
 * soap-pills.webp where it is run. The same as make.mjs does for the lettering.
 */
import { N, W, blow, codes, edge, facing, store } from "../shared/shape.mjs"; const full = blow(edge); const { nx, ny } = facing(edge, full); const { hypot, min } = Math;
for (let i = W; i < N - W; i++) { if (edge[i] < 0 || edge[i] > 50) continue; const m = 1 + min(edge[i], 9) / 40, l = hypot(nx[i], ny[i]) || 1; nx[i] *= m / l; ny[i] *= m / l; } // past the edge it carries on the same way
await store("soap", [[nx, codes.way], [ny, codes.way], [edge, codes.far], [edge, codes.far]], 1040, { nearLossless: true, quality: 60 });
