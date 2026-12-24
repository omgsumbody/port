// The still picture the case study blocks show until their canvas is up, or without WebGL. Run it again whenever the look
// of the blocks changes (blocks.ts, roll.ts): node blocks-still.mjs --install puts it on the page, without that it lands here.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"; import { createRequire } from "node:module"; import { chrome } from "./chrome.mjs";
const need = createRequire("C:/Users/harsh/port/package.json"), ts = need("typescript"), sharp = need("sharp"), from = "C:/Users/harsh/port/src/components/home-cube/";
mkdirSync("still", { recursive: true });
for (const name of ["blocks", "roll", "material"]) writeFileSync(`still/${name}.js`, ts.transpileModule(readFileSync(`${from}${name}.ts`, "utf8"), { compilerOptions: { target: "ES2022", module: "ESNext" } }).outputText.replace(/from "\.\/([\w-]+)"/g, 'from "./$1.js"'));
writeFileSync("still/index.html", `<!doctype html><canvas></canvas><script type="module">import { createBlocks } from "./blocks.js"; const c = document.querySelector("canvas"), b = createBlocks(c);
b.ready.then(() => { b.resize([0, 1, 2].map((i) => ({ left: i * 750, top: 0, width: 698, height: 582 })), 0); b.draw(); window.url = c.toDataURL("image/png"); });</script>`);
const c = await chrome({ gpu: "fast" }); await c.size(2300, 700, 1); await c.go("still/index.html", "!!window.url", 300);
const png = Buffer.from((await c.run("window.url")).split(",")[1], "base64"); await c.close();
const out = process.argv.includes("--install") ? "C:/Users/harsh/port/public/home-cube/blocks.webp" : "blocks.webp";
const { width, height, size } = await sharp(png).flatten({ background: "#ecdcc8" }).webp({ quality: 84 }).toFile(out); console.log(out, `${width}x${height}`, `${Math.round(size / 1024)} KB`); process.exit(0);
