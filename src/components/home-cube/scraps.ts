import type { Kind, Make } from "./debris";
import { FOIL_LOOK, foilMaps } from "./foil";
import { LETTERING } from "./lettering";
import { HEAD } from "./material";
import { CELLS, CUT, IN_CELLS, PIECES } from "./scraps-cut";
import { ONTO, WEIGHT, chance, loose, placeOf, type Loose } from "./tumble";

/*
 * What is left of the foil balloon when it pops: crinkled silver scraps.
 *
 * The scraps are the balloon itself, torn along lines worked out ahead of time (scraps-cut.ts). In the
 * moment it bursts every one of them still is where it was, with the very folds and light it had. Then
 * the tear runs from where the cube hit to both ends, the air blows them apart, and they curl up,
 * crinkle, and come down the way thin foil does: the air holds them where they are broad and lets them
 * slip where they are thin, so they sway and tumble. Most fall behind the blocks and are gone. A few
 * from either end of the name are blown clear of them and come down on the empty page beside, spread
 * over it; they lie there for a while, and the cube ploughs through them.
 *
 * On the foil itself lengths are in the lettering's units, y down.
 */
const TUNING = {
  tear: 45000, // how fast the tear runs along the name, in lettering units a second
  fall: 330, // as fast as a scrap falls lying flat on the air
  slip: 0.045, // how much of that hold the air has on one that goes edge first
  up: 700, // how fast the pieces are blown up…
  out: 560, // …off the front and the back…
  push: 1300, // …and away from where it was hit, right there
  spin: 13,
  apart: 62, // how much room each has that comes down beside the blocks
  lie: 15, // seconds it lies there before it fades
};
const SPOTS = 9; // places on a scrap that feel the air and the floor
const FOLDS = 12; // creases in a scrap, from the big ones to the small ones
const LIES = 40; // in a scrap's row: the way it lies, as a direction
const MOST = 160; // no more than this many are ever about

// All there is to know about one scrap. Each has a stretch of one buffer with this in it.
const PIECE = `
layout(std140) uniform Piece {
  vec4 box;     // the box around it,
  vec4 lies;    // its middle, and which way it lies, as scraps-cut.ts has them
  vec4 where;   // its middle on the stage, and how many layout units go to a lettering unit
  vec4 spin;    // how it is turned
  vec4 bend;    // the line it curls about, how sharply it does, and how limp it is: 0 is still blown up
  vec4 more;    // which sheet (1 front, -1 back), its shade in the picture of the tears, how much it is twisted, how far its middle is off then
  vec4 state;   // how far over the tear it still reaches, how much of it is left when it fades, how much depth shows, and how far from above it is seen
  vec4 level;   // how high its creases are on the whole, and how that slopes: that is taken off again
  vec4 creases[${FOLDS}]; // folds, each: across which way (xy), where, and how steep
};`;
const SIZE = 8 * 4 + FOLDS * 4; // of that, in numbers

// Crumpled foil is flat between its creases, and every crease bends the ones that come after it. So
// the sheet is folded over again and again, and stands out a little further from each fold on.
const CREASED = `
// How far the crinkled foil stands out at a place, and how steeply that goes across and down.
vec3 creased(vec2 p, float soft) {
  vec2 px = vec2(1, 0), py = vec2(0, 1);
  vec3 sum = -vec3(level.x + dot(level.yz, p), level.yz);
  for (int i = 0; i < ${FOLDS}; i++) {
    vec4 c = creases[i];
    vec2 n = vec2(dot(px, c.xy), dot(py, c.xy));
    float s = dot(p, c.xy) - c.z;
    sum += c.w * vec3(abs(s), clamp(s / soft, -1., 1.) * n);
    if (s < 0.) {
      p -= 2. * s * c.xy;
      px -= 2. * n.x * c.xy;
      py -= 2. * n.y * c.xy;
    }
  }
  return sum;
}`;

