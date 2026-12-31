#!/usr/bin/env node
/*
 * Renders a scene page frame by frame in headless Chrome and saves it as a silent H.264 MP4,
 * with no ffmpeg: Chrome screenshots each frame, Chrome's own WebCodecs encoder compresses it,
 * and the MP4 container is written here.
 *
 * The page must expose window.__scene = { seconds, width, height, seek(seconds) } once it is
 * ready (see src/app/render/maven-card/page.tsx). Run the dev server first.
 *
 *   node scripts/render-video.mjs                       # the Maven card video
 *   node scripts/render-video.mjs --stills 0,2.6,7.4    # JPEG stills only, to check frames
 *
 * Options: --url, --out, --poster, --fps (30), --scale (2.5: 960x480 CSS -> 2400x1200),
 *          --bitrate (6000000), --stills, --stills-dir, --chrome
 *          --keys 14.9,... (seconds that are stored as whole pictures, besides one every 3 s: near the end, so
 *          that the last picture is as sharp as the first and a loop has no seam)
 *          --quality 24 (instead of --bitrate: every picture is as good as the others, however much moves in it.
 *          Pale areas leave no traces behind any more. Lower is better and bigger, 24 is about 0.75 MB a second)
 *          --pictures png (jpeg: the pictures go to the encoder without a loss, for flat colours and fine lines)
 *          --parts 4 (1: so many browsers at the same time, each takes its share of the film)
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const argv = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : fallback;
};
const URL_ = opt("url", "http://localhost:3000/render/maven-card");
const OUT = opt("out", "public/maven/maven-card.mp4");
const POSTER = opt("poster", OUT.replace(/(\.\w+)?$/, "-poster.webp")); // beside the film, under its name
const FPS = Number(opt("fps", 30));
const SCALE = Number(opt("scale", 2.5));
const BITRATE = Number(opt("bitrate", 6_000_000));
const QUALITY = opt("quality", ""); // the quantizer of H.264, 0 to 51
const KEYS = opt("keys", "").split(",").filter(Boolean).map((s) => Math.round(Number(s) * FPS));
const STILLS = opt("stills", "");
const STILLS_DIR = opt("stills-dir", "render-stills");
const PICTURES = opt("pictures", "jpeg");
const PARTS = Number(opt("parts", 1));
const [SHARE, INTO] = [opt("share", ""), opt("into", "")]; // "1/4", the second of four, and where to leave it: that is how the script starts itself for --parts
const SECONDS = opt("seconds", ""); // render only the first N seconds, for a quick test
// Read the video back in small pieces: very large DevTools messages get dropped without an error.
const PART = 512 * 1024;
const CHROME =
  opt("chrome", process.env.CHROME_PATH) ||
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
  ].find((p) => existsSync(p));
if (!CHROME) throw new Error("No Chrome found; pass --chrome <path>");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (PARTS > 1 && !SHARE && !STILLS) {
  const folder = mkdtempSync(join(tmpdir(), "render-parts-"));
  try {
    save(
      await Promise.all(
        Array.from({ length: PARTS }, (_, i) => {
          const file = join(folder, String(i));
          const child = spawn(process.execPath, [process.argv[1], "--share", `${i}/${PARTS}`, "--into", file, ...argv], { stdio: ["ignore", i ? "ignore" : "inherit", "inherit"] });
          return new Promise((resolve, reject) => child.on("exit", (code) => (code ? reject(new Error(`Part ${i + 1} of ${PARTS} failed`)) : resolve({ ...JSON.parse(readFileSync(`${file}.json`, "utf8")), data: readFileSync(file) }))));
        }),
      ),
    );
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
  process.exit(0);
}

// ---- Chrome over the DevTools protocol ----
const profile = mkdtempSync(join(tmpdir(), "render-video-"));
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--hide-scrollbars",
    "--mute-audio",
    "--force-color-profile=srgb",
    "about:blank",
  ],
  { stdio: "ignore" },
);
let port;
for (let i = 0; i < 100 && !port; i++) {
  const file = join(profile, "DevToolsActivePort");
  if (existsSync(file)) port = readFileSync(file, "utf8").split("\n")[0].trim();
  else await sleep(100);
}
if (!port) throw new Error("Chrome did not start");
let targets = [];
for (let i = 0; i < 50 && !targets.length; i++) {
  targets = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).filter((t) => t.type === "page");
  if (!targets.length) await sleep(100);
}
const ws = new WebSocket(targets[0].webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});
let nextId = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(`${msg.error.message} ${msg.error.data ?? ""}`));
    else resolve(msg.result);
  }
};
// Every call has a deadline, so a stuck browser fails loudly instead of hanging.
const send = (method, params = {}, timeout = 60_000) =>
  new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`${method} took longer than ${timeout / 1000}s`));
    }, timeout);
    pending.set(id, {
      resolve: (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      reject: (error) => {
        clearTimeout(timer);
        reject(error);
      },
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};

const done = async () => {
  try {
    ws.close();
  } catch {}
  const closed = new Promise((resolve) => chrome.once("exit", resolve));
  chrome.kill();
  await Promise.race([closed, sleep(5000)]);
  // Chrome's helpers hold on to its folder a little longer. A folder that stays behind is no reason to lose the film.
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  } catch (error) {
    console.warn(`Left behind: ${profile} (${error.code})`);
  }
};

try {
  // ---- Load the scene ----
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 960, height: 480, deviceScaleFactor: SCALE, mobile: false });
  await send("Page.navigate", { url: URL_ });
  let scene;
  for (let i = 0; i < 300 && !scene; i++) {
    scene = await evaluate("window.__scene ? { seconds: window.__scene.seconds, width: window.__scene.width, height: window.__scene.height } : null").catch(() => null);
    if (!scene) await sleep(100);
  }
  if (!scene) throw new Error(`No window.__scene at ${URL_}`);
  await send("Emulation.setDeviceMetricsOverride", { width: scene.width, height: scene.height, deviceScaleFactor: SCALE, mobile: false });
  await sleep(300);
  const W = Math.round(scene.width * SCALE);
  const H = Math.round(scene.height * SCALE);

  const shoot = async (t, format = "jpeg", quality = 95) => {
    await evaluate(`window.__scene.seek(${t})`);
    const { data } = await send("Page.captureScreenshot", { format, ...(format === "jpeg" && { quality }), captureBeyondViewport: false, optimizeForSpeed: format === "png" }); // without a loss it is then only bigger
    return data;
  };

  if (STILLS) {
    mkdirSync(STILLS_DIR, { recursive: true });
    for (const t of STILLS.split(",").map(Number)) {
      const file = join(STILLS_DIR, `still-${t.toFixed(2)}.jpg`);
      writeFileSync(file, Buffer.from(await shoot(t, "jpeg", 92), "base64"));
      console.log(file);
    }
  } else {
    // ---- Encode in the page with WebCodecs ----
    const whole = Math.round((SECONDS ? Math.min(Number(SECONDS), scene.seconds) : scene.seconds) * FPS);
    const [part, of] = (SHARE || "0/1").split("/").map(Number);
    const first = Math.round((whole * part) / of);
    const frames = Math.round((whole * (part + 1)) / of) - first;
    const blocks = Math.ceil(W / 16) * Math.ceil(H / 16); // the levels of H.264 go by these, and by how many there are a second
    const codec = blocks * FPS > 589_824 ? "avc1.640033" : blocks > 8192 || blocks * FPS > 245_760 ? "avc1.640032" : "avc1.640028"; // High profile, level 5.1, 5.0 or 4.0
    await evaluate(`(() => {
      const fps = ${FPS};
      const out = (window.__out = { chunks: [], desc: null, colorSpace: null, error: null });
      const enc = (window.__enc = new VideoEncoder({
        output: (chunk, meta) => {
          const buf = new Uint8Array(chunk.byteLength);
          chunk.copyTo(buf);
          out.chunks.push({ buf, key: chunk.type === "key", ts: chunk.timestamp });
          const dc = meta && meta.decoderConfig;
          if (dc && dc.description && !out.desc) {
            const d = dc.description;
            out.desc = d instanceof ArrayBuffer ? new Uint8Array(d.slice(0)) : new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength));
            out.colorSpace = dc.colorSpace ? (typeof dc.colorSpace.toJSON === "function" ? dc.colorSpace.toJSON() : { ...dc.colorSpace }) : null;
          }
        },
        error: (e) => (out.error = String(e)),
      }));
      // Software (OpenH264): the hardware encoder can stall in headless Chrome. Only that one can keep to a quality, though.
      // Beyond 1080p it does so for 30 pictures a second. What it is told makes no difference then: the size of a picture
      // comes from the quality alone, and when it is shown is written in the file.
      enc.configure({ codec: "${codec}", width: ${W}, height: ${H}, framerate: ${QUALITY && W * H > 1920 * 1088 ? "Math.min(fps, 30)" : "fps"}, latencyMode: "quality", avc: { format: "avc" }, ...${JSON.stringify(QUALITY ? { bitrateMode: "quantizer" } : { bitrateMode: "variable", bitrate: BITRATE, hardwareAcceleration: "prefer-software" })} });
      const toBlob = (b64) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: "image/${PICTURES}" });
      // The encoder uses the full range of brightness and notes it in the file. Players that pass over the note get pale
      // colours wrong, so the pictures are brought into the standard range before, and the note is changed after (standardRange).
      const standard = (() => {
        const canvas = new OffscreenCanvas(${W}, ${H});
        const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, preserveDrawingBuffer: true });
        const program = gl.createProgram();
        for (const [type, source] of [
          [gl.VERTEX_SHADER, "out vec2 v; void main() { v = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.); gl_Position = vec4(v * 2. - 1., 0., 1.); v.y = 1. - v.y; }"],
          [gl.FRAGMENT_SHADER, "uniform sampler2D t; in vec2 v; out vec4 o; void main() { vec3 c = texture(t, v).rgb; float y = dot(c, vec3(.2126, .7152, .0722)); o = vec4(16. / 255. + (219. / 255.) * (y + (224. / 219.) * (c - y)), 1.); }"],
        ]) {
          const shader = gl.createShader(type);
          gl.shaderSource(shader, "#version 300 es\\nprecision highp float;" + source);
          gl.compileShader(shader);
          gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        gl.useProgram(program);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const name of ["TEXTURE_MIN_FILTER", "TEXTURE_MAG_FILTER"]) gl.texParameteri(gl.TEXTURE_2D, gl[name], gl.NEAREST);
        for (const name of ["TEXTURE_WRAP_S", "TEXTURE_WRAP_T"]) gl.texParameteri(gl.TEXTURE_2D, gl[name], gl.CLAMP_TO_EDGE);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        return (picture) => {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, picture);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          return canvas;
        };
      })();
      window.__encodeFrame = async (b64, i) => {
        const bmp = await createImageBitmap(toBlob(b64));
        const frame = new VideoFrame(standard(bmp), { timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) });
        enc.encode(frame, { keyFrame: i === ${first} || i % (fps * 3) === 0 || ${JSON.stringify(KEYS)}.includes(i)${QUALITY ? `, avc: { quantizer: ${Number(QUALITY)} }` : ""} });
        frame.close();
        bmp.close();
        const deadline = Date.now() + 20000;
        while (enc.encodeQueueSize > 2 && !out.error) {
          if (Date.now() > deadline) return "the encoder stopped taking frames";
          await new Promise((r) => setTimeout(r, 2));
        }
        return out.error;
      };
      window.__poster = async (b64, w, h) => {
        const bmp = await createImageBitmap(toBlob(b64), { resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
        const canvas = new OffscreenCanvas(w, h);
        canvas.getContext("2d").drawImage(bmp, 0, 0);
        const blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.86 });
        const u8 = new Uint8Array(await blob.arrayBuffer());
        let s = "";
        for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
        return btoa(s);
      };
      // Takes the first frames the encoder returned. (No flush(): it can lock up headless
      // Chrome's software encoder. The caller pushes spare frames through instead.)
      window.__finish = (expected) => {
        if (out.chunks.length < expected && !out.error) out.error = "the encoder returned " + out.chunks.length + " of " + expected + " frames";
        const chunks = out.chunks.slice(0, expected);
        const total = chunks.reduce((n, c) => n + c.buf.length, 0);
        const all = new Uint8Array(total);
        let p = 0;
        for (const c of chunks) { all.set(c.buf, p); p += c.buf.length; }
        out.all = all;
        return { bytes: total, samples: chunks.map((c) => [c.buf.length, c.key ? 1 : 0, c.ts]), desc: Array.from(out.desc || []), colorSpace: out.colorSpace, error: out.error };
      };
      window.__part = (start, length) => {
        const u8 = out.all.subarray(start, start + length);
        let s = "";
        for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
        return btoa(s);
      };
      return true;
    })()`);

    const started = Date.now();
    let last = "";
    for (let i = first; i < first + frames; i++) {
      const data = await shoot(i / FPS, PICTURES, 96);
      last = data;
      if (i === 0) {
        mkdirSync(dirname(POSTER), { recursive: true });
        writeFileSync(POSTER, Buffer.from(await evaluate(`window.__poster(${JSON.stringify(data)}, ${Math.round(W / 2)}, ${Math.round(H / 2)})`), "base64"));
      }
      const err = await evaluate(`window.__encodeFrame(${JSON.stringify(data)}, ${i})`);
      if (err) throw new Error(err);
      if ((i - first) % (FPS * 2) === 0 || i === first + frames - 1) console.log(`frame ${i - first + 1}/${frames}  ${((Date.now() - started) / 1000).toFixed(1)}s`);
    }
    // The encoder holds the newest frame or two back. Spare copies of the last frame push the
    // real ones out (they are dropped), and the waiting happens here, not in the page.
    for (let k = 0; k < 3; k++) {
      const err = await evaluate(`window.__encodeFrame(${JSON.stringify(last)}, ${first + frames + k})`);
      if (err) throw new Error(err);
    }
    for (let tries = 0; tries < 100; tries++) {
      const have = await evaluate("window.__out.chunks.length");
      if (have >= frames) break;
      await sleep(100);
    }
    const info = await evaluate(`window.__finish(${frames})`);
    if (info.error) throw new Error(info.error);
    const parts = [];
    for (let p = 0; p < info.bytes; p += PART) parts.push(Buffer.from(await evaluate(`window.__part(${p}, ${PART})`), "base64"));
    const data = Buffer.concat(parts);
    if (info.samples.some(([, , ts], i) => i > 0 && ts <= info.samples[i - 1][2])) throw new Error("The encoder reordered frames (B-frames); this muxer expects none");
    if (!info.colorSpace?.fullRange) throw new Error("The encoder uses the standard range by itself: leave out standard() and standardRange()");
    const result = { samples: info.samples, desc: info.desc, colorSpace: info.colorSpace, width: W, height: H };
    if (INTO) {
      writeFileSync(INTO, data);
      writeFileSync(`${INTO}.json`, JSON.stringify(result));
    } else save([{ ...result, data }]);
  }
} finally {
  await done();
}

/** Puts the parts of the film together and saves it. */
function save(parts) {
  const { desc, colorSpace, width, height } = parts[0];
  if (parts.some((part) => part.desc.join() !== desc.join())) throw new Error("The parts were not encoded alike");
  const samples = parts.flatMap((part) => part.samples.map(([size, key]) => ({ size, key: !!key })));
  const mp4 = mux({ data: Buffer.concat(parts.map((part) => part.data)), samples, avcC: standardRange(Buffer.from(desc)), width, height, fps: FPS, colorSpace: { ...colorSpace, fullRange: false } });
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, mp4);
  console.log(`${OUT}: ${width}x${height}, ${samples.length} frames at ${FPS}fps, ${(mp4.length / 1e6).toFixed(2)} MB, keyframes ${samples.filter((sample) => sample.key).length}`);
  console.log(`${POSTER}: poster from frame 0`);
}

