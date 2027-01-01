import { HEAD, NAME, type Kit, type Material, type Shape } from "./material";

/*
 * What the puffer, the knit, the jelly and the kintsugi have in common. Their shapes are worked out ahead of time
 * (.claude/name-lettering/source) and stored as one picture of four parts: two of the material's own, how far in
 * from the full outline every speck is, and one more of its own. Here is the rest: filling up, the soft edge, and
 * the wobble when it is hit. Each material only says what light comes off a place.
 */

const SWELL = 9.25; // how far it stands out past the bare lettering, the same as the foil

/** Their picture, and what every program that uses it needs: the name's own, and those of the pieces it breaks into. */
export const BLOWN = `
uniform sampler2D map;
uniform vec4 mapAt; // where that lies, and how wide and high it is
vec4 look(vec2 at) { return textureLod(map, (at - mapAt.xy) / mapAt.zw, 0.); }
float inside(vec4 m) { return m.z * m.z * 64. - 12.; } // how far in from the full outline
float insideAt(vec2 at) { return inside(look(at)); }
float tight = 1.; // how far it has taken shape

// The way it faces as stored, y up, leaning a little further when it was knocked.
vec3 facing(vec4 m, vec2 tilt) {
  vec2 lean = vec2(m.x, -m.y) * 2.4 + vec2(-1.2, 1.2);
  lean = lean * tight + tilt;
  lean *= min(1., .985 / max(length(lean), 1e-3));
  return vec3(lean, sqrt(1. - dot(lean, lean)));
}
float pane(vec2 at, vec2 size, vec2 soft) {
  vec2 q = 1. - smoothstep(size - soft, size + soft, abs(at));
  return q.x * q.y;
}
float noise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  f *= f * (3. - 2. * f);
  vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)), dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + 1., vec2(127.1, 311.7)))) * 43758.5453);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
// The way something faces, seen from a little above.
vec3 tipped(vec3 n, float above) { return vec3(n.x, vec2(n.y - n.z * above, n.z + n.y * above) * inversesqrt(1. + above * above)); }
vec3 turnedBy(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }`;

/** `paint` has to hold: vec3 paint(vec2 at, vec4 m, float deep, vec2 tilt). `sway` is how far it wobbles as it fills; with `rows` it goes row by row. */
const whole = (paint: string, sway: number, rows: boolean) => `${HEAD}
uniform float since;  // seconds since it was hit
uniform float shaken; // how far it shakes right now, before it breaks
${BLOWN}
${paint}
// The middle of the stroke, straight in from the edge: a whole row across it goes at once.
vec2 rowOf(vec2 at, float deep) {
  if (torn.z <= 0.) return at;
  vec2 slope = vec2(insideAt(at + vec2(4, 0)) - insideAt(at - vec2(4, 0)), insideAt(at + vec2(0, 4)) - insideAt(at - vec2(0, 4)));
  return at + slope / max(length(slope), 1.) * max(38. - deep, 0.);
}
void main() {
  o = vec4(0);
  vec2 at = here();
  vec2 knocked = knockedAt(at);
${sway ? `  knocked += ${sway.toFixed(1)} * exp(-since * 6.) * min(since * 20., 1.) * vec2(sin(at.y * .017 + since * 31.), sin(at.x * .012 + since * 27.));
  knocked += shaken * vec2(sin(at.y * .02 + 1.), sin(at.x * .013)); // about to break` : ""}
  at -= knocked;
  float drawn = ${SWELL.toFixed(2)} * (1. - air); // its edge stands as far out as it is full, and its rim goes along
  float deep = insideAt(at) - drawn;
  float left = leftOf(${rows ? "rowOf(at, deep)" : "at"});
  if (deep < -pixel.x * 1.5 || left <= 0.) return;
  vec2 pull = vec2(0);
  if (abs(drawn) > .02) {
    vec2 slope = vec2(insideAt(at + vec2(2, 0)) - insideAt(at - vec2(2, 0)), insideAt(at + vec2(0, 2)) - insideAt(at - vec2(0, 2)));
    pull = -slope / max(length(slope), 1e-3) * drawn * max(0., 1. - max(deep, 0.) / 28.);
  }
  tight = air < 1. ? air * (2. - air) : 1.;
  vec2 tilt = knocked * vec2(.025, -.025);
  vec3 sum = vec3(0);
  float cover = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 p = at + (fract(vec2(.7549, .5698) * float(i) + .25) - .5) * pixel.x;
    vec4 m = look(p + pull);
    float far = insideAt(p) - drawn, part = clamp(far / pixel.x + .5, 0., 1.);
    if (part <= 0.) continue;
    sum += min(paint(p + pull, m, far, tilt), 1.4) * part;
    cover += part;
  }
  if (cover <= 0.) return;
  sum /= cover;
  sum /= 1. + max(sum - .7, 0.) * .55; // roll off instead of clipping
  vec3 shown = mix(bare, min(shownAs(sum), 1.), smoothstep(0., .8, air));
  cover *= left * .25;
  o = vec4(shown * cover, cover);
}`;

/** Puts the four parts of its picture together, on `unit`. Rejects if it doesn't arrive. */
export async function loadBlown({ gl, picture, join }: Kit, name: string, unit: number, width: number, { added, across, down }: Shape = NAME) {
  const stored = await picture(`/home-cube/${name}${added}.webp`);
  const height = Math.round((width * down) / across);
  await join(unit, width, height, [[stored, 0, 0], [stored, width, 0], [stored, 0, height], [stored, width, height]]);
  gl.deleteTexture(stored);
}

/** Tells the program in use where its picture is. */
export function showMap(gl: WebGL2RenderingContext, at: Material["at"], unit: number, { x, y, across, down }: Shape = NAME) {
  gl.uniform1i(at("map"), unit);
  gl.uniform4f(at("mapAt"), x, y, across, down);
}

/** `name` is its picture's, `unit` where that stays, `width` how many specks a part of it is across. Rejects if it doesn't arrive. */
export async function createBlown(kit: Kit, shape: Shape, name: string, unit: number, paint: string, { width = 1664, sway = 0, rows = false, ...rest }: { width?: number; sway?: number; rows?: boolean } & Pick<Material, "falls" | "goes" | "holds" | "dark"> = {}): Promise<Material> {
  const { gl, build } = kit;
  const [{ program, at }] = await Promise.all([build(whole(paint, sway, rows)), loadBlown(kit, name, unit, shape.width ?? width, shape)]);
  gl.useProgram(program);
  showMap(gl, at, unit, shape);

  let hit = 0;
  let shaking = -Infinity;
  return {
    program,
    at,
    swell: SWELL,
    ...rest,
    set(now, _, fresh) {
      if (fresh) [hit, shaking] = [now, -Infinity];
      gl.uniform1f(at("since"), now - hit);
      // Five swings, the last ones the widest; it breaks as they pass through the middle, so nothing jumps.
      const k = Math.min((now - shaking) / (rest.holds ?? 1), 1);
      gl.uniform1f(at("shaken"), shaking > 0 ? 19 * k ** 1.3 * Math.sin(k * 5 * Math.PI) : 0);
    },
    shake(now) {
      shaking = now;
    },
  };
}