const VERTEX = `#version 300 es
precision highp float;
in vec2 corner;
uniform sampler2D map;
uniform vec3 stage; // half its size, and how far away the eye is
out vec2 at, slope;
out vec3 across, down, spot;
${PIECE}
${FOIL_LOOK}
${CREASED}
float puffed(vec2 at) { float d = clamp(inside(textureLod(map, place(at), 2.).a), 0., 44.); return more.x * (.6 * sqrt(d * (88. - d)) + .5); }
vec3 turned(vec3 v) { return v + 2. * cross(spin.xyz, cross(spin.xyz, v) + spin.w * v); }
vec3 shaped(vec2 d, float full, float limp) {
  vec2 a = bend.xy;
  float t = dot(d, a), s = dot(d, vec2(-a.y, a.x)), k = bend.z, turn = k * s;
  vec2 q = abs(turn) < 1e-3 ? vec2(s, .5 * k * s * s) : vec2(sin(turn), 1. - cos(turn)) / k;
  q += limp * vec2(-sin(turn), cos(turn)) - vec2(0, more.w);
  float w = more.z * t;
  q = vec2(q.x * cos(w) - q.y * sin(w), q.x * sin(w) + q.y * cos(w));
  vec2 flat2 = a * t + vec2(-a.y, a.x) * q.x;
  return mix(vec3(d.x, -d.y, full), vec3(flat2.x, -flat2.y, q.y), bend.w);
}
void main() {
  vec2 l = mix(box.xy, box.zw, corner), d = vec2(l.x * lies.z - l.y * lies.w, l.x * lies.w + l.y * lies.z);
  at = lies.xy + d;
  float full = puffed(at), limp = creased(d, 1.).x * bend.w;
  slope = vec2(puffed(at + vec2(6, 0)) - puffed(at - vec2(6, 0)), puffed(at + vec2(0, 6)) - puffed(at - vec2(0, 6))) / 12.;
  vec3 p = shaped(d, full, limp);
  // The creases are left out of the directions here: every pixel works out its own.
  across = turned(shaped(d + vec2(3, 0), full + slope.x * 3., limp) - shaped(d - vec2(3, 0), full - slope.x * 3., limp)) / 6.;
  down = turned(shaped(d + vec2(0, 3), full + slope.y * 3., limp) - shaped(d - vec2(0, 3), full - slope.y * 3., limp)) / 6.;
  vec3 off = turned(p) * where.w;
  spot = where.xyz + off;
  float w = 1. - spot.z / stage.z * state.z;
  gl_Position = vec4((spot.xy - vec2(0, off.z * state.w)) / stage.xy, -(spot.z + 100.) / 1100. * w, w);
}`;

// The tears, once and for all: how much of every place belongs to a scrap of each of the four shades, softly from one
// to the next, and a little rougher than they are stored.
const TEARS = `#version 300 es
precision highp float;
uniform sampler2D stored;
out vec4 o;
vec2 rough(vec2 at) {
  vec2 i = floor(at), f = at - i;
  f *= f * (3. - 2. * f);
  vec4 a = fract(sin(dot(i, vec2(127.1, 311.7)) + vec4(0, 127.1, 311.7, 438.8)) * 43758.5453), b = fract(a * 57.31);
  return vec2(mix(mix(a.x, a.y, f.x), mix(a.z, a.w, f.x), f.y), mix(mix(b.x, b.y, f.x), mix(b.z, b.w, f.x), f.y)) - .5;
}
void main() {
  vec2 at = gl_FragCoord.xy / 2., f; // in specks of the stored picture
  at += 1.1 * rough(at / 3.2) + .7 * rough(at / 1.4 + 50.);
  ivec2 i = ivec2(floor(at));
  f = fract(at);
  vec3 x = vec3(.5 * (1. - f.x) * (1. - f.x), .75 - (f.x - .5) * (f.x - .5), .5 * f.x * f.x);
  vec3 y = vec3(.5 * (1. - f.y) * (1. - f.y), .75 - (f.y - .5) * (f.y - .5), .5 * f.y * f.y);
  o = vec4(0);
  for (int b = 0; b < 3; b++) for (int a = 0; a < 3; a++) o += x[a] * y[b] * step(abs(texelFetch(stored, i + ivec2(a, b) - 1, 0).r * 255. - vec4(50, 100, 150, 200)), vec4(20));
}`;

