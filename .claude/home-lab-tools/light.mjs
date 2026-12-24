// What the gloss of the cube at home mirrors (public/home-cube/light.bin, read by cube.ts): a dim, warm room with one soft lamp up
// on the left and a faint glow on the right. Everything in it fades out gradually, so no highlight ever has an edge.
// three.js blurs it for every roughness there is, which takes it half a second on a first visit, so that is done here, once.
// Of that the page only needs the seven smallest pictures, 6 sides of 16 pixels each, because nothing on the cube is glossier than 0.21.
// Run it from a scratch folder, again after any change to the room: node light.mjs --install puts it on the page.
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs"; import { chrome } from "./chrome.mjs";
const PORT = "C:/Users/harsh/port/"; mkdirSync("light", { recursive: true });
for (const name of ["three.module.js", "three.core.js"]) copyFileSync(`${PORT}node_modules/three/build/${name}`, `light/${name}`);
writeFileSync("light/index.html", `<!doctype html><canvas></canvas><script type="module">
import { BackSide, DataUtils, Mesh, NoToneMapping, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, WebGLRenderer } from "./three.module.js";
const renderer = new WebGLRenderer({ canvas: document.querySelector("canvas") }), room = new Scene(); renderer.toneMapping = NoToneMapping; renderer.setClearColor(0xffffff, 0);
room.add(new Mesh(new SphereGeometry(10, 48, 24), new ShaderMaterial({ side: BackSide,
  vertexShader: "varying vec3 vAt; void main() { vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: \`varying vec3 vAt;
    void main() {
      vec3 at = normalize(vAt);
      vec3 c = mix(vec3(0.34, 0.24, 0.16), vec3(0.36, 0.33, 0.31), smoothstep(-0.7, 0.2, at.y));
      c = mix(c, vec3(0.58), smoothstep(0.1, 0.95, at.y));
      float lamp = 1.0 - dot(at, normalize(vec3(-0.46, 0.70, 0.55)));
      c += vec3(1.0, 0.985, 0.95) * (24.0 * exp(-lamp / 0.008) + 1.1 * exp(-lamp / 0.04));
      float glow = 1.0 - dot(at, normalize(vec3(0.86, 0.12, 0.50)));
      c += vec3(1.0, 0.95, 0.88) * 0.6 * exp(-glow / 0.06);
      gl_FragColor = vec4(c, 1.0);
    }\` })));
const target = new PMREMGenerator(renderer).fromScene(room, 0.01), W = 336, H = 32, half = new Uint16Array(W * H * 4); // the last 64 rows of it are what a room of 16 pixels would be
renderer.readRenderTargetPixels(target, 0, target.height - 64, W, H, half); const out = new Uint32Array(W * H); let most = 0, off = 0;
for (let i = 0; i < out.length; i++) { // three numbers with one exponent, as WebGL knows them (RGB9_E5)
  const c = [0, 1, 2].map((k) => DataUtils.fromHalfFloat(half[i * 4 + k])), m = Math.max(...c); let e = Math.max(-16, Math.floor(Math.log2(m || 1e-9))) + 16, unit = 2 ** (e - 24); if (Math.round(m / unit) > 511) unit = 2 ** (++e - 24);
  const [r, g, b] = c.map((v) => Math.round(v / unit)); out[i] = (((e << 27) | (b << 18) | (g << 9) | r) >>> 0); most = Math.max(most, m); off = Math.max(off, ...c.map((v, k) => Math.abs([r, g, b][k] * unit - v) / m)); }
let s = ""; for (const b of new Uint8Array(out.buffer)) s += String.fromCharCode(b); window.made = { size: [target.width, target.height], most, off, bytes: btoa(s) };
</script>`);
const c = await chrome({ gpu: "fast" }); await c.go("light/index.html", "!!window.made", 300); const made = JSON.parse(await c.run("JSON.stringify(window.made)")); console.log(c.log.join("\n")); await c.close();
const out = process.argv.includes("--install") ? `${PORT}public/home-cube/light.bin` : "light.bin", bytes = Buffer.from(made.bytes, "base64"); writeFileSync(out, bytes);
console.log(out, bytes.length, "bytes, from", made.size.join("x"), "| brightest", made.most.toFixed(2), "| off by at most", (made.off * 100).toFixed(2), "%"); process.exit(0);
