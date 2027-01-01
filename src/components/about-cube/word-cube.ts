import { builder } from "@/components/home-cube/material";

/*
 * The logo cube with a word cut into each of its sides: CREATE, DELIVER and INSPIRE. While it turns it is one solid block.
 * The more a side faces us, the deeper the gaps between its letters go, and the paler, until the page shows through them and
 * there is only the word. Closed, the gaps are filled in, and it is the logo.
 *
 * It is drawn by looking along a line through every pixel until that meets the surface, which is the one the cube on the home
 * page has (cube-shape.ts). Everything is in half-cubes: a side is 2 across.
 */

export type Turn = readonly [number, number, number, number];

const PICTURE = "/about-cube/words.webp"; // made by .claude/about-study/source/bake.mjs, with the same RANGE
const RANGE = 1 / 16; // how far from the letters' edges it still tells them apart
const GAP = 0.1; // how deep the gaps are cut while it is a block
const [THROUGH, BLOCK] = [1.5, 11]; // degrees off a side at which its gaps are all the way through, and at which they are only cut

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D words;        // one word to a colour: how far a place is from the edge of its letters, minus inside them
uniform vec3 right, up, front;  // our directions, as the cube has them
uniform vec4 at;                // its middle on the canvas, half its size, and how many looks every pixel takes, each way
uniform vec3 side;              // which one of every two opposite sides we can see
uniform vec3 deep, open_;       // how deep the gaps are cut into it, and how far they go through
uniform float level;            // 1 if we look at a side straight on, and its letters are flat
uniform float only;             // 1 if there is nothing but that side to be seen, not even a sliver of another
uniform float logo;             // 1 if it stands the way the logo does, closed
uniform float corner, bulge;    // how far its corners reach along a side, and how much that is curved: like the logo's, unless there is only a word
out vec4 o;

const float RANGE = ${RANGE};
const float EASE = .016;        // how far the letters' edges are eased
const float LINE = .05;         // half as wide as the pale lines along the edges

// The skin of the logo cube: how far a place is off it, minus inside.
vec3 past(vec3 p) { return max(abs(p) * mix(1., (1. - .061 / max(length(p), .3)) / .95, bulge) - 1. + corner, 0.); }
float skin(vec3 p) { vec3 a = past(p); return .95 * (pow(dot(a * a, a), 1. / 3.) - corner); }
float word(vec2 p, vec3 which) { return (dot(textureLod(words, vec2(p.x, -p.y) * .5 + .5, 0.).rgb, which) - .5) * 2. * RANGE; }

// The solid: how far a place is off it, with its edges eased, and how far a line of sight from there is sure to meet nothing.
// Along a gap that only runs into a wall as fast as it crosses the letters.
vec2 solid(vec3 p, vec3 fast) {
  float s = skin(p), cut = -1., free = -1.;
  // On the block the gaps run out before they get to an edge, which stays whole, like the logo's.
  vec3 b = abs(p), brim = vec3(max(b.y, b.z), max(b.z, b.x), max(b.x, b.y));
  vec3 before = p * side - mix(vec3(.8), vec3(-1.2), open_), under = s + deep * mix(1. - smoothstep(.76, .96, brim), vec3(1.), smoothstep(0., .3, open_)) - EASE + open_ * 3.;
  if (before.z > -RANGE && deep.z > 0.) { float w = word(vec2(p.x * side.z, p.y), vec3(1, 0, 0)), f = min(under.z, before.z); cut = min(w, f); free = min(w * fast.z, f); }
  if (before.x > -RANGE && deep.x > 0.) { float w = word(vec2(-p.z * side.x, p.y), vec3(0, 1, 0)), f = min(under.x, before.x); cut = max(cut, min(w, f)); free = max(free, min(w * fast.x, f)); }
  if (before.y > -RANGE && deep.y > 0.) { float w = word(vec2(-p.z, -p.x * side.y), vec3(0, 0, 1)), f = min(under.y, before.y); cut = max(cut, min(w, f)); free = max(free, min(w * fast.y, f)); }
  float h = max(EASE - abs(s - cut), 0.);
  return vec2(max(s, cut) + h * h / (4. * EASE), max(s, free));
}

