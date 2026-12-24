import { HEAD, NAME, type Kit, type Material, type Shape } from "./material";

/*
 * The name blown up like the foil, but out of soap film.
 *
 * It is two thin walls with nothing in between. Each lets most of the white page through and mirrors a
 * little of the dim room around it, more so toward its edge, where it is seen side on; that is all
 * that draws the dark rims, the window and the skyline. The colours are the real thing too: light
 * comes back off both sides of a wall, and depending on how thick it is there, some colours cancel
 * out. The soap keeps drifting and slowly runs thin, so the colours wander.
 *
 * What is stored (public/home-cube/soap.webp) is which way the skin faces and how far each speck is
 * from the edge. Made by .claude/name-lettering/source/soap.
 */

export const RIP = 17000; // how fast a hole runs through it, in lettering units a second
const SWELL = 9.25; // how far it stands out past the bare lettering, the same as the foil

const SOAP = `${HEAD}
uniform sampler2D map;
uniform vec4 mapAt;  // where that lies, and how wide and high it is
uniform float flow;  // how far its colours have drifted
uniform float thin;  // how much thinner it has run since it was blown, in nanometres

vec4 look(vec2 at) { return texture(map, (at - mapAt.xy) / mapAt.zw); }
float inside(vec4 m) { return m.z * m.z * 64. - 12.; } // how far in from the full bubble's edge
float insideAt(vec2 at) { return inside(look(at)); }
vec2 leanAt(vec2 at) { return look(at).xy * 2.4 - 1.2; }
const float EDGE = 9.;

float noise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)), dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + 1., vec2(127.1, 311.7)))) * 43758.5453);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}

float pane(vec2 at, vec2 size, vec2 soft) {
  vec2 q = 1. - smoothstep(size - soft, size + soft, abs(at));
  return q.x * q.y;
}

// The room. It is dark, so the film is clear where it is seen straight on and smoky toward its edges, and only
// the window, the lamp and the sun stand out. way is where in the room it looks: 0 is straight back at us,
// 1 a quarter turn aside. up is how high that is, square how squarely the film is seen.
vec3 room(vec2 way, float up, float square) {
  float soft = .012 + .012 * pixel.x; // no edge is sharper than a screen pixel can show
  vec3 c = mix(vec3(.04), vec3(.072, .082, .102), smoothstep(0., .95, up));
  c += vec3(.24, .25, .27) * smoothstep(.36, .81, abs(way.x)) * smoothstep(.02, .3, up) * smoothstep(.85, .3, up); // the sky at dusk, on either side
  c *= mix(.05, 1., smoothstep(.087, .374, square)); // seen side on, there is only the dark behind it
  c += vec3(5., 4.95, 4.87) * pane(way - vec2(-.366, .398), vec2(.15, .158), vec2(soft)); // a window
  c += vec3(3.07, 3.14, 3.2) * pane(vec2(way.x + .45 * way.y * way.y - .6, way.y - .045), vec2(.038, .47), vec2(soft, .07)); // a tall lamp
  vec2 off = way - vec2(.308, .296);
  float m = dot(off, off);
  return c + vec3(1., .985, .95) * (160. * (1. - smoothstep(.00048, .00096, m)) + 5. * exp(-373. * m) + 1.5 * exp(-52. * m)); // the sun
}

// How much of each colour one wall sends back: its thickness as seen along the line of sight, how much of a mirror it is, how vivid.
vec3 sentBack(float path, float r, float vivid) {
  vec3 k = .5 - .5 * cos(6.2832 * path / vec3(612., 545., 455.)) * exp(-path * path * 1e-7);
  k = 4. * r * max(mix(vec3(dot(k, vec3(.3333))), k, vivid), 1e-3);
  return k / ((1. - r) * (1. - r) + k);
}

// What the page looks like through it: n is the way its near wall faces, the far one is its mirror image.
vec3 through(vec3 n, vec2 at, vec2 thick) {
  float square = max(n.z, 0.), e = 1. - square, vivid = mix(.9, 1.4, smoothstep(.04, .32, e));
  float r = .034 + .3 * pow(e, 1.4) + .666 * e * e * e * e * e * e;
  thick *= 2.66 * sqrt(1. - (1. - square * square) / 1.777) * (1. + 2.2 * e * e); // the last part is more than real film does: it lays more rainbow lines along the edge
  vec3 near = sentBack(thick.x, r, vivid), far = sentBack(thick.y, r, vivid);
  vec2 way = n.xy / max(square, .05);
  float up = 2. * n.z * n.y;
  vec3 seen1 = room(way, up, square), seen2 = room(-way, -up, square), clear = 1. - vec3(.046, .043, .035) / max(square, .1);
  float close = 1. - smoothstep(6., 9., distance(at, vec2(cube.x, -cube.y)) / cube.w);
  if (close > 0.) {
    vec3 out1 = 2. * n.z * n - vec3(0, 0, 1);
    vec4 k = cubeSeen(vec3(at.x, -at.y, 40.), out1, vec2(.10, .05)) * vec4(1, 1, 1, close);
    seen1 = mix(seen1, k.rgb * 6., k.a);
    clear *= 1. - min(dot(near, vec3(1.4)), .4) * k.a * (1. - min(k.rgb, 1.)); // or it would be lost against the white page
    k = cubeSeen(vec3(at.x, -at.y, -40.), vec3(-out1.xy, out1.z), vec2(.10, .05)) * vec4(1, 1, 1, close);
    seen2 = mix(seen2, k.rgb * 6., k.a);
    clear *= 1. - min(dot(far, vec3(1.4)), .3) * k.a * (1. - min(k.rgb, 1.));
  }
  return (1. - far + seen2 * far) * (1. - near) * clear + seen1 * near;
}

void main() {
  o = vec4(0);
  vec2 at = here();
  vec2 knocked = knockedAt(at);
  at -= knocked;
  float drawn = ${SWELL.toFixed(2)} * (1. - air); // its edge stands as far out as it is full, and its rim goes along
  float deep = insideAt(at) - drawn;
  float left = leftOf(at);
  if (deep < -pixel.x * 1.5 || left <= 0.) return;
  vec2 pull = vec2(0);
  if (abs(drawn) > .02) {
    vec2 slope = vec2(insideAt(at + vec2(2, 0)) - insideAt(at - vec2(2, 0)), insideAt(at + vec2(0, 2)) - insideAt(at - vec2(0, 2)));
    pull = -slope / max(length(slope), 1e-3) * drawn * max(0., 1. - max(deep, 0.) / 28.);
  }

  // The soap: thicker toward the feet, in slow swirls, and about the same on both walls, or their colours turn to mud.
  vec2 s = at / vec2(420, 330), w = vec2(noise(s + vec2(0, flow)), noise(s + vec2(5.2, 1.3 - flow * .8)));
  float swirl = noise(s * 1.3 + w * 1.7 + vec2(3, flow * .5)) - .5;
  vec2 thick = max(330. + at.y * .15 + swirl * 420. + (w - .5) * vec2(60, -60) - thin, 60.);
  // It is never quite even, so what it mirrors sways, and a knock sets that swinging.
  vec2 sway = (w - .5) * .10 + knocked * .022;

  float tight = air < 1. ? air * (2. - air) : 1.;
  int looks = deep < pixel.x * 4. ? 6 : 2; // the rim is finer than a pixel
  vec3 sum = vec3(0);
  float cover = 0.;
  for (int i = 0; i < looks; i++) {
    vec2 p = at + (fract(vec2(.7549, .5698) * float(i) + .25) - .5) * pixel.x;
    float far = insideAt(p) - drawn, part = clamp(far / pixel.x + .5, 0., 1.);
    if (part <= 0.) continue;
    vec2 lean = leanAt(p + pull);
    if (far < EDGE) {
      // Close to the edge it tilts too fast for the picture, so there it goes by the distance: on as a round tube.
      vec2 way = normalize(lean);
      float there = length(leanAt(p + pull - way * (EDGE - far)));
      lean = way * (1. - max(far, 0.) / EDGE * (1. - min(there, .98)));
    }
    lean = vec2(lean.x, -lean.y) * tight;
    lean += sway * sqrt(max(1. - dot(lean, lean), 0.));
    sum += min(through(vec3(lean, sqrt(max(1. - dot(lean, lean), 0.))), p, thick), 1.6) * part;
    cover += part;
  }
  if (cover <= 0.) return;
  vec3 shown = mix(bare, min(shownAs(sum / cover), 1.), smoothstep(0., .8, air));
  cover *= left / float(looks);
  if (torn.z > 0.) shown *= mix(.82, 1., smoothstep(0., 7., distance(at, torn.xy) - torn.z)); // what was in the hole has gathered along its rim
  o = vec4(shown * cover, cover);
}`;

