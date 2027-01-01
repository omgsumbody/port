import type { Kind, Make } from "./debris";
import { UNRAVELS, WOOL } from "./knit";
import { PEN } from "./pen";
import { ONTO, WEIGHT, chance, loose, placeOf, type Loose } from "./tumble";

/*
 * What is left of the knitted name when it unravels: loose loops of wool. The rows come undone from where it was hit
 * out to both ends (skin.ts); what they were made of whips off, still crinkled from the stitches, and falls in loops.
 *
 * Each strand is a run of points. They start where their rows are, one at each turn, and each is let go as its row
 * comes undone. From then on it is drawn, softly, to its place in a tangle of loops, and that tangle falls and lands
 * the way everything else does (tumble.ts). So the wool lags, sways and flops, and still ends up in handsome loops.
 */
const TUNING = {
  stretch: 262, // how much of the writing goes into a strand, in lettering units
  loop: 70, // about how wide its loops are, from the middle out
  thick: 6.4, // half the wool's own thickness
  fall: 640, // as fast as a tangle falls lying flat on the air
  apart: 104,
};
const POINTS = 72;
const MOST = 84; // strands
const STEPS = 10; // between two points, to make it smooth

const VERTEX = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 corner; // how far on from one point to the next, and which edge
uniform sampler2D points; // a strand to a row: its points, let go or not, and two more with what else there is to know
uniform vec3 stage;
uniform float fine; // layout units to a screen pixel
out float u, on, wide;
out vec2 side;
flat out vec2 is; // how much of it is left when it fades, how light it is
vec4 point(int strand, int k) { return texelFetch(points, ivec2(clamp(k, 0, ${POINTS - 1}), strand), 0); }
void main() {
  int strand = gl_InstanceID / ${POINTS - 1}, k = gl_InstanceID % ${POINTS - 1};
  vec4 a = point(strand, k - 1), b = point(strand, k), c = point(strand, k + 1), d = point(strand, k + 2);
  vec4 own = texelFetch(points, ivec2(${POINTS}, strand), 0), more = texelFetch(points, ivec2(${POINTS + 1}, strand), 0);
  gl_Position = vec4(2, 2, 2, 1);
  if (b.w + c.w < .5 || own.x <= 0.) return; // still knitted
  float t = corner.x, t2 = t * t, t3 = t2 * t;
  vec3 p = .5 * (2. * b.xyz + (c.xyz - a.xyz) * t + (2. * a.xyz - 5. * b.xyz + 4. * c.xyz - d.xyz) * t2 + (3. * (b.xyz - c.xyz) + d.xyz - a.xyz) * t3);
  vec3 way = .5 * ((c.xyz - a.xyz) + 2. * (2. * a.xyz - 5. * b.xyz + 4. * c.xyz - d.xyz) * t + 3. * (3. * (b.xyz - c.xyz) + d.xyz - a.xyz) * t2);
  vec2 go = way.xy - vec2(0, way.z * own.z);
  side = vec2(-go.y, go.x) / max(length(go), 1e-3);
  on = float(k) + t;
  float far = 1. - p.z / stage.z * own.y;
  wide = more.x / far / fine; // half its thickness in pixels
  u = corner.y * (wide + 1.) / wide;
  // Wool that was knitted stays crinkled.
  vec2 at = p.xy - vec2(0, (p.z - own.w) * own.z) + side * (more.x * u + more.z * sin(6.2832 * 1.5 * on + 2.4 * sin(on * .9)) * (.55 + .45 * sin(on * .43 + 1.)));
  is = vec2(own.x, more.y);
  gl_Position = vec4(at / stage.xy, -(p.z + 100.) / 1100. * far, far);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform bool soft;
in float u, on, wide;
in vec2 side;
flat in vec2 is;
out vec4 o;
${WOOL}
void main() {
  float ply = on * 2.5 + asin(clamp(u, -1., 1.)) * .32, thread = fract(ply) - .5; // two threads wound round each other
  float round1 = sqrt(max(1. - 4. * thread * thread, 0.)), hairs = fract(sin(floor(on * 38.) * 12.9898 + floor(u * 3.) * 78.233) * 43758.5453);
  float cover = clamp((1. - abs(u) - .1 * hairs) * wide + .5, 0., 1.);
  if (cover < .02 || (cover > .98) == soft) discard;
  vec3 n = vec3(side * u, sqrt(max(1. - u * u, 0.)));
  float lit = max(dot(n, vec3(-.46, .6, .655)), 0.) * .95 + .2;
  lit *= mix(.38, 1., round1) * (.86 + .28 * hairs) * is.y;
  vec3 c = wool(lit, u * u * .6 + .1);
  o = vec4(mix(12.92 * c, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.) * cover * is.x;
}`;

type Strand = Loose & {
  size: number;
  points: Float64Array; // where each is and how fast it goes
  free: Float64Array; // when each is let go
  rest: Float64Array; // its place in the tangle
  kick: Float64Array; // which way it whips off
  last: number;
  shade: number;
};

export const createYarn: Make = async (kit, tumble) => {
  const { gl } = kit;
  const { program, at } = await kit.build(FRAGMENT, VERTEX);
  const all = new Float32Array((POINTS + 2) * 4 * MOST);
  gl.activeTexture(gl.TEXTURE5);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const which of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, which, gl.NEAREST);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, POINTS + 2, MOST);
  gl.useProgram(program);
  gl.uniform1i(at("points"), 5);
  const corners = Array.from({ length: STEPS + 1 }, (_, i) => [i / STEPS, -1, i / STEPS, 1]).flat();
  const cells = Array.from({ length: STEPS }, (_, i) => [0, 1, 2, 1, 3, 2].map((k) => i * 2 + k)).flat();
  const sheet = kit.mesh(new Float32Array(corners), [2], new Uint16Array(cells));
  kit.warmMesh(program, sheet);

  // The writing in stretches, each as rows from one side of the stroke to the other: x, y at every turn, and the middle of that row.
  const strands = PEN.flatMap((line) => {
    const spots = Array.from({ length: line.length / 3 }, (_, i) => line.slice(i * 3, i * 3 + 3));
    const many = Math.max(1, Math.round((spots.length * 24) / TUNING.stretch));
    return Array.from({ length: many }, (_, n) =>
      Array.from({ length: POINTS }, (_, k) => {
        const f = ((n + k / (POINTS - 1)) / many) * (spots.length - 1);
        const i = Math.min(Math.floor(f), spots.length - 2);
        const [a, b] = [spots[i], spots[i + 1]];
        const [x, y, w] = a.map((v, j) => v + (b[j] - v) * (f - i));
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const out = (k % 2 ? 1 : -1) * w * 0.84;
        return { x: x - ((b[1] - a[1]) / l) * out, y: y + ((b[0] - a[0]) / l) * out, cx: x, cy: y };
      }),
    );
  });

  const kind: Kind<Strand> = {
    items: [],
    program,
    at,
    pop(burst) {
      const luck = chance(burst.now);
      const { between, either } = luck;
      const pieces = strands.map((rows): Strand => {
        const base = loose();
        const { size } = burst;
        const [points, free, rest, kick] = [new Float64Array(POINTS * 6), new Float64Array(POINTS), new Float64Array(POINTS * 3), new Float64Array(POINTS * 3)];
        const middle = [0, 0];
        rows.forEach(({ x, y, cx, cy }, k) => {
          const [px, py] = placeOf(burst, x, y);
          const [mx, my] = placeOf(burst, cx, cy);
          points.set([px, py, 0], k * 6);
          free[k] = burst.now + Math.hypot(cx - burst.x, cy - burst.y) / UNRAVELS;
          const fast = between(4, 13);
          kick.set([(px - mx) * fast + between(-120, 120), (py - my) * fast + between(0, 320), between(-60, 520)], k * 3);
          middle[0] += px / POINTS;
          middle[1] += py / POINTS;
        });
        // A tangle: round and round, never the same way twice, wandering a little, with both ends trailing off.
        const loops = between(2.2, 3.3) * either();
        const [a1, a2, a3, flat, lean] = [between(0, 6.28), between(0, 6.28), between(0, 6.28), between(0.55, 0.9), between(0, 3.14)];
        const [wx, wy] = [between(38, 92) * either(), between(-40, 40)];
        const far = (t: number) => TUNING.loop * (0.86 + 0.36 * Math.sin(t * 8 + a1) + 0.2 * Math.sin(t * 19 + a2) + 1.1 * Math.max(0, 0.12 - t) * 5 + 1.1 * Math.max(0, t - 0.9) * 6);
        const sum = [0, 0, 0];
        for (let k = 0; k < POINTS; k++) {
          const t = k / (POINTS - 1);
          const turn = 2 * Math.PI * loops * t + 0.8 * Math.sin(t * 9 + a3) + a1;
          const [x, y] = [Math.cos(turn) * far(t), Math.sin(turn) * far(t) * flat];
          const where = [x * Math.cos(lean) - y * Math.sin(lean) + wx * (t - 0.5) * 2, x * Math.sin(lean) + y * Math.cos(lean) + wy * (t - 0.5) * 2, 34 * Math.sin(turn * 0.63 + a2) + 14 * Math.sin(t * 23)];
          where.forEach((v, j) => {
            rest[k * 3 + j] = v * size;
            sum[j] += (v * size) / POINTS;
          });
        }
        let [reach, xx, yy] = [0, 0, 0];
        for (let k = 0; k < POINTS; k++) {
          for (let j = 0; j < 3; j++) rest[k * 3 + j] -= sum[j];
          const [x, y] = [rest[k * 3], rest[k * 3 + 1]];
          reach = Math.max(reach, Math.hypot(x, y));
          xx += (x * x) / POINTS;
          yy += (y * y) / POINTS;
        }
        const n = 12;
        const spots = new Float64Array(n * 7);
        for (let i = 0; i < n; i++) {
          const k = Math.round(((i + 0.5) / n) * (POINTS - 1)) * 3;
          spots.set([rest[k], rest[k + 1], rest[k + 2] * 0.2 + (i % 2 ? 1 : -1) * TUNING.thick * size, 0, 0, 1, 1 / n], i * 7);
        }
        base.p.set([middle[0], middle[1], between(20, 60), between(-220, 220), between(40, 420), between(-120, 200), 0, 0, 0, 1, between(-3, 3), between(-3, 3), between(-2.5, 2.5)]);
        return {
          ...base, size, points, free, rest, kick, last: burst.now, shade: between(0.9, 1.12), at: Math.min(...free), drifts: true,
          spots, reach, lies: [1, 0], light: [1 / (yy + 40), 1 / (xx + 40), 1 / (xx + yy)],
          hold: (WEIGHT / TUNING.fall ** 2) * between(0.8, 1.5), slip: 0.3, bounce: 0.06, tame: 26, goalZ: between(-230, -70), lie: between(13, 15.5),
        };
      });
      tumble.scatter(pieces, luck, TUNING.apart, 6, (s, end) => (s.p[0] * end) / 600 + between(0, 0.55), (s) => (s.p[3] += (s.goalX - s.p[0]) * between(0.7, 1.5)));
      for (const s of pieces) if (!s.beside) [s.goalX, s.goalZ, s.lie, s.fades] = [tumble.behind(s.goalX, s.reach), between(-400, -350), 0.1, 0.4];
      kind.items = [...kind.items, ...pieces].slice(-MOST);
    },
    /** The points go to where the tangle is by now, each a little behind it, and pull at the ones next to them. */
    shape(s, now) {
      const { p, points: q, free, rest, kick, size } = s;
      const [x, y, z, w] = [p[6], p[7], p[8], p[9]];
      const steps = Math.min(Math.ceil((now - s.last) * 240), 14);
      const dt = (now - s.last) / Math.max(steps, 1);
      s.last = now;
      const floor = tumble.floor + TUNING.thick * size * 0.6;
      const calm = Math.min(s.touched * 2.5, 1);
      let off = 0;
      for (let n = 0; n < steps; n++) {
        for (let k = 0; k < POINTS; k++) {
          const age = now - free[k];
          if (age < 0) continue;
          const o = k * 6;
          if (q[o + 3] === 0 && q[o + 4] === 0) for (let j = 0; j < 3; j++) q[o + 3 + j] = kick[k * 3 + j];
          const [a, b, c] = [rest[k * 3], rest[k * 3 + 1], rest[k * 3 + 2] * (1 - 0.8 * calm)]; // down there it goes flat
          const [tx, ty, tz] = [2 * (y * c - z * b), 2 * (z * a - x * c), 2 * (x * b - y * a)];
          const to = [p[0] + a + w * tx + y * tz - z * ty, p[1] + b + w * ty + z * tx - x * tz, p[2] + c + w * tz + x * ty - y * tx];
          const grip = 45 + 420 * Math.min(age / 0.7, 1) ** 2 + 1500 * calm;
          const damp = 2.2 * Math.sqrt(grip) * (0.5 + 0.4 * calm);
          const [before, after] = [Math.max(k - 1, 0) * 6, Math.min(k + 1, POINTS - 1) * 6];
          for (let j = 0; j < 3; j++) {
            const slack = (q[before + j] + q[after + j]) / 2 - q[o + j]; // it won't bend sharply
            q[o + 3 + j] += ((to[j] - q[o + j]) * grip + slack * 900 * (1 - calm) - (q[o + 3 + j] - p[3 + j]) * damp) * dt;
          }
          for (let j = 0; j < 3; j++) q[o + j] += q[o + 3 + j] * dt;
          if (q[o + 1] < floor) [q[o + 1], q[o + 4]] = [floor, Math.max(q[o + 4], 1e-3)];
          if (n === steps - 1) off = Math.max(off, Math.abs(to[0] - q[o]) + Math.abs(to[2] - q[o + 2]));
        }
      }
      if (off > 2.5) s.mark[7] = now; // it can't rest yet
    },
    draw({ now, half, fine }, soft) {
      const items = kind.items;
      if (!items.length) return;
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (!soft) {
        items.sort((a, b) => a.p[2] - b.p[2]);
        items.forEach((s, i) => {
          let o = i * (POINTS + 2) * 4;
          for (let k = 0; k < POINTS; k++, o += 4) {
            all[o] = s.points[k * 6];
            all[o + 1] = s.points[k * 6 + 1];
            all[o + 2] = s.points[k * 6 + 2];
            all[o + 3] = now >= s.free[k] ? 1 : 0;
          }
          const age = Math.max(now - s.at, 0);
          const deep = Math.min(age / 0.12, 1);
          all.set([s.fade * s.fade * (3 - 2 * s.fade), deep, deep * ONTO * Math.min(Math.max(-s.p[1] / half.y, 0), 1), s.p[2], TUNING.thick * s.size, s.shade, (3 - 1.1 * Math.min(age / 1.2, 1)) * s.size * Math.min(age / 0.2, 1), 0], o);
        });
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, POINTS + 2, items.length, gl.RGBA, gl.FLOAT, all);
      }
      gl.uniform1f(at("fine"), fine);
      gl.uniform1i(at("soft"), +soft);
      gl.bindVertexArray(sheet);
      gl.drawElementsInstanced(gl.TRIANGLES, cells.length, gl.UNSIGNED_SHORT, 0, items.length * (POINTS - 1));
    },
  };
  return kind;
};
