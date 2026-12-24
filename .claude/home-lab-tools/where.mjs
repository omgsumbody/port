import { open } from "./page.mjs"; import { createRequire } from "node:module"; const sharp = createRequire("C:/Users/harsh/port/package.json")("sharp"); const c = await open({ scale: 1 }); const L = []; let i = 0;

for (const t of process.argv.slice(2).map(Number)) { await c.run(`(()=>{while(__cube.clock<${t}-1e-6)__cube.step(1/60);return 1})()`); L.push({ input: await sharp(Buffer.from((await c.send("Page.captureScreenshot", { format: "png" })).result.data, "base64")).resize(960).png().toBuffer(), left: (i % 2) * 968, top: Math.floor(i / 2) * 548 }); i++; }
await c.close(); await sharp({ create: { width: 1928, height: Math.ceil(i / 2) * 548 - 8, channels: 3, background: "#888" } }).composite(L).png().toFile("where.png"); process.exit(0);