const FRAGMENT = `${HEAD}
uniform sampler2D map, specks, room, cut;
uniform bool soft; // draw only its soft edges
uniform int looks; // how many looks to take at each pixel
in vec2 at, slope;
in vec3 across, down, spot;
${PIECE}
${FOIL_LOOK}
${CREASED}
// How much of a place belongs to this scrap.
float mine(vec2 at) {
  return textureLod(cut, (at - vec2(${CUT.x}, ${CUT.y})) / vec2(${CUT.width * CUT.step}, ${CUT.height * CUT.step * 2}) + vec2(0, more.x > 0. ? 0. : .5), 0.)[int(more.y)];
}
void main() {
  vec2 dx = dFdx(at), dy = dFdy(at);
  float edge = inside(textureLod(map, place(at), 0.).a), own = mine(at);
  float in1 = edge / max(length(vec2(dFdx(edge), dFdy(edge))), .02), in2 = (own - state.x) / max(length(vec2(dFdx(own), dFdy(own))), .02);
  float rim = min(in1, in2), cover = clamp(rim + .5, 0., 1.); // how many pixels in from its edge
  // All that is solid comes first, then the soft edges over whatever is behind them.
  if (cover < .02 || (cover > .99) == soft) discard;
  vec3 t = normalize(across), b = normalize(down), away = more.x * normalize(cross(b, t));
  float within = away.z < 0. ? 1. : 0.; // it shows its inner side
  vec3 fold = creased(at - lies.xy, max(1.6, length(vec2(length(dx), length(dy))) * .6)) * bend.w;
  vec3 sum = vec3(0);
  for (int i = 0; i < looks; i++) {
    vec2 j = fract(vec2(.7549, .5698) * float(i) + .25) - .5;
    vec4 speck = textureLod(specks, place(at + dx * j.x + dy * j.y), 0.);
    vec2 lean = speck.xy * 2. - 1.;
    vec3 n = vec3(lean, sqrt(max(1. - dot(lean, lean), .0004)));
    // The way the light leaves it, first as seen on the balloon, then as that has turned since.
    vec2 s = slope * more.x;
    float c = (n.z - n.x * s.x + n.y * s.y) / (1. + dot(s, s));
    n = normalize(t * (n.x + c * s.x - c * more.x * fold.y) + b * (c * s.y - n.y - c * more.x * fold.z) + away * c);
    n = mix(n, -n, within);
    n.xy += within * bend.w * (j.yx * .18); // the inner side is duller
    // Far round to the side the room is one plain grey. Loose, it keeps mirroring the livelier middle.
    float r = length(n.xy), to = r < .52 ? r : .52 - (r - .52) * .85;
    n.xy *= mix(1., to / max(r, 1e-3), bend.w);
    n = normalize(vec3(n.xy, max(n.z, .03)));
    float light = mix(speck.z * speck.z * 4., 1., .45 * bend.w);
    vec3 seen = textureLod(room, n.xy * .5 + .5, 0.).rgb;
    seen *= seen * 8. * light;
    if (distance(spot.xy, cube.xy) < cube.w * 7.) {
      vec4 k = cubeSeen(spot, 2. * n.z * n - vec3(0, 0, 1), vec2(.28, .07));
      seen = mix(seen, k.rgb * .92, k.a);
    }
    sum += seen;
  }
  sum /= float(looks);
  sum = min(sum / (1. + max(sum - .7, 0.) * .55), 1.);
  // Torn off, its darks are deeper, and it is a touch darker, most at its very edge: even its lights stand out from the white page.
  sum = mix(sum, pow(sum, vec3(1.35)), bend.w) * (1. - bend.w * (.15 + .12 * within + .4 * (1. - smoothstep(.4, 1.8, rim))));
  o = vec4(shownAs(sum), 1.) * cover * state.y;
}`;

type Scrap = Loose & {
  row: number[];
  side: number;
  size: number; // how many layout units go to a lettering unit, and…
  shrunk: number; // …how much smaller it gets as it crumples
  curl: number;
  curls: number; // how fast
  rest: number;
  axis: [number, number];
  twist: number;
  limp: number;
  sag: number; // how far its middle is off when it is curled, for how sharply it is
  creases: Float32Array;
  level: [number, number, number]; // how high the creases are on the whole, and how that slopes
  drawn: [number, number, number, number]; // which part of the list of cells it is, all of it and its edges only
  high: Float64Array; // for each of its places: where it is on the sheet, how far the creases make it stand out, and how steeply
};

