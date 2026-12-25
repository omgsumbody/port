import { sound } from "@/components/sound/play";
import { createKit, parts } from "./material";
import { APART, EARS, STAR, SWITCH, ballAt, createRoll } from "./roll";
import { onPhone } from "./units";

/*
 * What the three case study blocks show: one soft cream floor that runs on behind all of them, the sign of a project
 * standing in each, and the one ball that goes between them. Signs and floor are smooth, soft vinyl: they don't turn
 * grey in the shade but warmer, and blush a little next to the ball.
 *
 * All three are painted on one canvas behind the blocks' names, each by a small program that follows the line of sight
 * of every pixel until it lands on something. Only blocks in which something moves are painted again.
 */

const SOFT = "#fff0dd"; // the signs, where the light falls on them
const FLOOR = ["#f8f5ef", "#fbecda"]; // off-white at a block's bottom left, running into cream at its top right
// The ball as it goes from yellow over amber to red: light, middle, deep.
const BALL = [
  ["#ffe36b", "#ffd934", "#f3b81f"],
  ["#fdc06a", "#fba531", "#e6801c"],
  ["#f87a50", "#f2542d", "#cc3a19"],
];

const VIEW = 66; // how far up the middle of the picture is
const UP = [0.913545, 0.406737]; // it is seen from a little above: how much of a height shows there, and of a depth
const BIG = 40; // the ball's radius
const REACH = 420; // no trace of the ball is left in a block whose middle is that far off
const FINEST = 2; // on a phone: more pixels than that to a CSS pixel nobody sees on something so soft, and they slow a swipe down

const THINGS = [
  // The switch: a pill with a hole that the ball just fits in.
  { at: SWITCH, middle: [0, 0, 0], half: [118, 66, 27], outline: "return abs(length(vec2(max(abs(p.x) - 52., 0.), p.y)) - 53.1) - 5.9;" },
  // The star: four arcs bent inwards, and round points.
  {
    at: STAR,
    middle: [0, 0, 0],
    half: [104, 104, 25],
    outline: `p = abs(p);
  if (p.x > p.y) p = p.yx;
  return p.y > 97. + p.x * .0205 ? distance(p, vec2(0, 97)) : 99.05 - distance(p, vec2(99.03));`,
  },
  // The rabbit's ears.
  {
    at: EARS,
    middle: [4.5, 78, 0],
    half: [60.5, 89, 15],
    outline: `vec2 a = p - vec2(-28, 10), b = p - vec2(28, 10), up = vec2(-7, 136), over = vec2(16, 128);
  return min(distance(a, up * clamp(dot(a, up) / dot(up, up), 0., 1.)), distance(b, over * clamp(dot(b, over) / dot(over, over), 0., 1.))) - 14.;`,
  },
];

