// Takes the pictures of the four product pages in Rabbit's story for phones: public/rabbit/story/<page>-<light|dark>.webp.
// The dev server has to run. node scripts/render-rabbit-pages.mjs [http://localhost:3000]
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const site = process.argv[2] ?? "http://localhost:3000";
const out = "public/rabbit/story";
const [W, H, ACROSS, DOWN] = [684, 640, 734, 1040]; // as in src/components/rabbit/stories/story.ts
const PAGES = ["reviews", "goals", "develop", "feedback"];
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

mkdirSync(out, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), "rabbit-pages-"));
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
try {
  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  await sleep(100);
  const port = readFileSync(portFile, "utf8").split("\n")[0].trim();
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((one) => one.type === "page");
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((done) => (socket.onopen = done));
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result } = JSON.parse(data);
    waiting.get(id)?.(result);
  };
  let id = 0;
  const send = (method, params = {}) => new Promise((done) => (waiting.set(++id, done), socket.send(JSON.stringify({ id, method, params }))));
  await send("Emulation.setDeviceMetricsOverride", { width: 1500, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${site}/render/rabbit-pages` });
  let ready = false;
  for (let i = 0; i < 200 && !ready; i++) {
    await sleep(150);
    ready = (await send("Runtime.evaluate", { expression: "document.body?.dataset.ready === 'yes'" }))?.result?.value;
  }
  if (!ready) throw new Error("The pages did not appear.");
  await sleep(500);
  for (const [dark, look] of ["light", "dark"].entries())
    for (const [i, name] of PAGES.entries()) {
      const scale = i ? 1 : 2.25; // only the first one is seen close
      const clip = { x: (i % 2) * ACROSS, y: dark * (DOWN + H) + (i >> 1) * DOWN, width: W, height: H, scale };
      const { data } = await send("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: true });
      const file = `${out}/${name}-${look}.webp`;
      const { width, height, size } = await sharp(Buffer.from(data, "base64")).webp({ quality: 88, smartSubsample: true, effort: 6 }).toFile(file);
      console.log(file, `${width}x${height}`, `${Math.round(size / 1024)} KB`);
    }
  socket.close();
} finally {
  chrome.kill();
  await sleep(400);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {}
}
