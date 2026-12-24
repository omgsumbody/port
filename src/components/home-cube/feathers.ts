import type { Kind, Make } from "./debris";
import { PEN } from "./pen";
import { ONTO, WEIGHT, chance, loose, placeOf, type Loose } from "./tumble";

/*
 * What is left of the puffer when a seam rips: grey down. The tear runs along the name (skin.ts) and the feathers
 * burst out of it. The air stops them almost at once, so for a moment they hang about the name as a cloud; then they
 * come down rocking from side to side, slower than anything else on this page. Each is a drawn feather (made by
 * .claude/name-lettering/source/feathers) on a small bent sheet.
 */
const TUNING = {
  tear: 26000, // as fast as the puffer goes, in lettering units a second
  many: 96,
  fall: 118, // as fast as one falls lying flat on the air
  slip: 0.16,
  apart: 66, // how much room each has that comes down beside the blocks
};
const MOST = 210;
const [ACROSS, DOWN] = [7, 3]; // cells
const [LONG, WIDE] = [112, 56]; // in lettering units

const PIECE = `
layout(std140) uniform Piece {
  vec4 where; // its middle on the stage, and how many layout units go to a lettering unit
  vec4 spin;  // how it is turned
  vec4 bend;  // how much it is bent along its length and across it, which of the four it is, and how much of it is left when it fades
  vec4 more;  // how much depth shows, how far from above it is seen, how light it is, and which way round
};`;
const VERTEX = `#version 300 es
precision highp float;
in vec2 corner;
uniform vec3 stage;
out vec2 at;
out vec3 across, down;
${PIECE}
vec3 turned(vec3 v) { return v + 2. * cross(spin.xyz, cross(spin.xyz, v) + spin.w * v); }
vec3 bent(vec2 c) {
  vec2 p = c * vec2(${LONG}, ${WIDE}) * vec2(1, more.w);
  return vec3(p.x, p.y, bend.x * (p.x * p.x / ${LONG}. - ${(LONG / 12).toFixed(2)}) + bend.y * (p.y * p.y / ${WIDE}. - ${(WIDE / 12).toFixed(2)}));
}
void main() {
  vec2 c = corner - .5;
  at = vec2((bend.z + mix(.06, .94, corner.x)) / 4., corner.y);
  across = turned(bent(c + vec2(.05, 0)) - bent(c - vec2(.05, 0)));
  down = turned(bent(c + vec2(0, .05)) - bent(c - vec2(0, .05))) * more.w;
  vec3 off = turned(bent(c)) * where.w, spot = where.xyz + off;
  float far = 1. - spot.z / stage.z * more.x;
  gl_Position = vec4((spot.xy - vec2(0, off.z * more.y)) / stage.xy, -(spot.z + 100.) / 1100. * far, far);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D map;
uniform bool soft;
in vec2 at;
in vec3 across, down;
out vec4 o;
${PIECE}
void main() {
  vec4 m = texture(map, at, -.6);
  float cover = min(m.r * 1.25, 1.);
  if (cover < .02 || (cover > .96) == soft) discard;
  vec3 n = normalize(cross(across, down));
  float up = abs(n.z) * .55 + .45 * abs(dot(n, normalize(vec3(-.4, .7, .6)))); // light goes through it, so either side will do
  float grey = mix(.1, .86, m.g * m.g) * more.z * mix(.42, 1.1, up);
  vec3 c = grey * vec3(.97, .985, 1.02);
  o = vec4(pow(c, vec3(1. / 2.2)), 1.) * cover * bend.w;
}`;

type Feather = Loose & { size: number; held: number; bend: [number, number]; which: number; shade: number; way: number };

