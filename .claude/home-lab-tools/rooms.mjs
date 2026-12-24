// The real page's walls, blocks, menu and lettering at the usual window sizes.
import { open } from "./page.mjs"; import { sleep } from "./chrome.mjs"; import { writeFileSync } from "node:fs";
const SIZES = [[1440, 810], [1920, 945], [1536, 730], [1280, 640], [1024, 768], [2560, 1300], [820, 1180], [1366, 657]];
const c = await open({}); const rooms = [];
for (const [w, h] of SIZES) { await c.size(w, h, 1); await sleep(250); rooms.push(JSON.parse(await c.run("(()=>{const r=__cube.room();return JSON.stringify({...r,name:(()=>{const b=document.querySelector('h1 svg').getBoundingClientRect();return [b.left,b.top,b.width,b.height]})(),obstacles:r.obstacles.map(o=>({...o,lines:[...o.lines]}))})})()"))); const r = rooms.at(-1); console.log(w, h, "unit", r.unit.toFixed(3), "cube", (r.half * 2).toFixed(0), "name", r.name.map((v) => +v.toFixed(1)).join(" "), "parts", r.obstacles.length, "lines", r.obstacles.reduce((a, o) => a + o.lines.length / 4, 0)); }
writeFileSync("rooms.json", JSON.stringify(rooms)); await c.close(); process.exit(0);