/** The same as in the shader: how far the creases make a place stand out, and how steeply. */
function creased(creases: Float32Array, x: number, y: number) {
  let [ax, ay, bx, by] = [1, 0, 0, 1];
  let [h, gx, gy] = [0, 0, 0];
  for (let i = 0; i < FOLDS; i++) {
    const [cx, cy, cz, cw] = creases.subarray(i * 4, i * 4 + 4);
    const [nx, ny] = [ax * cx + ay * cy, bx * cx + by * cy];
    const s = x * cx + y * cy - cz;
    h += cw * Math.abs(s);
    gx += cw * Math.sign(s) * nx;
    gy += cw * Math.sign(s) * ny;
    if (s >= 0) continue;
    x -= 2 * s * cx;
    y -= 2 * s * cy;
    ax -= 2 * nx * cx;
    ay -= 2 * nx * cy;
    bx -= 2 * ny * cx;
    by -= 2 * ny * cy;
  }
  return [h, gx, gy];
}

const ROWS = PIECES.map((row) => {
  const all = row.slice();
  [all[LIES], all[LIES + 1]] = [Math.cos(row[4]), Math.sin(row[4])];
  return all;
});

const sizeOf = (s: Scrap) => s.size * (1 - (1 - s.shrunk) * s.limp);
// Where a place on it is, seen from its middle, as curled and creased as it is right now.
const shaped = (s: Scrap, dx: number, dy: number, out: number, to: Float64Array, o: number) => {
  const [ax, ay] = s.axis;
  const t = dx * ax + dy * ay;
  const c = dy * ax - dx * ay;
  const turn = s.curl * c;
  const plain = Math.abs(turn) < 1e-3;
  const x = (plain ? c : Math.sin(turn) / s.curl) - out * Math.sin(turn);
  const z = (plain ? 0.5 * s.curl * c * c : (1 - Math.cos(turn)) / s.curl) + out * Math.cos(turn) - s.curl * s.sag;
  const w = s.twist * t;
  const u = x * Math.cos(w) - z * Math.sin(w);
  const size = sizeOf(s);
  to[o] = (ax * t - ay * u) * size;
  to[o + 1] = -(ay * t + ax * u) * size;
  to[o + 2] = (x * Math.sin(w) + z * Math.cos(w)) * s.limp * size;
};
const near = new Float64Array(6);
const settle = (s: Scrap) => {
  for (let i = 0; i < SPOTS; i++) {
    const h = i * 5;
    const o = i * 7;
    const [dx, dy, out] = [s.high[h], s.high[h + 1], s.high[h + 2] * s.limp];
    shaped(s, dx, dy, out, s.spots, o);
    shaped(s, dx, dy + 4, out + s.high[h + 4] * s.limp * 4, near, 0);
    shaped(s, dx + 4, dy, out + s.high[h + 3] * s.limp * 4, near, 3);
    for (let k = 0; k < 6; k++) near[k] -= s.spots[o + (k % 3)];
    const nx = near[1] * near[5] - near[2] * near[4];
    const ny = near[2] * near[3] - near[0] * near[5];
    const nz = near[0] * near[4] - near[1] * near[3];
    const l = Math.hypot(nx, ny, nz) || 1;
    s.spots[o + 3] = nx / l;
    s.spots[o + 4] = ny / l;
    s.spots[o + 5] = nz / l;
  }
};