vec3 shade(vec3 light, vec3 middle, vec3 dark, float up_, float down) { return mix(mix(middle, light, up_), dark, down); }
vec3 by(vec3 red, vec3 amber, vec3 yellow, vec2 which) { return mix(mix(red, amber, which.x), yellow, which.y); }

// The logo's own colours at a place on its picture (public/logo.svg): each of them runs down and a little to the right in its own way.
vec3 run(vec3 light, vec3 middle, vec3 dark, float t) { return t < .45 ? mix(light, middle, max(t, 0.) / .45) : mix(middle, dark, min((t - .45) / .55, 1.)); }
vec3 painted(vec2 s, vec2 which) {
  float along = dot(s, vec2(.3334, .9428)) / 77.53;
  vec3 yellow = run(vec3(1., .945, .627), vec3(1., .878, .227), vec3(1., .855, .188), s.y / 59.8);
  yellow = mix(yellow, vec3(1), .25 * max(1. - distance(s, vec2(52.6, 20.)) / 34., 0.));
  vec3 c = by(run(vec3(.973, .478, .314), vec3(.949, .329, .176), vec3(.847, .259, .118), along - .406), run(vec3(.992, .753, .416), vec3(.984, .647, .192), vec3(.925, .549, .133), along - .992), yellow, which);
  return mix(c, vec3(.478, .165, .063), .19 * smoothstep(12., -1., 104.8 - abs(s.x - 52.9) * .502 - s.y * .865)); // the soft shade along its foot
}

