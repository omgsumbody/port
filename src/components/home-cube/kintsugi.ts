import { createBlown } from "./blown";
import { NAME, type Kit } from "./material";

/*
 * The name in black glazed ware, broken and mended with gold. The glaze is as smooth as glass and shows a sharp
 * lamp; every piece sits a touch crooked. As the name fills, the cracks run through it first and then the gold
 * wells up in them and pushes the pieces apart, standing up a little from the glaze.
 */
export const WARE = `
// What the black glaze shows, facing a way, at a spot.
vec3 glazed(vec3 n, vec3 spot) {
  vec2 d = n.xy - vec2(-.35, .43);
  vec3 c = vec3(.0035, .0033, .0034) + vec3(.02, .021, .024) * smoothstep(.2, 1., n.y);
  c += vec3(1.7, 1.7, 1.68) * pane(d, vec2(.085, .17), vec2(.03)) + vec3(.07, .072, .078) * exp(-9. * dot(d, d));
  c += vec3(.5, .5, .53) * pane(vec2(n.x - .7 + .4 * n.y * n.y, n.y), vec2(.022, .5), vec2(.03, .2));
  vec4 k = cubeSeen(spot, 2. * n.z * n - vec3(0, 0, 1), vec2(.12, .05));
  return mix(c, k.rgb * .75, k.a * .8);
}
vec3 gilded(vec3 n, vec3 spot) {
  float lit = max(dot(n, normalize(vec3(-.45, .62, .64))), 0.);
  vec3 gold = vec3(1., .56, .1) * (.16 + .85 * lit) + vec3(1., .8, .42) * (1.3 * pow(lit, 18.) + .25 * pane(n.xy - vec2(.55, -.1), vec2(.05, .3), vec2(.12)));
  vec4 k = cubeSeen(spot, 2. * n.z * n - vec3(0, 0, 1), vec2(.28, .07));
  return mix(gold, k.rgb, k.a * .4);
}
float past(vec2 at) { return look(at).w * 16. - 7.; } // how far outside the gold, below zero in it
// Glaze and gold at a place that faces n, once that is turned by q; on the back when side is -1, and seen from above.
vec3 ware(vec2 at, vec4 m, vec3 n, vec3 spot, float grown, vec4 q, float side, float above) {
  float e = m.w * 16. - 7. + grown, part = 1. - smoothstep(-.5, .5, e / max(pixel.x, .8));
  vec3 c = vec3(0);
  if (part < 1.) c = glazed(tipped(turnedBy(q, vec3(n.xy, n.z * side)), above), spot) * mix(.35, 1., smoothstep(-.5, 2.2, e)); // it turns down into the crack
  if (part <= 0.) return c;
  vec2 slope = vec2(past(at + vec2(1.4, 0)) - past(at - vec2(1.4, 0)), past(at - vec2(0, 1.4)) - past(at + vec2(0, 1.4)));
  vec3 g = normalize(n + vec3(slope * .42 * smoothstep(-5., 0., e), 0.) + vec3((vec2(noise(at * .33), noise(at * .33 + 40.)) - .5) * .5, 0.));
  return mix(c, gilded(tipped(turnedBy(q, vec3(g.xy, g.z * side)), above), spot), part);
}`;

const KINTSUGI = `${WARE}
vec3 paint(vec2 at, vec4 m, float deep, vec2 tilt) {
  float grown = 7.5 * (1. - smoothstep(.1, 1., air));
  return ware(at, m, facing(m, tilt), vec3(at.x, -at.y, 20.), grown, vec4(0, 0, 0, 1), 1., 0.) * mix(.6, 1., smoothstep(0., 4., deep));
}`;

/** Rejects if its picture doesn't arrive. */
export const createKintsugi = (kit: Kit, shape = NAME) => createBlown(kit, shape, "kintsugi", 7, KINTSUGI, { dark: 30, width: 1248, falls: "shards" });