/** Takes back the note "full range" in the header of the pictures (the video_full_range_flag in the SPS of H.264). */
function standardRange(avcC) {
  const length = avcC.readUInt16BE(6);
  const bytes = []; // without the bytes that are only there to keep start codes out
  const at = [];
  for (let i = 8; i < 8 + length; i++) {
    if (i > 9 && avcC[i] === 3 && avcC[i - 1] === 0 && avcC[i - 2] === 0) continue;
    bytes.push(avcC[i]);
    at.push(i);
  }
  let p = 0;
  const bits = (n) => {
    let v = 0;
    for (; n > 0; n--, p++) v = v * 2 + ((bytes[p >> 3] >> (7 - (p & 7))) & 1);
    return v;
  };
  const golomb = () => {
    let zeros = 0;
    while (!bits(1) && zeros < 32) zeros++;
    return 2 ** zeros - 1 + bits(zeros);
  };
  bits(32); // the kind of unit, profile, constraints, level
  golomb();
  if (golomb() === 3) bits(1); // chroma
  golomb();
  golomb();
  bits(1);
  if (bits(1)) throw new Error("The header has scaling lists, standardRange() does not know them");
  golomb();
  const order = golomb();
  if (order === 0) golomb();
  if (order === 1) throw new Error("The header has picture order type 1, standardRange() does not know it");
  golomb();
  bits(1);
  golomb(); // width and height
  golomb();
  if (!bits(1)) bits(1);
  bits(1);
  if (bits(1)) for (let i = 0; i < 4; i++) golomb(); // cropping
  if (!bits(1)) throw new Error("The header has no notes on the pictures");
  if (bits(1) && bits(8) === 255) bits(32); // shape of the pixels
  if (bits(1)) bits(1);
  if (!bits(1)) throw new Error("The header says nothing about the colours");
  bits(3);
  const changed = Buffer.from(avcC);
  changed[at[p >> 3]] &= ~(1 << (7 - (p & 7)));
  return changed;
}