vec4 look(vec2 q, float px) {
  vec3 from = right * q.x + up * q.y, fast = 1. / max(vec3(length(front.zy), length(front.zx), length(front.xy)), 1e-3);
  // Only the part of the line inside the block matters.
  vec3 way = max(abs(front), 1e-4), mid = from * sign(front + 1e-6) / way, reach = 1.02 / way;
  float t = max(max(mid.x - reach.x, mid.y - reach.y), mid.z - reach.z), end = min(min(mid.x + reach.x, mid.y + reach.y), mid.z + reach.z);
  float near = 1., tn = t; bool hit = false;
  for (int i = 0; i < 72 && t < end; i++) {
    vec2 d = solid(from - front * t, fast);
    if (d.x < .001) { hit = true; break; }
    if (d.x < near) { near = d.x; tn = t; }
    t += max(max(d.x, d.y), .003);
  }
  float a = hit ? 1. : max(1. - near / px, 0.);
  if (a <= 0.) return vec4(0);
  if (!hit) t = tn;
  for (int i = 0; i < 2; i++) t += solid(from - front * t, fast).x;
  vec3 p = from - front * t;
  vec2 e = vec2(.004, -.004);
  vec3 n = normalize(e.xyy * solid(p + e.xyy, fast).x + e.yyx * solid(p + e.yyx, fast).x + e.yxy * solid(p + e.yxy, fast).x + e.xxx * solid(p + e.xxx, fast).x);

  // Its colour goes by the side it belongs to, which in a gap is the one that is cut, and runs from light to dark by height for us, not for the cube.
  float under = max(-skin(p), 0.), inGap = smoothstep(.01, .05, under);
  // A side that faces us takes the round of its edges along, so its word is all one colour.
  vec3 m = p * side + open_ * (mix(corner * 1.35, 3., inGap) + 3. * only);
  float topmost = m.y - max(m.x, m.z), sideways = m.x - m.z, near1 = px, high = dot(p, up);
  float up_ = .9 * pow(smoothstep(-.2, 1.2, high), 1.4), glow = .9 * pow(smoothstep(.15, 1.5, high), 1.9), down = smoothstep(-.1, -1.4, high);
  vec3 red = shade(vec3(.973, .478, .314), vec3(.949, .329, .176), vec3(.847, .259, .118), up_, down);
  vec3 amber = shade(vec3(.992, .753, .416), vec3(.984, .647, .192), vec3(.925, .549, .133), up_, down);
  vec3 yellow = shade(vec3(1., .945, .627), vec3(1., .871, .204), vec3(.984, .812, .149), glow, down);
  vec2 which = smoothstep(-near1, near1, vec2(sideways, topmost));
  vec3 c = mix(by(red, amber, yellow, which), painted(vec2(52.75, 60.5) + vec2(q.x, -q.y) * 40.1, which), logo), shadow = by(vec3(.72, .17, .07), vec3(.87, .43, .05), vec3(.95, .66, .06), which);

  // What is cut catches the light from the upper left, and the bottom of a gap lies in the shade.
  vec3 a2 = past(p); a2 *= a2;
  vec3 smoothN = sign(p) * a2, sun = normalize(right * -.45 + up * .75 + front * .5);
  smoothN = dot(smoothN, smoothN) < 1e-8 ? n : normalize(smoothN);
  float relief = dot(n - smoothN, sun) * (1. - level), through = max(open_.x, max(open_.y, open_.z));
  vec3 behind = 1. - p * side;
  float far = inGap * smoothstep(.2, 1.9, max(max(open_.x > 0. ? behind.x : 0., open_.y > 0. ? behind.y : 0.), open_.z > 0. ? behind.z : 0.)) * smoothstep(0., .25, through);
  c = mix(c, shadow, clamp(.75 * smoothstep(.02, .08, under) + .8 * max(-relief, 0.), 0., .92) * (1. - level) * (1. - far));
  c = mix(c, vec3(1., .97, .86), .4 * max(relief, 0.));

  // The pale line where two sides meet, where that faces us.
  vec3 b = mix(abs(p), max(p * side, 0.), logo); float most = max(b.x, max(b.y, b.z)), second = b.x + b.y + b.z - most - min(b.x, min(b.y, b.z)), edge = (most - second) * .7071, soft = max(px, .012);
  // On the logo it is wider and brighter along the yellow, and reaches to the outline.
  bool above = b.y > min(b.x, b.z);
  float half_ = mix(LINE, above ? .0598 : .0424, logo), strong = mix(.82 * smoothstep(.12, .62, dot(n, front)), above ? .85 : .5, logo);
  c = mix(c, mix(vec3(1., .965, .8), above ? vec3(1., .965, .769) : vec3(1., .851, .627), logo), strong * (1. - smoothstep(half_ - soft, half_ + soft, edge)) * (1. - inGap) * (1. - through));

  // The further down a gap that goes through, the more of the page's white there is over it.
  a *= 1. - far;
  return vec4(c * a, a);
}

