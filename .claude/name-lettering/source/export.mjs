// node draw.mjs lettering out.png && node export.mjs lettering
// The finished files: the solid lettering and its centre lines, both 2000 wide, in the same place.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs"; import { pathToFileURL } from "node:url";
const ver = process.argv[2], out = "C:/Users/harsh/port/.claude/name-lettering/"; mkdirSync(out, { recursive: true });
const { d, inks } = JSON.parse(readFileSync(ver + ".json", "utf8"));
// true bounds: walk the curves, don't trust the handles
let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const r of d.split("Z").filter(Boolean)) { const n = r.match(/-?\d*\.?\d+/g).map(Number); let a = [n[0], n[1]]; for (let i = 2; i < n.length; i += 6) { const b = n.slice(i, i + 6); for (let j = 0; j <= 24; j++) { const t = j / 24, u = 1 - t, x = u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * b[2] + t * t * t * b[4], y = u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * b[3] + t * t * t * b[5]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } a = [b[4], b[5]]; } }
const k = 2000 / (x1 - x0), H = Math.ceil((y1 - y0) * k); const move = (p) => { let i = 0; return p.replace(/-?\d*\.?\d+/g, (v) => { const q = (Number(v) - (i % 2 ? y0 : x0)) * k; i++; return `${q < 0 ? "" : ""}${+q.toFixed(2)}`; }).replace(/([MC])/g, "$1"); };
const solid = move(d); writeFileSync(out + "harsha-p.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 ${H}" width="2000" height="${H}" fill="none">\n  <title>Harsha P</title>\n  <path fill="#000" fill-rule="evenodd" d="${solid}"/>\n</svg>\n`);
const mid = inks.map((i) => `  <path id="${i.name.replace(/,? /g, "-").toLowerCase()}" d="${move(i.line)}"/>`).join("\n"); writeFileSync(out + "harsha-p-lines.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 ${H}" width="2000" height="${H}" fill="none" stroke="#000" stroke-width="46" stroke-linecap="round" stroke-linejoin="round">\n  <title>Harsha P, centre lines in the order they are written</title>\n${mid}\n</svg>\n`);

const w = inks.flatMap((i) => i.width); console.log(`2000 x ${H}, ${solid.length} chars, strokes ${(Math.min(...w) * k).toFixed(0)} to ${(Math.max(...w) * k).toFixed(0)}`);