// ---- A minimal MP4 (ISO BMFF) writer: one H.264 track, moov before mdat so it streams ----
function mux({ data, samples, avcC, width, height, fps, colorSpace }) {
  const u8 = (n) => Buffer.from([n & 0xff]);
  const u16 = (n) => {
    const b = Buffer.alloc(2);
    b.writeUInt16BE(n);
    return b;
  };
  const u32 = (n) => {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(n >>> 0);
    return b;
  };
  const str = (s) => Buffer.from(s, "latin1");
  const box = (type, ...parts) => {
    const body = Buffer.concat(parts);
    return Buffer.concat([u32(body.length + 8), str(type), body]);
  };
  const full = (type, version, flags, ...parts) => box(type, u8(version), u8(flags >> 16), u16(flags & 0xffff), ...parts);
  const matrix = Buffer.concat([0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000].map(u32));

  const timescale = fps * 1000;
  const delta = 1000;
  const duration = samples.length * delta;
  const movieDurationMs = Math.round((samples.length / fps) * 1000);

  const ftyp = box("ftyp", str("isom"), u32(0x200), str("isom"), str("iso2"), str("avc1"), str("mp41"));
  const mvhd = full("mvhd", 0, 0, u32(0), u32(0), u32(1000), u32(movieDurationMs), u32(0x00010000), u16(0x0100), u16(0), u32(0), u32(0), matrix, Buffer.alloc(24), u32(2));
  const tkhd = full("tkhd", 0, 3, u32(0), u32(0), u32(1), u32(0), u32(movieDurationMs), u32(0), u32(0), u16(0), u16(0), u16(0), u16(0), matrix, u32(width << 16), u32(height << 16));
  const mdhd = full("mdhd", 0, 0, u32(0), u32(0), u32(timescale), u32(duration), u16(0x55c4), u16(0));
  const hdlr = full("hdlr", 0, 0, u32(0), str("vide"), u32(0), u32(0), u32(0), str("VideoHandler\0"));
  const vmhd = full("vmhd", 0, 1, u16(0), u16(0), u16(0), u16(0));
  const dinf = box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1)));
  const name = Buffer.alloc(32);
  function colr(cs) {
    if (!cs) return [];
    const primaries = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 }[cs.primaries];
    const transfer = { bt709: 1, smpte170m: 6, linear: 8, "iec61966-2-1": 13, pq: 16, hlg: 18 }[cs.transfer];
    const matrix = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, bt2020_ncl: 9 }[cs.matrix];
    if (primaries === undefined || transfer === undefined || matrix === undefined) return [];
    return [box("colr", str("nclx"), u16(primaries), u16(transfer), u16(matrix), u8(cs.fullRange ? 0x80 : 0))];
  }
  const avc1 = box(
    "avc1",
    Buffer.alloc(6),
    u16(1),
    u16(0),
    u16(0),
    Buffer.alloc(12),
    u16(width),
    u16(height),
    u32(0x00480000),
    u32(0x00480000),
    u32(0),
    u16(1),
    name,
    u16(0x0018),
    u16(0xffff),
    box("avcC", avcC),
    // The colour space the encoder converted with, when it says (ISO/IEC 23091-2 codes).
    ...colr(colorSpace),
    box("pasp", u32(1), u32(1)),
  );
  const stsd = full("stsd", 0, 0, u32(1), avc1);
  const stts = full("stts", 0, 0, u32(1), u32(samples.length), u32(delta));
  const keys = samples.map((s, i) => (s.key ? i + 1 : 0)).filter(Boolean);
  const stss = full("stss", 0, 0, u32(keys.length), ...keys.map(u32));
  const stsc = full("stsc", 0, 0, u32(1), u32(1), u32(samples.length), u32(1));
  const stsz = full("stsz", 0, 0, u32(0), u32(samples.length), ...samples.map((s) => u32(s.size)));
  const build = (offset) => {
    const stco = full("stco", 0, 0, u32(1), u32(offset));
    const stbl = box("stbl", stsd, stts, stss, stsc, stsz, stco);
    const minf = box("minf", vmhd, dinf, stbl);
    const mdia = box("mdia", mdhd, hdlr, minf);
    const trak = box("trak", tkhd, mdia);
    return box("moov", mvhd, trak);
  };
  const moovSize = build(0).length; // the offset field is fixed-size, so the size doesn't change
  const moov = build(ftyp.length + moovSize + 8);
  const mdat = Buffer.concat([u32(data.length + 8), str("mdat"), data]);
  return Buffer.concat([ftyp, moov, mdat]);
}