void main() {
  float px = 1. / at.z; int many = int(at.w);
  vec4 sum = vec4(0);
  for (int j = 0; j < many; j++) for (int i = 0; i < many; i++) sum += look((gl_FragCoord.xy - .5 + (vec2(i, j) + .5) / at.w - at.xy) * px, px / at.w);
  o = sum / (at.w * at.w);
}`;

/** What it takes to draw one: its middle on the canvas and half its size, in the canvas's own pixels, y down; `cut` is 0 for the logo and 1 with the words in it. */
type View = { x: number; y: number; half: number; turn: Turn; cut: number; looks?: number };
/** `plain` if it is only a picture of the logo, whatever it is asked for. */
export type WordCube = { draw: (view: View) => void; dispose: () => void; plain?: boolean };

const smooth = (a: number, b: number, v: number) => {
  const k = Math.min(Math.max((v - a) / (b - a), 0), 1);
  return k * k * (3 - 2 * k);
};

/** Throws where WebGL 2 isn't available. */
export async function createWordCube(canvas: HTMLCanvasElement): Promise<WordCube> {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("no WebGL 2");
  const picture = fetch(PICTURE).then(async (got) => {
    if (!got.ok) throw new Error(`${PICTURE}: ${got.status}`);
    return createImageBitmap(await got.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  });
  const [{ program, at }, image] = await Promise.all([builder(gl)(FRAGMENT), picture]);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, image);
  image.close();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.SCISSOR_TEST);

  return {
    draw({ x, y, half, turn: [qx, qy, qz, qw], cut, looks = 1 }) {
      const { width, height } = canvas;
      gl.scissor(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const right = [1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qz * qw), 2 * (qx * qz + qy * qw)];
      const up = [2 * (qx * qy + qz * qw), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qx * qw)];
      const front = [2 * (qx * qz - qy * qw), 2 * (qy * qz + qx * qw), 1 - 2 * (qx * qx + qy * qy)];
      // How far it reaches from its middle, each way.
      const [w, h] = [right, up].map((v) => (Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2])) * half * 1.02 + 2);
      const [left, foot] = [Math.max(Math.floor(x - w), 0), Math.max(Math.floor(height - y - h), 0)];
      gl.scissor(left, foot, Math.max(Math.min(Math.ceil(x + w), width) - left, 0), Math.max(Math.min(Math.ceil(height - y + h), height) - foot, 0));
      gl.viewport(0, 0, width, height);
      const facing = front.map(Math.abs);
      const off = facing.map((v) => (Math.acos(Math.min(v, 1)) * 180) / Math.PI);
      gl.uniform3fv(at("right"), right);
      gl.uniform3fv(at("up"), up);
      gl.uniform3fv(at("front"), front);
      gl.uniform4f(at("at"), x, height - y, half, looks);
      gl.uniform3fv(at("side"), front.map((v) => (v < 0 ? -1 : 1)));
      // A side is cut as it comes into view, so nothing of the others shows once one of them faces us.
      gl.uniform3fv(at("deep"), facing.map((v) => GAP * cut * smooth(0, 0.25, v)));
      const open = off.map((v) => cut * (1 - smooth(THROUGH, BLOCK, v)));
      gl.uniform3fv(at("open_"), open);
      // How many degrees it is off the logo's pose, or one that looks the same.
      const pose = [(facing[0] + facing[1] + facing[2]) * 0.57735, up[1] * Math.sign(front[1]) * 0.8165 + (Math.abs(up[0]) + Math.abs(up[2])) * 0.40825];
      const away = (Math.acos(Math.min(Math.max(Math.min(...pose), -1), 1)) * 180) / Math.PI;
      gl.uniform1f(at("logo"), (1 - cut) * (1 - smooth(2, 14, away)));
      gl.uniform1f(at("corner"), 0.38 - 0.24 * Math.max(...open));
      gl.uniform1f(at("bulge"), 1 - Math.max(...open));
      gl.uniform1f(at("level"), 1 - smooth(0.2, 5, Math.min(...off)));
      gl.uniform1f(at("only"), cut * (1 - smooth(0.1, 1.2, Math.min(...off))));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.getExtension("WEBGL_lose_context")?.loseContext(); // browsers cap how many contexts a page may hold
    },
  };
}

/** The logo itself, which neither turns nor opens, for where there is no WebGL. */
export async function createPlainCube(canvas: HTMLCanvasElement): Promise<WordCube> {
  const logo = new Image();
  logo.src = "/logo.svg";
  await logo.decode();
  const paper = canvas.getContext("2d");
  return {
    plain: true,
    draw({ x, y, half }) {
      const high = half * 3.116; // the cube is a little smaller than its picture
      paper?.clearRect(0, 0, canvas.width, canvas.height);
      paper?.drawImage(logo, x - high * 0.44, y - high / 2, high * 0.88, high);
    },
    dispose() {},
  };
}