/** Rejects if its picture doesn't arrive. */
export async function createSoap({ gl, build, picture, join }: Kit, { added, x, y, across, down, width = 832 }: Shape = NAME): Promise<Material> {
  const [stored, { program, at }] = await Promise.all([picture(`/home-cube/soap${added}.webp`), build(SOAP)]);
  const height = Math.round((width * down) / across);
  await join(3, width, height, [[stored, 0, 0], [stored, width, 0], [stored, 0, height], [stored, 0, height]], { calm: true });
  gl.deleteTexture(stored);
  gl.useProgram(program);
  gl.uniform1i(at("map"), 3);
  gl.uniform4f(at("mapAt"), x, y, across, (across * height) / width);

  let flow = 0;
  let blown = 0; // when this one was
  let last = 0;
  return {
    program,
    at,
    falls: "drops",
    goes: { fast: RIP, ragged: 1.6 },
    swell: SWELL,
    flows: true,
    set(now, _, fresh) {
      if (fresh) blown = last = now;
      const since = now - blown;
      flow += (now - last) * (0.16 + 1.5 * Math.exp(-since * 3)); // the hit stirs it, then it calms down
      last = now;
      gl.uniform1f(at("flow"), flow % 1000);
      gl.uniform1f(at("thin"), 34 * since);
    },
  };
}