/** Rejects if its pictures don't arrive. */
export const createScraps: Make = async (kit, tumble) => {
  const { gl } = kit;
  const [stored, tears, { program, at }, foil] = await Promise.all([kit.picture("/home-cube/scraps.webp"), kit.build(TEARS), kit.build(FRAGMENT, VERTEX), foilMaps(kit)]);
  gl.activeTexture(gl.TEXTURE5);
  gl.bindTexture(gl.TEXTURE_2D, stored);
  gl.useProgram(tears.program);
  gl.uniform1i(tears.at("stored"), 5);
  kit.paint(4, CUT.width * 2, CUT.height * 4);
  gl.deleteTexture(stored);
  gl.deleteProgram(tears.program);
  gl.useProgram(program);
  foil.show(at);
  gl.uniform1i(at("cut"), 4);
  const rows = kit.rows(program, SIZE, MOST);

  // One sheet of cells is laid over each scrap in turn, but only the cells that have any of it are drawn.
  const parts: [number, number, number, number][] = [];
  const corners: number[] = [];
  const cells: number[] = [];
  for (let j = 0; j <= CELLS; j++) for (let i = 0; i <= CELLS; i++) corners.push(i / CELLS, j / CELLS);
  for (const which of IN_CELLS) {
    const part = which.flatMap((bits) => {
      const from = cells.length;
      for (let j = 0; j < CELLS; j++) {
        const row = parseInt(bits.slice((j * CELLS) / 4, ((j + 1) * CELLS) / 4), 16);
        for (let i = 0, k = j * (CELLS + 1); i < CELLS; i++, k++) if ((row >> i) & 1) cells.push(k, k + 1, k + CELLS + 1, k + 1, k + CELLS + 2, k + CELLS + 1);
      }
      return [from * 2, cells.length - from];
    });
    parts.push(part as [number, number, number, number]);
  }
  const sheet = kit.mesh(new Float32Array(corners), [2], new Uint16Array(cells));

  const kind: Kind<Scrap> = {
    items: [],
    program,
    at,
    pop(burst) {
      const { x, y, nx, ny, force, now, size } = burst;
      const luck = chance(now);
      const { random, between, either } = luck;
      const pieces = ROWS.map((row, i): Scrap => {
        const [cx, cy, angle] = [row[2], row[3], row[4]];
        const [w, h] = [row[7] - row[5], row[8] - row[6]];
        const [dx, dy] = [cx - x, cy - y];
        const far = Math.hypot(dx, dy) || 1;
        const close = Math.exp(-far / 260) * TUNING.push * (0.5 + force * 0.5);
        const base = loose();
        const p = base.p;
        [p[0], p[1]] = placeOf(burst, cx, cy);
        p[3] = between(-260, 260) + (dx / far - nx * 0.4) * close;
        p[4] = TUNING.up * between(0.1, 1.3) + (0.5 - cy / LETTERING.height) * 700 + (ny * 0.4 - dy / far) * close * 0.6;
        p[5] = (row[0] ? -1 : 1) * TUNING.out * between(0.4, 1.3);
        p[9] = 1;
        for (let k = 10; k < 13; k++) p[k] = between(-1, 1) * TUNING.spin * Math.min(130 / Math.max(w, h), 1.6);
        const axis = angle + (random() < 0.6 ? between(0.9, 2.2) : between(-0.5, 0.5)); // most roll up end to end
        const length = Math.abs(Math.cos(axis - angle)) * h + Math.abs(Math.sin(axis - angle)) * w;
        const rest = (either() * between(1.3, 3.2)) / Math.max(length, 60);
        const creases = new Float32Array(FOLDS * 4);
        for (let k = 0; k < FOLDS; k++) {
          const way = between(0, 2 * Math.PI);
          const wide = Math.abs(Math.cos(way - angle)) * w + Math.abs(Math.sin(way - angle)) * h;
          creases.set([Math.cos(way), Math.sin(way), between(-0.42, 0.42) * wide, either() * (k < 4 ? between(0.2, 0.42) : between(0.1, 0.26))], k * 4);
        }
        const high = new Float64Array(SPOTS * 5);
        const spots = new Float64Array(SPOTS * 7);
        let [reach, sag] = [0, 0];
        const level: [number, number, number] = [0, 0, 0];
        for (let i = 0; i < SPOTS; i++) {
          const [a, b, share] = [row[10 + i * 3], row[11 + i * 3], row[12 + i * 3]];
          const [px, py] = [a * Math.cos(angle) - b * Math.sin(angle), a * Math.sin(angle) + b * Math.cos(angle)];
          const up = creased(creases, px, py);
          high.set([px, py, ...up], i * 5);
          spots[i * 7 + 6] = share;
          reach = Math.max(reach, Math.hypot(a, b));
          sag += 0.5 * share * (py * Math.cos(axis) - px * Math.sin(axis)) ** 2;
          up.forEach((v, k) => (level[k] += share * v));
        }
        // Level it, and make it as crumpled as the others.
        let rough = 0;
        for (let i = 0; i < SPOTS; i++) rough += spots[i * 7 + 6] * Math.hypot(high[i * 5 + 3] - level[1], high[i * 5 + 4] - level[2]) ** 2;
        const even = between(0.48, 0.68) / Math.max(Math.sqrt(rough), 0.1);
        for (let k = 0; k < FOLDS; k++) creases[k * 4 + 3] *= even;
        for (let i = 0; i < SPOTS; i++) {
          high[i * 5 + 2] = (high[i * 5 + 2] - level[0] - level[1] * high[i * 5] - level[2] * high[i * 5 + 1]) * even;
          for (const k of [1, 2]) high[i * 5 + 2 + k] = (high[i * 5 + 2 + k] - level[k]) * even;
        }
        level.forEach((v, k) => (level[k] = v * even));
        const shrunk = between(0.8, 0.96);
        const light = 3 / (size * shrunk) ** 2;
        return {
          ...base, row, side: row[0] ? -1 : 1, size, shrunk, at: now + far / TUNING.tear, lie: TUNING.lie + row[1] * 0.35,
          drifts: true, goalZ: between(-230, -120), hold: (WEIGHT / TUNING.fall ** 2) * between(0.7, 1.9), slip: TUNING.slip, bounce: 0.12, tame: 24,
          curl: 1e-4, curls: rest * between(20, 60), rest, axis: [Math.cos(axis), Math.sin(axis)], twist: between(-1, 1) * 0.0035, limp: 0, sag, creases, level, drawn: parts[i],
          lies: [row[LIES], row[LIES + 1]], light: [light / ((h / 2) ** 2 + 90), light / ((w / 2) ** 2 + 90), light / ((w / 2) ** 2 + (h / 2) ** 2)],
          high, spots, reach: reach * size * shrunk,
        };
      });
      // Neither the biggest nor the smallest come down on the empty page.
      const likely = (s: Scrap, end: number) => (s.p[0] * end) / 600 + between(0, 0.7) - (s.row[9] < 8000 ? 0.4 : s.row[9] > 26000 ? 0.4 : 0);
      tumble.scatter(pieces, luck, TUNING.apart, 10, likely, (s) => (s.p[3] += (s.goalX - s.p[0]) * between(2.2, 4.2)));
      kind.items = [...kind.items.slice(Math.max(kind.items.length + pieces.length - MOST, 0)), ...pieces];
    },
    shape(s, now) {
      s.limp = 1 - Math.exp(-(now - s.at) / 0.05);
      settle(s);
    },
    bump(s, down, spot) {
      s.curls += (down / 9000) * (spot % 2 ? 1 : -1);
    },
    // It springs in its curl.
    spring(s, lift, dt) {
      s.curls += (-(s.curl - s.rest) * 1500 - s.curls * 13) * dt + (lift / 90000) * Math.sign(s.rest);
      s.curl += s.curls * dt;
    },
    draw({ now, half, down }, soft) {
      const scraps = kind.items;
      if (!soft) {
        gl.uniform1i(at("looks"), down ? 4 : 2);
        scraps.sort((a, b) => a.p[2] - b.p[2]);
        scraps.forEach((s, i) => {
          const { row, p, fade } = s;
          const deep = Math.min(Math.max((now - s.at) / 0.12, 0), 1);
          rows.set(i, 0, [row[5], row[6], row[7], row[8], row[2], row[3], row[LIES], row[LIES + 1]]);
          rows.set(i, 8, [p[0], p[1], p[2], sizeOf(s), p[6], p[7], p[8], p[9]]);
          rows.set(i, 16, [s.axis[0], s.axis[1], s.curl, s.limp, s.side, row[1], s.twist, s.curl * s.sag]);
          rows.set(i, 24, [now > s.at ? 0.5 : 0.1, fade * fade * (3 - 2 * fade), deep, deep * ONTO * Math.min(Math.max(-p[1] / half.y, 0), 1), ...s.level]);
          rows.set(i, 32, s.creases);
        });
        rows.send(scraps.length);
      }
      // First all that is solid, from the front to the back, so what is covered costs nothing; then the soft edges
      // over that, from the back to the front.
      gl.uniform1i(at("soft"), +soft);
      gl.bindVertexArray(sheet);
      for (let k = 0; k < scraps.length; k++) {
        const i = soft ? k : scraps.length - 1 - k;
        const [from, many] = scraps[i].drawn.slice(+soft * 2);
        rows.use(i);
        gl.drawElements(gl.TRIANGLES, many, gl.UNSIGNED_SHORT, from);
      }
    },
  };
  kit.warmMesh(program, sheet, rows);
  return kind;
};