const program = ({ middle, half, outline }: (typeof THINGS)[number]) => /* glsl */ `#version 300 es
precision highp float;
uniform vec4 box;      // the block on the canvas, in screen pixels: its middle, and half its size
uniform vec2 fine;     // how many page units go to a screen pixel, and how round the block's corners are, in pixels
uniform mat3 turn;     // from the page's directions to the thing's own
uniform vec3 foot;     // where it stands and leans from, seen from the middle of the block
uniform float raised;  // how far up its own middle is from there
uniform vec3 ball;
uniform vec3 tones[3]; // the ball's
uniform vec3 soft, ground[2];
uniform int shows;     // everything (0), all but the ball itself (1), or that on its own (2)
out vec4 o;

const vec3 EYE = vec3(0., ${UP[1]}, ${UP[0]}), UP = vec3(0., ${UP[0]}, ${-UP[1]});
const vec3 LAMP = normalize(vec3(-.42, .78, .47)); // up on the left, large and close, so nothing has a hard edge
const float WIDE = .15; // how large
const float ROUND = 7., BIG = ${BIG}.; // how round the thing's edges are, and the ball
const vec3 MIDDLE = vec3(${middle}), HALF = vec3(${half});

// The thing as it is seen from the front, all its edges pulled in by how round they are…
float outline(vec2 p) {
  ${outline}
}
// …and how far a place is from it, in its own space.
float solid(vec3 p) {
  vec2 w = vec2(outline(p.xy), abs(p.z) - HALF.z + ROUND);
  return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - ROUND;
}
vec3 own(vec3 p) { return turn * (p - foot) - vec3(0, raised, 0); }

// Where a line goes into the box around the thing, made that much larger, and where out of it again.
vec2 through(vec3 from, vec3 way, float more) {
  vec3 k = 1. / way, n = k * (from - MIDDLE), w = abs(k) * (HALF + more);
  return vec2(max(max(-n.x - w.x, -n.y - w.y), -n.z - w.z), min(min(-n.x + w.x, -n.y + w.y), -n.z + w.z));
}

// How much of the lamp can be seen from a place, past the thing…
float past(vec3 at) {
  vec3 way = turn * LAMP;
  vec2 span = through(at, way, 24.);
  float t = max(span.x, 1.5), least = 1.;
  for (int i = 0; i < 30 && t < span.y && least > -1.; i++) {
    float h = solid(at + way * t);
    least = min(least, h / (WIDE * t));
    t += clamp(h * .7, 2.5, 18.);
  }
  least = clamp(least, -1., 1.);
  return .25 * (1. + least) * (1. + least) * (2. - least);
}
// …and past the ball.
float pastBall(vec3 p) {
  vec3 to = ball - p;
  float along = dot(to, LAMP), miss = length(to - LAMP * along);
  if (along <= 0.) return 1.;
  return smoothstep(BIG - WIDE * along, BIG + WIDE * along, miss);
}
// How open it is around a place, 0 to 1: the thing and the floor close it in.
float open(vec3 at, vec3 n, float high, float rise) {
  float shut = 0., share = .34;
  for (float d = 5.; d < 80.; d *= 2.4) {
    shut += share * clamp(1. - min(solid(at + n * d), high + rise * d) / d, 0., 1.);
    share *= .74;
  }
  return 1. - shut;
}

vec3 shownAs(vec3 light) { return mix(light * 12.92, 1.055 * pow(max(light, 0.), vec3(1. / 2.4)) - .055, step(.0031308, light)); }

// The ball from a place: how much of what that sees it takes up, and how much light it sends there.
vec2 near(vec3 p, vec3 n) {
  vec3 to = ball - p;
  float far = max(length(to), BIG);
  to /= far;
  float seen = max(dot(n, to) * .8 + .2, 0.) * BIG * BIG / (far * far);
  return vec2(seen, seen * (.62 - .38 * dot(to, LAMP)));
}

// The lamp is close, so its light gets weaker away from it.
float strength(vec3 p) {
  float k = dot(p - vec3(0, 60, 0), LAMP) * .0008;
  return 1. + k / (1. + 2. * abs(k) + 5. * max(k, 0.));
}

// Soft vinyl at a place, lit: "touch" is less where something stands on it, "lamp" is how much of the lamp gets that far.
vec3 cream(vec3 p, vec3 at, vec3 n, vec3 its, vec3 tone, float touch, float lamp) {
  float sun = clamp((dot(n, LAMP) + .16) / 1.16, 0., 1.) * past(at + its * 2.) * pastBall(p) * lamp;
  vec2 by = near(p, n);
  float sky = mix(.84, 1., .5 + .5 * n.y) * mix(mix(.34, .62, clamp(-n.y * 1.6, 0., 1.)), 1., open(at, its, p.y, n.y) * (1. - .85 * by.x)) * lamp;
  float level = (.36 * sun + .675 * sky) * touch;
  // Nothing gets brighter than a page can show.
  if (level > .86) level = .86 + .14 * (1. - exp((.86 - level) / .14));
  return tone * pow(vec3(level), vec3(1., 1.24, 1.45)) + soft * tones[1] * by.y * .5;
}
// Off-white at the block's bottom left, cream at its top right, and exactly that wherever nothing shades it.
vec3 floorAt(vec2 xz, vec2 place) {
  vec3 p = vec3(xz.x, 0, xz.y), at = own(p);
  vec3 tone = mix(ground[0], ground[1], clamp(.5 + .25 * (place.x + place.y), 0., 1.)) / pow(vec3(.9341), vec3(1., 1.24, 1.45));
  return cream(p, at, vec3(0, 1, 0), turn * vec3(0, 1, 0), tone, mix(.62, 1., smoothstep(-2., 9., solid(at))), 1.);
}
vec3 thingAt(vec3 at) {
  // Taken over a few units, so light rolls over the edges and they look as soft as they are.
  const vec2 e = vec2(3.2, -3.2);
  vec3 its = normalize(e.xyy * solid(at + e.xyy) + e.yyx * solid(at + e.yyx) + e.yxy * solid(at + e.yxy) + e.xxx * solid(at + e.xxx));
  vec3 p = (at + vec3(0, raised, 0)) * turn + foot;
  return cream(p, at, its * turn, its, soft, 1., strength(p - vec3(foot.x, 0, foot.z)));
}
// The ball is as matt as the signs are: no lamp mirrored in it, only a wide, dim sheen.
vec3 ballAt(vec3 p) {
  vec3 n = normalize(p - ball), at = own(p);
  float shade = shows == 2 ? 1. : mix(.72, 1., past(at)), sun = max(dot(n, LAMP), 0.) * shade;
  float sky = mix(.55, 1., .5 + .5 * n.y) * mix(.62, 1., smoothstep(0., 34., p.y + 10. * n.y));
  float level = .66 * sun + .46 * sky;
  vec3 c = mix(tones[2] * mix(.62, 1., smoothstep(.12, .42, level)), tones[1], smoothstep(.32, .72, level));
  c = mix(c, tones[0], .75 * smoothstep(.78, 1.12, level));
  return c + .045 * pow(max(dot(n, normalize(LAMP + EYE)), 0.), 8.) * shade;
}

void main() {
  vec2 from = gl_FragCoord.xy - box.xy, c = abs(from) - box.zw + fine.y;
  float inside = clamp(.5 - (length(max(c, 0.)) + min(max(c.x, c.y), 0.) - fine.y), 0., 1.);
  if (inside <= 0.) { o = vec4(0); return; }
  vec2 q = from * fine.x + vec2(0, ${VIEW});
  vec3 eye = vec3(q.x, 0, 0) + q.y * UP;
  float floorT = eye.y / EYE.y; // how far down the line of sight the floor is

  // The thing: where the line lands on it, and an edge of it that the line only just misses, which takes up part of the pixel.
  vec3 start = own(eye), way = -(turn * EYE);
  vec2 span = through(start, way, fine.x);
  float hit = 1e5, graze = 1e5, part = 0.;
  if (span.x < span.y) {
    float t = span.x, least = 1e5, at = t;
    for (int i = 0; i < 56 && t < span.y; i++) {
      float h = solid(start + way * t);
      if (h < .04) { hit = t; break; }
      if (h < least) { least = h; at = t; }
      else if (part == 0. && least < fine.x && h > least + fine.x) { part = 1. - least / fine.x; graze = at; least = 1e5; }
      t += max(h * .96, .05);
    }
    if (hit > 1e4 && part == 0. && least < fine.x) { part = 1. - least / fine.x; graze = at; }
  }
  float land = min(hit, floorT);
  vec3 colour = hit < floorT ? thingAt(start + way * hit) : floorAt((eye - EYE * floorT).xz, from / box.zw);

  // The ball.
  vec3 to = ball - eye;
  float along = -dot(to, EYE), miss = length(to + EYE * along);
  float cover = clamp((BIG - miss) / fine.x + .5, 0., 1.);
  float front = along - sqrt(max(BIG * BIG - miss * miss, 0.));
  if (shows == 2) { o = vec4(shownAs(ballAt(eye - EYE * front)) * cover, cover); return; }
  if (front > land || shows == 1) cover = 0.;
  vec3 edge = part > 0. && graze < land ? thingAt(start + way * graze) : vec3(0);
  if (graze > land) part = 0.;
  if (graze > front) colour = mix(colour, edge, part);
  if (cover > 0.) colour = mix(colour, ballAt(eye - EYE * front), cover);
  if (graze <= front) colour = mix(colour, edge, part);

  // A trace of grain, or the soft shades would show steps.
  vec3 mixed = fract(gl_FragCoord.xyx * .1031);
  mixed += dot(mixed, mixed.yzx + 33.33);
  float grain = fract((mixed.x + mixed.y) * mixed.z) - .5;
  o = vec4((shownAs(colour) + grain / 255.) * inside, inside);
}`;

