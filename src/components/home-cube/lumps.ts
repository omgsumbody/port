import { BLOWN, loadBlown, showMap } from "./blown";
import type { Make } from "./debris";
import { GUMMY } from "./jelly";
import { LUMPS, LUMPS_NET } from "./lumps-cut";
import { HEAD } from "./material";
import { createSolids, pieceBlock, type Chunk } from "./solids";

/*
 * What is left of the jelly when it has wobbled itself apart: lumps. Each comes off as a piece of a letter, pulls
 * itself round while it falls, bounces and jiggles, and a little later it melts away where it lies.
 *
 * The cut pieces are too coarse for something that round. So once a lump is all round, a ball with many more corners
 * takes its place, pushed into the very same shape.
 */
const SPRING = { stiff: 1500, damp: 8.5 }; // about six jiggles a second
const BALL = 1000; // this much is added to the number of a ball's corners

const VERTEX = `#version 300 es
precision highp float;
in vec4 corner;
uniform vec3 stage; // half its size, and how far away the eye is
uniform vec4 forms[${LUMPS.length}]; // which way each lies, and how long, wide and thick it is once it is round
out vec2 at;
out vec3 spot, way; // where it is, and which way the round lump faces there
out float side;
flat out vec4 q;
flat out vec4 is; // whether it is a cut face, how round it is by now, how much of it is left when it melts, and how far from above it is seen
out float through; // how much of the round lump there is to look through there: 1 is as much as a full stroke
${pieceBlock(LUMPS.length)}
vec3 turnedBy(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
// Where the round lump's skin is, going a way from its middle: longer one way than another, dented, no two alike.
vec3 skin(vec3 to, int i) { return to * forms[i].yzw * (1. + .1 * sin(to * vec3(3.3, 3.9, 3.6) + float(i) * vec3(1.7, 2.9, .6))); }
void main() {
  bool ball = corner.w >= ${BALL}.;
  int i = (int(corner.w) % ${BALL}) >> 1;
  gl_Position = vec4(2, 2, 2, 1);
  if (ball != (owns[i].y >= 1.)) return;
  vec4 w = whereabouts[i], m = middles[i], own = owns[i], form = forms[i];
  q = spins[i];
  at = corner.xy;
  side = corner.z >= 0. ? 1. : -1.;
  is = vec4(int(corner.w) & 1, own.y, smoothstep(0., .3, m.z), own.x);
  vec3 d = vec3(at.x - m.x, m.y - at.y, corner.z);
  mat2 along = mat2(cos(form.x), -sin(form.x), -sin(form.x), -cos(form.x)); // its length and its width, y up
  vec3 to = ball ? corner.xyz : normalize(vec3(d.xy * along, d.z) / form.yzw), rounded = skin(to, i);
  vec3 u = normalize(cross(to, abs(to.y) < .8 ? vec3(0, 1, 0) : vec3(1, 0, 0))), v = cross(to, u);
  vec3 face = normalize(cross(skin(normalize(to + .06 * u), i) - rounded, skin(normalize(to + .06 * v), i) - rounded));
  way = turnedBy(q, vec3(along * face.xy, face.z));
  vec3 off = turnedBy(q, mix(d, vec3(along * rounded.xy, rounded.z), own.y)) * w.w;
  // Squashed or stretched, from the floor up once it is down there.
  float high = own.z, broad = min(inversesqrt(high), 1.7);
  off = vec3(off.x * broad, (off.y + own.w) * high - own.w, off.z * broad);
  way = vec3(way.x / broad, way.y / high, way.z / broad);
  spot = w.xyz + off;
  // The line of sight as the round lump has it, back in the shape of a ball: how long it is inside there.
  vec3 eye = turnedBy(vec4(-q.xyz, q.w), vec3(0, own.x, 1) * inversesqrt(1. + own.x * own.x) / vec3(broad, high, broad));
  eye = vec3(eye.xy * along, eye.z) / form.yzw;
  through = max(dot(to, eye), 0.) * 2. / dot(eye, eye) / 104.;
  float far = 1. - spot.z / stage.z * m.w;
  gl_Position = vec4((spot.xy - vec2(0, off.z * own.x)) / stage.xy, -(spot.z + 100.) / 1100. * far, far);
}`;

const FRAGMENT = `${HEAD}
in vec2 at;
in vec3 spot, way;
in float side;
flat in vec4 q;
flat in vec4 is;
in float through;
${BLOWN}
${GUMMY}
void main() {
  vec4 m = look(at);
  vec3 n = is.x > .5 ? normalize(cross(dFdx(spot), dFdy(spot))) : turnedBy(q, facing(m, vec2(0)) * vec3(1, 1, sign(side)));
  n = tipped(normalize(mix(n, normalize(way), is.y)), is.w);
  n = normalize(vec3(n.xy, max(n.z, .02)));
  // How much jelly there is behind it, and how far in it is from its edge: the latter goes by the way a ball faces.
  float thick = mix(m.w, through, is.y), deep = mix(inside(m), 46. * (1. - sqrt(1. - n.z * n.z)), is.y);
  shade = 1. - is.y; // light gets into a lump from all around
  vec3 c = gummy(n, spot, thick, deep, at);
  c /= 1. + max(c - .7, 0.) * .55;
  o = vec4(min(shownAs(c), 1.), 1.) * is.z;
}`;