/** Rejects if its picture doesn't arrive. */
export const createFeathers: Make = async (kit, tumble) => {
  const { gl } = kit;
  const [stored, { program, at }] = await Promise.all([kit.picture("/home-cube/feathers.webp"), kit.build(FRAGMENT, VERTEX)]);
  await kit.join(7, 1024, 128, [[stored, 0, 0], [stored, 0, 128], [stored, 0, 0], [stored, 0, 0]], { levels: 7 });
  gl.deleteTexture(stored);
  gl.useProgram(program);
  gl.uniform1i(at("map"), 7);
  const rows = kit.rows(program, 16, MOST);
  const corners: number[] = [];
  const cells: number[] = [];
  for (let j = 0; j <= DOWN; j++) for (let i = 0; i <= ACROSS; i++) corners.push(i / ACROSS, j / DOWN);
  for (let j = 0; j < DOWN; j++) for (let i = 0; i < ACROSS; i++) {
    const k = j * (ACROSS + 1) + i;
    cells.push(k, k + 1, k + ACROSS + 1, k + 1, k + ACROSS + 2, k + ACROSS + 1);
  }
  const sheet = kit.mesh(new Float32Array(corners), [2], new Uint16Array(cells));

  const kind: Kind<Feather> = {
    items: [],
    program,
    at,
    pop(burst) {
      const luck = chance(burst.now);
      const { random, between, either } = luck;
      const places = PEN.flatMap((line) => Array.from({ length: line.length / 3 }, (_, i) => line.slice(i * 3, i * 3 + 3)));
      const pieces = Array.from({ length: TUNING.many }, (_, i): Feather => {
        const [cx, cy, wide] = places[Math.floor(((i + random()) / TUNING.many) * places.length)];
        const [x, y] = [cx + between(-0.6, 0.6) * wide, cy + between(-0.6, 0.6) * wide];
        const [dx, dy] = [x - burst.x, y - burst.y];
        const far = Math.hypot(dx, dy) || 1;
        const base = loose();
        const p = base.p;
        [p[0], p[1]] = placeOf(burst, x, y);
        const big = 0.5 + 0.75 * random() ** 1.5;
        const size = burst.size * big;
        const way = between(0, 2 * Math.PI); // the air throws it any way, and most of all away from the hit and up
        const fast = between(150, 1250);
        const near = Math.exp(-far / 300) * 900 * burst.force;
        p[3] = Math.cos(way) * fast + (dx / far) * near;
        p[4] = Math.sin(way) * fast * 0.8 + 260 - (dy / far) * near;
        p[5] = between(0, 700);
        const turn = [between(-1, 1), between(-1, 1), between(-1, 1), between(-1, 1)];
        const l = Math.hypot(...turn) || 1;
        p.set(turn.map((v) => v / l), 6);
        for (let k = 10; k < 13; k++) p[k] = between(-9, 9);
        const bend: [number, number] = [either() * between(0.3, 0.85), between(-0.55, 0.55)];
        const spots = new Float64Array(6 * 7);
        // It is light at the fluffy end and heavy at the quill, and the bend is what makes it rock.
        [[-0.42, 0], [-0.2, 0.3], [-0.2, -0.3], [0.12, 0.42], [0.12, -0.42], [0.42, 0]].forEach(([a, b], k) => {
          const [px, py] = [a * LONG, b * WIDE];
          const slope = [(-2 * bend[0] * px) / LONG, (-2 * bend[1] * py) / WIDE];
          const n = Math.hypot(slope[0], slope[1], 1);
          spots.set([px * size, py * size, (bend[0] * (px * px / LONG - LONG / 12) + bend[1] * (py * py / WIDE - WIDE / 12)) * size, slope[0] / n, slope[1] / n, 1 / n, 1 / 6], k * 7);
        });
        const light = 1 / size ** 2;
        return {
          ...base, size, bend, which: i % 4, shade: between(0.6, 1.3), way: either(), at: burst.now + (far / TUNING.tear) * between(0.7, 1.3), drifts: true,
          spots, reach: LONG * 0.5 * size, lies: [1, 0], light: [light / 230, light / 980, light / 1210],
          hold: 0, held: (WEIGHT / TUNING.fall ** 2) * between(0.75, 1.5), slip: TUNING.slip, bounce: 0, tame: 30, goalZ: between(-260, -90), lie: between(10, 13),
        };
      });
      tumble.scatter(pieces, luck, TUNING.apart, 9, (s, end) => (s.p[0] * end) / 600 + between(0, 0.8), (s) => (s.p[3] += (s.goalX - s.p[0]) * between(0.4, 1.2)));
      for (const s of pieces) if (!s.beside) [s.goalX, s.goalZ, s.lie] = [tumble.behind(s.goalX, s.reach), between(-400, -340), 0.1];
      kind.items = [...kind.items, ...pieces].slice(-MOST);
    },
    // At first the air that bursts out with them carries them along; only once that is spent does it hold them up.
    shape(s, now) {
      s.hold = s.held * Math.min((now - s.at) / 0.34, 1) ** 2;
    },
    draw({ now, half }, soft) {
      const items = kind.items;
      if (!soft) {
        items.sort((a, b) => a.p[2] - b.p[2]);
        items.forEach((s, i) => {
          const { p, fade } = s;
          const age = now - s.at;
          rows.set(i, 0, [p[0], p[1], p[2], age > 0 ? s.size * Math.min(0.35 + age * 9, 1) : 0, p[6], p[7], p[8], p[9]]); // it was squeezed in there
          rows.set(i, 8, [...s.bend, s.which, fade * fade * (3 - 2 * fade), Math.min(Math.max(age / 0.12, 0), 1), ONTO * Math.min(Math.max(-p[1] / half.y, 0), 1), s.shade, s.way]);
        });
        rows.send(items.length);
      }
      gl.uniform1i(at("soft"), +soft);
      gl.bindVertexArray(sheet);
      for (let k = 0; k < items.length; k++) {
        const i = soft ? k : items.length - 1 - k;
        if (now < items[i].at) continue;
        rows.use(i);
        gl.drawElements(gl.TRIANGLES, cells.length, gl.UNSIGNED_SHORT, 0);
      }
    },
  };
  kit.warmMesh(program, sheet, rows);
  return kind;
};
