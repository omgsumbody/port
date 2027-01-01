import { createBlown } from "./blown";
import { NAME, type Kit } from "./material";

/*
 * The name in orange jelly, like a gummy: the page's white shines through it, and the more jelly it has to get
 * through the deeper the orange. So the thin rim is pale and frosted and the middle deep. Light that comes in
 * from the upper left gathers on the far side, which is what makes jelly glow, and its skin is satin, not glass.
 */
const HOLDS = 0.36; // seconds it wobbles, harder and harder, before it breaks

export const GUMMY = `
float shade = 1.; // how much darker it is on the side of the lamp, whose light has yet to go through it
// Facing a way, at a spot, with so much jelly behind it, so far in from its edge.
vec3 gummy(vec3 n, vec3 spot, float thick, float deep, vec2 at) {
  float path = .1 + 1.5 * thick * thick * tight;
  vec3 c = .98 * exp(-vec3(.1, 1.75, 6.) * path);
  float across = dot(n.xy, vec2(.62, -.78)); // toward the side away from the lamp
  c *= 1. + vec3(.35, .95, .8) * smoothstep(.05, .85, across) - shade * vec3(.3, .42, .4) * smoothstep(0., .8, -across);
  float rim = 1. - smoothstep(1., 13., deep);
  c = mix(c, vec3(.98, .4, .11), .4 * rim);
  c *= mix(.8, 1., smoothstep(0., 3.5, deep)); // or its edge would melt into the page
  vec2 d = n.xy - vec2(-.36, .46);
  float grain = .8 + .4 * noise(at * .42);
  c += vec3(1., .97, .92) * (1.05 * pane(d, vec2(.07, .13), vec2(.09)) * grain + .2 * exp(-8. * dot(d, d)));
  c += vec3(.4, .33, .24) * pane(vec2(n.x - .62 + .4 * n.y * n.y, n.y), vec2(.025, .4), vec2(.06, .25));
  vec4 k = cubeSeen(spot, 2. * n.z * n - vec3(0, 0, 1), vec2(.45, .12));
  return mix(c, k.rgb, k.a * .35 * smoothstep(1., 6., deep));
}`;

const JELLY = `${GUMMY}
vec3 paint(vec2 at, vec4 m, float deep, vec2 tilt) {
  return gummy(facing(m, tilt), vec3(at.x, -at.y, 20.), m.w, deep, at) * mix(vec3(1), vec3(.8, .55, .5), behind(at));
}`;

/** Rejects if its picture doesn't arrive. */
export const createJelly = (kit: Kit, shape = NAME) => createBlown(kit, shape, "jelly", 6, JELLY, { dark: 105, width: 1040, sway: 5, falls: "lumps", holds: HOLDS });