const light = (colour: string) => parts(colour).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const TONES = BALL.map((shades) => shades.map(light));
/** The ball's three shades where it is: yellow in the first block, amber at the star, red at the rabbit. */
const tonesAt = (x: number) => {
  const k = Math.min(Math.max(x < 0 ? (x + 383) / 383 : 1 + x / 383, 0), 2);
  const i = Math.min(Math.floor(k), 1);
  return TONES[i].flatMap((shade, s) => shade.map((v, c) => v + (TONES[i + 1][s][c] - v) * (k - i)));
};

type Box = { left: number; top: number; width: number; height: number };
type Place = { x: number; y: number; w: number; h: number };
export type Blocks = ReturnType<typeof createBlocks>;

/** Throws where WebGL 2 isn't available. */
export function createBlocks(canvas: HTMLCanvasElement) {
  // It keeps what was painted, so a block in which nothing moves can be left alone.
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("no WebGL 2");
  const kit = createKit(gl);
  const roll = createRoll();
  let made: { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null }[] | null = null;
  const ready = Promise.all(THINGS.map((thing) => kit.build(program(thing)))).then((all) => {
    all.forEach(kit.warm);
    made = all;
  });

  let boxes: Place[] = []; // each block's middle and half its size on the canvas, in screen pixels
  let corner = 0;
  let from = { left: 0, top: 0, pixels: 1 }; // where the canvas is on the stage, and how many screen pixels go to a CSS pixel
  const shown = THINGS.map(() => ""); // how each block was last painted
  let lifted = false; // the ball is somewhere else: an open block has it (Popup.tsx)
  let idle = 0;

  /** Paint what a block shows at a place on the canvas, where a page unit is as big as it is in the blocks. */
  const paint = (i: number, { x, y, w, h }: Place, ball: number[], shows = 0) => {
    const { program, at } = made![i];
    const { x: across, y: up, z: deep, faces } = THINGS[i].at;
    const [lean, face] = [roll.lean(i), i === 1 ? roll.turn : faces];
    const [cl, sl, cf, sf] = [Math.cos(lean), Math.sin(lean), Math.cos(face), Math.sin(face)];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.uniform4f(at("box"), x, y, w, h);
    gl.uniform2f(at("fine"), 349 / (boxes[i].w * 2), corner);
    // It leans in the picture's plane first, and is turned after that.
    // prettier-ignore
    gl.uniformMatrix3fv(at("turn"), true, [
      cf * cl, cf * sl, -sf,
      -sl, cl, 0,
      sf * cl, sf * sl, cf,
    ]);
    gl.uniform3f(at("foot"), across, 0, deep);
    gl.uniform1f(at("raised"), up);
    gl.uniform3fv(at("ball"), ball);
    gl.uniform3fv(at("tones"), tonesAt(ballAt(roll.along).x));
    gl.uniform3fv(at("soft"), light(SOFT));
    gl.uniform3fv(at("ground"), FLOOR.flatMap(light));
    gl.uniform1i(at("shows"), shows);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  /** Copy a part of the canvas, its middle and half its size, onto one of its own. */
  const copy = ({ x, y, w, h }: Place, onto: HTMLCanvasElement) => {
    onto.width = Math.ceil(w * 2);
    onto.height = Math.ceil(h * 2);
    onto.getContext("2d")?.drawImage(canvas, x - w, canvas.height - y - h, w * 2, h * 2, 0, 0, onto.width, onto.height);
  };

  return {
    ready,
    /** Point at a block, or at none (-1). */
    point: roll.point,
    skip: () => roll.skip(),
    /** Put the canvas behind the names, on whole screen pixels. The boxes are the blocks', on the stage, and `round` their corners. */
    resize(at: Box[], round: number) {
      const pixels = Math.min(window.devicePixelRatio || 1, onPhone() ? FINEST : Infinity);
      const left = Math.floor(Math.min(...at.map((b) => b.left)) * pixels) / pixels;
      const top = Math.floor(Math.min(...at.map((b) => b.top)) * pixels) / pixels;
      const width = Math.ceil((Math.max(...at.map((b) => b.left + b.width)) - left) * pixels);
      const height = Math.ceil((Math.max(...at.map((b) => b.top + b.height)) - top) * pixels);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      canvas.style.width = `${width / pixels}px`;
      canvas.style.height = `${height / pixels}px`;
      canvas.style.transform = `translate(${left}px, ${top}px)`;
      from = { left, top, pixels };
      boxes = at.map((b) => ({ x: (b.left - left + b.width / 2) * pixels, y: height - (b.top - top + b.height / 2) * pixels, w: (b.width / 2) * pixels, h: (b.height / 2) * pixels }));
      corner = round * pixels;
      shown.fill("");
    },
    step(dt: number) {
      roll.step(dt);
      if (!roll.still) sound.roll(roll.speed, roll.along);
    },
    draw() {
      if (!made || !boxes.length) return;
      const { x, y, z } = ballAt(roll.along);
      let painted = false;
      gl.enable(gl.SCISSOR_TEST);
      made.forEach((_, i) => {
        const middle = (i - 1) * APART;
        const ball = Math.abs(x - middle) < REACH ? [x - middle, y, z] : [1e4, y, z];
        const now = [...ball, roll.lean(i), i === 1 ? roll.turn : 0, +lifted].map((v) => v.toFixed(4)).join();
        if (now === shown[i]) return;
        shown[i] = now;
        painted = true;
        const { x: bx, y: by, w, h } = boxes[i];
        gl.scissor(Math.floor(bx - w), Math.floor(by - h), Math.ceil(w * 2) + 1, Math.ceil(h * 2) + 1);
        paint(i, boxes[i], ball, +lifted);
      });
      // A canvas that has stopped drawing can take the browser a quarter of a second to get going again (skin.ts), and that
      // would be right as a block is pointed at. So one empty pixel between two blocks goes on being painted.
      if (!painted && idle++ % 3 === 0) {
        gl.scissor(Math.round((boxes[0].x + boxes[1].x) / 2), 0, 1, 1);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.disable(gl.SCISSOR_TEST);
    },
    /**
     * A block opens: a picture of the ball on its own, with an edge of 4% of its size around it, one of the block without it,
     * and where the ball is on the stage, its middle and radius in CSS pixels. Until it is put back only its shadow is left
     * in the blocks. Null while nothing can be painted yet.
     */
    lift(i: number, ball: HTMLCanvasElement, block: HTMLCanvasElement) {
      if (!made || !boxes.length || gl.isContextLost()) return null;
      const { x, y, z } = ballAt(roll.along);
      const scale = (boxes[1].w * 2) / 349; // screen pixels to a page unit
      const [across, up, r] = [x * scale, (UP[0] * y - UP[1] * z - VIEW) * scale, BIG * scale];
      const half = r * 1.08;
      const side = Math.ceil(half) * 2;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, side, side);
      const near = Math.min(Math.max(Math.round(x / APART) + 1, 0), 2);
      const beside = x - (near - 1) * APART;
      paint(near, { x: side / 2 - beside * scale, y: side / 2 - up, w: 1e5, h: 1e5 }, [beside, y, z], 2);
      copy({ x: side / 2, y: side / 2, w: half, h: half }, ball);
      lifted = true;
      shown[i] = "";
      this.draw();
      copy(boxes[i], block);
      return { x: from.left + (boxes[1].x + across) / from.pixels, y: from.top + (canvas.height - boxes[1].y - up) / from.pixels, r: r / from.pixels };
    },
    putBack() {
      lifted = false;
      this.draw();
    },
    dispose() {
      if (!gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
