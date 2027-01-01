import { HEAD, NAME, type Kit, type Material, type Shape } from "./material";

/*
 * The name filled with air: a silver foil balloon in the shape of the lettering.
 *
 * Its folds are real. Two flat sheets that cannot stretch were sealed along the letters' outline
 * and blown up in a simulation, and light was bounced through the folds once, ahead of time. What
 * is stored (public/home-cube) is, for every speck of foil, which way its light ends up leaving,
 * how much of it is left, and how far the speck is from the edge; and a small round picture of the
 * room it mirrors. So the page only has to look things up, which costs next to nothing, yet the
 * foil stays live: less air flattens it and draws its edge in to the bare lettering, and it
 * mirrors the cube as it goes by. Made by .claude/name-lettering/source/foil.
 */

const ROOM = 160; // the picture of the room is this wide and high
// How big the stored pictures are, and where they lie: x, y, how wide and how high. The name's lie a little closer around it than the other materials'.
const mapOf = ({ added, x, y, across, down, width = across }: Shape) =>
  added ? { width, height: Math.round((width * down) / across), lies: [x, y, across, down] } : { width: 2048, height: 608, lies: [-12.5, -14, 2025, (2025 * 608) / 2048] };
const SWELL = 9.25; // how far the full balloon stands out past the bare lettering, seam included
/** Where a place on the lettering is in the map, and how far in from the full balloon's edge a stored value says it is. */
export const FOIL_LOOK = `
uniform vec4 mapAt; // where the map lies, and how wide and high it is
vec2 place(vec2 at) { return (at - mapAt.xy) / mapAt.zw; }
float inside(float v) { return v * v * 48. - 6.; }`;

const FOIL = `${HEAD}
uniform sampler2D map, specks, room; // specks is the map again, unblended: halfway between two directions is a third one
uniform float shrink;     // how far to shrink the map
uniform int looks;        // how many looks to take at each pixel

${FOIL_LOOK}
float insideAt(vec2 at) { return inside(textureLod(map, place(at), shrink).a); }

void main() {
  o = vec4(0);
  vec2 at = here();
  vec2 knocked = knockedAt(at);
  at -= knocked;

  // Its edge stands as far out as it has air, and drags the skin near it along.
  float drawn = ${SWELL.toFixed(2)} * (1. - air);
  float edge = insideAt(at) - drawn;
  float cover = clamp(edge / pixel.x + .5, 0., 1.);
  if (cover <= 0.) return;
  vec2 pull = vec2(0);
  if (abs(drawn) > .02) {
    vec2 slope = vec2(insideAt(at + vec2(1.5, 0)) - insideAt(at - vec2(1.5, 0)), insideAt(at + vec2(0, 1.5)) - insideAt(at - vec2(0, 1.5)));
    pull = -slope / max(length(slope), 1e-3) * drawn * max(0., 1. - max(edge, 0.) / 28.);
  }

  // The skin pulls tight well before it is full, so its folds are there almost at once.
  float tight = air < 1. ? air * (2. - air) : air;
  // Knocked, it tilts, and the light stored for each speck no longer quite fits: go by smoother folds then.
  vec2 tilt = knocked * vec2(.025, -.025);
  float smoothed = min(length(knocked) * .3, 1.);
  float open = textureLod(map, place(at + pull), shrink + 2.5).z; // how open it is around here, smoothed out
  open = min(open * open * 4., 1.);
  vec3 sum = vec3(0);
  for (int i = 0; i < looks; i++) {
    vec2 p = at + pull + (fract(vec2(.7549, .5698) * float(i) + .25) - .5) * pixel.x;
    vec4 speck = textureLod(specks, place(p), 0.);
    if (smoothed > 0.) speck = mix(speck, textureLod(map, place(p), shrink + 1.), smoothed);
    vec2 lean = speck.xy * 2. - 1.;
    vec3 n = normalize(vec3(lean * tight + tilt, sqrt(max(1. - dot(lean, lean), .0004))));
    float light = speck.z * speck.z * 4.;
    vec3 c = textureLod(room, n.xy * .5 + .5, 0.).rgb;
    c *= c * 8. * light;
    float deep = inside(speck.a);
    vec4 k = cubeSeen(vec3(p.x, -p.y, 20. * sqrt(clamp(deep / 35., 0., 1.))), 2. * n.z * n - vec3(0, 0, 1), vec2(.28, .07));
    sum += mix(c, k.rgb * open * .92, k.a * smoothstep(2.5, 6., deep)); // the seam is too flat to show it
  }
  sum /= float(looks);
  sum = mix(sum, .22 * sum / (sum + .3), behind(at)); // its bright folds would swallow a white label
  sum /= 1. + max(sum - .7, 0.) * .55; // roll off instead of clipping
  vec3 shown = mix(bare, min(shownAs(sum), 1.), smoothstep(0., .8, air));
  o = vec4(shown * cover, cover);
}`;

/** Its pictures, put together: the map on unit 0 and, unblended, on 2, the room on 1. Rejects if they don't arrive. */
export async function foilMaps({ gl, picture, join }: Kit, shape = NAME) {
  const [way, lit] = await Promise.all(["way", "light"].map((part) => picture(`/home-cube/foil-${part}${shape.added}.webp`)));
  const { width, height, lies } = mapOf(shape);
  const map = await join(0, width, height, [[way, 0, 0], [way, 0, height], [lit, 0, 0], [lit, 0, height]], { levels: 5 });
  await join(1, ROOM, ROOM, [0, 1, 2, 2].map((i) => [way, ROOM * i, height * 2]));
  gl.deleteTexture(way);
  gl.deleteTexture(lit);
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, map);
  const unblended = gl.createSampler();
  gl.samplerParameteri(unblended, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.samplerParameteri(unblended, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.bindSampler(2, unblended);
  return {
    specks: width / lies[2], // how many go to a unit
    /** Tells the program in use where they are. */
    show(at: Material["at"]) {
      ["map", "room", "specks"].forEach((name, unit) => gl.uniform1i(at(name), unit));
      gl.uniform4fv(at("mapAt"), lies);
    },
  };
}

/** Rejects if its pictures don't arrive. */
export async function createFoil(kit: Kit, shape = NAME): Promise<Material> {
  const { gl, build } = kit;
  const [{ program, at }, map] = await Promise.all([build(FOIL), foilMaps(kit, shape)]);
  gl.useProgram(program);
  map.show(at);

  return {
    program,
    at,
    swell: SWELL,
    dark: 85,
    falls: "scraps",
    set(_, fine) {
      const specks = fine * map.specks; // the smaller it is drawn, the more of the map falls inside one pixel
      gl.uniform1f(at("shrink"), Math.max(0, Math.log2(specks)));
      gl.uniform1i(at("looks"), Math.min(Math.max(Math.round(specks ** 2 * 1.87), 4), 12));
    },
  };
}
