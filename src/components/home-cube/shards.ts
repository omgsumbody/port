import { BLOWN, loadBlown, showMap } from "./blown";
import type { Make } from "./debris";
import { WARE } from "./kintsugi";
import { HEAD } from "./material";
import { SHARDS, SHARDS_NET } from "./shards-cut";
import { createSolids, pieceBlock } from "./solids";

/*
 * What is left of the black and gold name when it breaks: it comes apart along its own gold lines. The pieces are
 * heavy: those near the hit are knocked away, the others just lose their hold and drop. Each keeps the glaze it had
 * and its half of the gold, and shows the bare clay where it broke, with gold all along the edge.
 */
const VERTEX = `#version 300 es
precision highp float;
in vec4 corner;
uniform vec3 stage; // half its size, and how far away the eye is
out vec2 at;
out vec3 spot;
out vec2 out1; // how far out of the page, unturned, and how far it goes there
flat out vec4 q;
flat out vec4 is; // whether it is a cut face, how much of it is left when it fades, how loose it is, and how far from above it is seen
${pieceBlock(SHARDS.length)}
vec3 turnedBy(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  int i = int(corner.w) >> 1;
  vec4 w = whereabouts[i], m = middles[i];
  q = spins[i];
  at = corner.xy;
  out1 = vec2(corner.z, abs(corner.z));
  is = vec4(int(corner.w) & 1, m.z, m.w, owns[i].x);
  vec3 off = turnedBy(q, vec3(at.x - m.x, m.y - at.y, corner.z)) * w.w;
  spot = w.xyz + off;
  float far = 1. - spot.z / stage.z * m.w;
  gl_Position = vec4((spot.xy - vec2(0, off.z * owns[i].x)) / stage.xy, -(spot.z + 100.) / 1100. * far, far);
}`;

const FRAGMENT = `${HEAD}
uniform int looks; // how many to take at each pixel
in vec2 at;
in vec3 spot;
in vec2 out1;
flat in vec4 q;
flat in vec4 is;
${BLOWN}
${WARE}
void main() {
  vec3 sum = vec3(0);
  if (is.x > .5) {
    // Broken clay, rough; the gold that held it still sits all along the edge.
    vec3 face = tipped(normalize(cross(dFdx(spot), dFdy(spot))), is.w);
    float in1 = out1.y - abs(out1.x); // how far in from the glaze
    vec3 rough = (vec3(noise(at * .5 + out1.x * .4), noise(at * .5 + 30. - out1.x * .4), .5) - .5);
    vec3 n = normalize(face + rough * .7);
    float lit = max(dot(n, normalize(vec3(-.45, .62, .64))), 0.);
    sum = vec3(.05, .043, .038) * (.35 + 1.1 * lit);
    float gold = 1. - smoothstep(5., 6.5, in1 + 5. * noise(at * .21 + out1.x * .17) - 1.5);
    sum = mix(sum, gilded(normalize(face + rough * .5), spot), gold);
  } else {
    vec2 dx = dFdx(at), dy = dFdy(at);
    float side = sign(out1.x + 1e-4);
    for (int i = 0; i < looks; i++) {
      vec2 j = fract(vec2(.7549, .5698) * float(i) + .25) - .5, p = at + dx * j.x + dy * j.y;
      vec4 m = look(p);
      sum += min(ware(p, m, facing(m, vec2(0)), spot, 0., q, side, is.w), 1.4) * mix(mix(.6, 1., smoothstep(0., 4., inside(m))), 1., is.z);
    }
    sum /= float(looks);
  }
  sum /= 1. + max(sum - .7, 0.) * .55;
  o = vec4(min(shownAs(sum), 1.), 1.) * is.y;
}`;

/** Rejects if its picture doesn't arrive. */
export const createShards: Make = async (kit, tumble) => {
  const { gl } = kit;
  const [made] = await Promise.all([kit.build(FRAGMENT, VERTEX), loadBlown(kit, "kintsugi", 6, 1248)]);
  gl.useProgram(made.program);
  showMap(gl, made.at, 6);
  return createSolids(kit, tumble, made, SHARDS, SHARDS_NET, (s, { luck: { between }, far, ux, uy }, { force, nx, ny, now }) => {
    const close = Math.exp(-far / 210) * (0.5 + force * 0.5);
    s.at = now + far / 45000;
    s.p[3] = between(-90, 90) + (ux - nx * 0.5) * close * 620;
    s.p[4] = between(-60, 160) + (uy * 0.6 + ny * 0.5) * close * 520 + close * 260;
    s.goalZ = between(-250, -90);
    const spin = (2.2 + 7 * close) * Math.min(60 / s.reach, 1.4);
    for (let k = 10; k < 13; k++) s.p[k] = between(-1, 1) * spin;
    s.bounce = between(0.16, 0.3);
    s.lie = between(14, 16.5);
  }, 105);
};
