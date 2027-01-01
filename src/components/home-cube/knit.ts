import { createBlown } from "./blown";
import { NAME, type Kit } from "./material";

/*
 * The name knitted in deep red wool: every stroke is a cable, three knitted strands wound round each other. Wool
 * is matt and mirrors nothing, so its light is all worked out ahead of time; here it only gets its colour, with
 * the shade a deeper red instead of a greyer one, and the light that catches in the hairs along each strand.
 */
export const UNRAVELS = 5200; // how fast the rows come undone, in lettering units a second

export const WOOL = `
// Lit so much, with so much light caught in its hairs.
vec3 wool(float lit, float hair) {
  return mix(vec3(.17, .0006, .004), vec3(.43, .004, .0115), smoothstep(.05, .9, lit)) * lit * 1.25 + vec3(.12, .006, .01) * hair * lit;
}`;

const KNIT = `${WOOL}
vec3 paint(vec2 at, vec4 m, float deep, vec2 tilt) { return wool(m.x * m.x * 1.4 * (1. + dot(tilt, vec2(-1.2, 1.6))), m.y); }`;

/** Rejects if its picture doesn't arrive. */
export const createKnit = (kit: Kit, shape = NAME) => createBlown(kit, shape, "knit", 5, KNIT, { dark: 30, falls: "yarn", goes: { fast: UNRAVELS, ragged: 2 }, rows: true });