/** Rejects if its picture doesn't arrive. */
export const createLumps: Make = async (kit, tumble) => {
  const { gl } = kit;
  const [made] = await Promise.all([kit.build(FRAGMENT, VERTEX), loadBlown(kit, "jelly", 3, 1040)]);
  gl.useProgram(made.program);
  showMap(gl, made.at, 3);
  // Round, but still longer one way than the other, and with as much jelly in it as before.
  const forms = LUMPS.map(({ lies, spread, volume }) => {
    const ball = Math.cbrt((volume * 1000 * 3) / (4 * Math.PI));
    const axes = spread.map((v) => ((Math.sqrt(v) * 2.24) / ball) ** 0.55);
    const even = ball / Math.cbrt(axes[0] * axes[1] * axes[2]);
    return [lies, ...axes.map((v) => v * even)];
  });
  gl.uniform4fv(made.at("forms"), forms.flat());

  const begin = (s: Chunk, { luck: { between }, far, ux, uy }: { luck: { between: (a: number, b: number) => number }; far: number; ux: number; uy: number }, { force, nx, ny, now }: { force: number; nx: number; ny: number; now: number }) => {
    const [lies, a, b, c] = forms[s.i];
    const [cos, sin] = [Math.cos(lies), Math.sin(lies)];
    const k = 1 / Math.sqrt(3);
    const all = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], ...[1, -1].flatMap((x) => [1, -1].flatMap((y) => [1, -1].map((z) => [x * k, y * k, z * k])))];
    s.spots = new Float64Array(all.flatMap(([x, y, z]) => {
      const [u, v] = [x * a * s.size, y * b * s.size];
      return [u * cos - v * sin, -u * sin - v * cos, z * c * s.size, x * cos - y * sin, -x * sin - y * cos, z, 1 / all.length];
    }));
    s.reach = Math.max(a, b, c) * s.size;
    const light = 5 / s.size ** 2;
    s.light = [light / (b * b + c * c), light / (a * a + c * c), light / (a * a + b * b)];
    const close = Math.exp(-far / 260) * (0.5 + force * 0.5);
    s.at = now + between(0, 0.05);
    s.p[3] = between(-160, 160) + (ux - nx * 0.4) * close * 500;
    s.p[4] = between(-80, 420) + (uy * 0.5 + ny * 0.4) * close * 420;
    s.goalZ = between(-250, -80);
    for (let i = 10; i < 13; i++) s.p[i] = between(-1, 1) * (3 + 4 * close);
    s.bounce = between(0.42, 0.62);
    s.tame = 7;
    s.own = [0, 1, 0];
    s.lie = between(0.9, 2.6);
    s.fades = 2.4;
  };
  return createSolids(kit, tumble, made, LUMPS, LUMPS_NET, begin, 88, {
    strips: 6,
    more(corners, triangles) {
      const [round, down] = [32, 16];
      LUMPS.forEach((_, piece) => {
        const first = corners.length / 4;
        for (let j = 0; j <= down; j++) {
          for (let i = 0; i <= round; i++) {
            const [a, b] = [(2 * Math.PI * i) / round, (Math.PI * j) / down];
            corners.push(Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b), BALL + piece * 2);
            if (i === round || j === down) continue;
            const k = first + j * (round + 1) + i;
            triangles.push(k, k + 1, k + round + 1, k + 1, k + round + 2, k + round + 1);
          }
        }
      });
    },
    shape(s, now) {
      const round = 1 - Math.exp(-(now - s.at) / 0.09);
      s.own[0] = round > 0.985 ? 1 : round;
      s.own[2] = s.touched ? Math.min(Math.max(s.p[1] - tumble.floor, 0), s.reach) : 0;
    },
    bump(s, down) {
      s.pace = Math.max(s.pace + down * 0.0042, -15);
    },
    spring(s, _, dt) {
      const rest = s.touched ? 0.88 : 1 + Math.min(Math.abs(s.p[4]) / 8000, 0.16); // it sags on the floor, and draws out as it falls
      s.pace += (-(s.own[1] - rest) * SPRING.stiff - s.pace * SPRING.damp) * dt;
      s.own[1] = Math.min(Math.max(s.own[1] + s.pace * dt, 0.42), 1.6);
    },
    // Melting, it runs out flat.
    look: ({ own, fade }) => [own[0], own[1] * (0.07 + 0.93 * fade ** 2.4), own[2]],
  });
};
