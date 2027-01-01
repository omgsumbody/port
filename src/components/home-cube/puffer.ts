import { createBlown } from "./blown";
import { NAME, type Kit } from "./material";

/*
 * The name as a black puffer: shiny nylon, plumped up with down between the seams sewn across its strokes, and
 * gathered into fine pleats at every seam and inner corner. Black shows nothing but what it mirrors, so it is
 * drawn with that alone: a big soft lamp from the upper left, a narrow one from the right, a pale ceiling.
 */
const PUFFER = `
vec3 studio(vec2 m) {
  vec2 d = m - vec2(-.34, .44);
  vec3 c = vec3(.002) + vec3(.026, .027, .031) * smoothstep(.1, 1., m.y);
  c += vec3(1.5, 1.52, 1.56) * pane(d, vec2(.13, .2), vec2(.08)) + vec3(.11, .112, .12) * exp(-11. * dot(d, d));
  c += vec3(.8, .82, .88) * pane(vec2(m.x - .6 + .4 * m.y * m.y, m.y - .02), vec2(.03, .5), vec2(.045, .2));
  return c + vec3(.035, .034, .033) * smoothstep(.45, .95, -m.y); // the page below it
}
vec3 paint(vec2 at, vec4 m, float deep, vec2 tilt) {
  vec3 n = facing(m, tilt);
  vec3 c = studio(n.xy);
  vec4 k = cubeSeen(vec3(at.x, -at.y, 20.), 2. * n.z * n - vec3(0, 0, 1), vec2(.28, .07));
  c = mix(c, k.rgb * .7, k.a * .8 * smoothstep(1., 6., deep));
  return c * m.w * (.55 + .45 * smoothstep(0., 5., deep));
}`;

/** Rejects if its picture doesn't arrive. */
export const createPuffer = (kit: Kit, shape = NAME) => createBlown(kit, shape, "puffer", 4, PUFFER, { dark: 30, falls: "feathers", goes: { fast: 26000, ragged: 9, slack: 0.55 } });
