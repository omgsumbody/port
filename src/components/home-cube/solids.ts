import type { Kind } from "./debris";
import type { Kit } from "./material";
import { EYE, ONTO, chance, loose, placeOf, type Burst, type Chance, type Loose, type Tumble } from "./tumble";

/*
 * What the shards and the lumps have in common: they are the name itself in solid pieces, cut ahead of time (into
 * shards-cut.ts and lumps-cut.ts). All pieces of one burst are drawn in one go: every corner knows which piece it is
 * of, and the program looks up where that one is.
 */
export type Solid = {
  middle: number[]; // on the lettering
  lies: number; // which way its length lies
  spread: number[]; // how far its weight is spread along that, across it, and out of the page, squared
  volume: number; // in thousands of cubic units
  spots: number[]; // the places it can land on, x y z from its middle, y up
};
export type Chunk = Loose & {
  solid: Solid;
  i: number;
  size: number; // how many layout units go to a lettering unit
  own: [number, number, number]; // whatever else its kind draws it by…
  pace: number; // …and how fast that changes
};

const BURSTS = 4; // no more than this many are about at once
const NUMBERS = 16; // to a piece

export const pieceBlock = (many: number) => `
layout(std140) uniform Piece {
  vec4 whereabouts[${many}]; // its middle on the stage, and how many layout units go to a lettering unit
  vec4 spins[${many}];  // how it is turned
  vec4 middles[${many}]; // its middle on the lettering, how much of it is left when it fades, and how much depth shows
  vec4 owns[${many}];   // how far from above it is seen, and three numbers of its kind's own
};`;

/** The nets of all pieces as one mesh, a cut face in so many strips from the front to the back; `more` can add to it. A corner is: where on the lettering, how far out of the page, and twice which piece it is, one more on a cut face. */
export function unpack(kit: Kit, net: string, strips = 1, more?: (corners: number[], triangles: number[]) => void) {
  const bytes = Uint8Array.from(atob(net), (c) => c.charCodeAt(0));
  const corners: number[] = [];
  const triangles: number[] = [];
  let k = 0;
  const u16 = () => bytes[k++] | (bytes[k++] << 8);
  for (let piece = 0; k < bytes.length; piece++) {
    const [points, faces, walls] = [bytes[k++], u16(), bytes[k++]];
    const first = corners.length / 4;
    const flat = Array.from({ length: points }, () => [u16() / 16 - 100, u16() / 16 - 100, bytes[k++] / 4]);
    for (const side of [1, -1]) for (const [x, y, h] of flat) corners.push(x, y, h * side, piece * 2);
    for (let i = 0; i < faces; i++) {
      const [a, b, c] = [first + bytes[k++], first + bytes[k++], first + bytes[k++]];
      triangles.push(a, c, b, a + points, b + points, c + points);
    }
    for (let i = 0; i < walls; i++) {
      const from = corners.length / 4;
      const ends = [flat[bytes[k++]], flat[bytes[k++]]];
      for (let j = 0; j <= strips; j++) for (const [x, y, h] of ends) corners.push(x, y, h * Math.cos((Math.PI * j) / strips), piece * 2 + 1);
      for (let j = from; j < from + strips * 2; j += 2) triangles.push(j + 2, j, j + 1, j + 2, j + 1, j + 3);
    }
  }
  more?.(corners, triangles);
  return { sheet: kit.mesh(new Float32Array(corners), [4], new Uint16Array(triangles)), many: triangles.length };
}

export type Throw = { luck: Chance; far: number; ux: number; uy: number }; // how far it is from the hit, and which way

/** A kind of solid pieces. `begin` gives each its own: how it is thrown, how it lands. */
export function createSolids(
  kit: Kit,
  tumble: Tumble,
  { program, at }: { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null },
  solids: Solid[],
  net: string,
  begin: (piece: Chunk, how: Throw, burst: Burst) => void,
  apart: number,
  { strips, more, look = (s) => s.own, ...rest }: Partial<Kind<Chunk>> & { strips?: number; more?: (corners: number[], triangles: number[]) => void; look?: (s: Chunk) => number[] } = {},
): Kind<Chunk> {
  const { gl } = kit;
  const { sheet, many } = unpack(kit, net, strips, more);
  const rows = kit.rows(program, solids.length * NUMBERS, BURSTS);
  let bursts: { pieces: Chunk[]; size: number }[] = [];

  const kind: Kind<Chunk> = {
    ...rest,
    items: [],
    program,
    at,
    pop(burst) {
      const luck = chance(burst.now);
      const pieces = solids.map((solid, i): Chunk => {
        const [cx, cy] = solid.middle;
        const [dx, dy] = [cx - burst.x, cy - burst.y];
        const far = Math.hypot(dx, dy) || 1;
        const base = loose();
        [base.p[0], base.p[1]] = placeOf(burst, cx, cy);
        base.p[9] = 1;
        const n = solid.spots.length / 3;
        const spots = new Float64Array(n * 7);
        let reach = 0;
        for (let k = 0; k < n; k++) {
          const [x, y, z] = solid.spots.slice(k * 3, k * 3 + 3).map((v) => v * burst.size);
          const l = Math.hypot(x, y, z) || 1;
          spots.set([x, y, z, x / l, y / l, z / l, 1 / n], k * 7);
          reach = Math.max(reach, l);
        }
        const [long, wide, thick] = solid.spread;
        const light = 1 / burst.size ** 2;
        const piece: Chunk = {
          ...base, solid, i, size: burst.size, own: [0, 0, 0], pace: 0, at: burst.now, spots, reach, lie: 15,
          lies: [Math.cos(solid.lies), Math.sin(solid.lies)], light: [light / (wide + thick), light / (long + thick), light / (long + wide)],
          hold: 0.0004, slip: 0.3, bounce: 0.2, tame: 5,
        };
        begin(piece, { luck, far, ux: dx / far, uy: -dy / far }, burst);
        return piece;
      });
      tumble.scatter(pieces, luck, apart, 8, (s, end) => (s.p[0] * end) / 600 + luck.between(0, 0.5), () => {});
      for (const s of pieces) {
        // The others go right behind a block, as far back as it takes, and whatever still shows there goes at once.
        if (!s.beside) [s.goalX, s.goalZ, s.lie, s.fades] = [tumble.behind(s.goalX, s.reach), -390 + luck.between(0, 40), 0.1, 0.4];
        else s.goalX *= 1 - s.goalZ / EYE; // that far back things are seen closer to the middle, and it must not end up half behind a block
        tumble.throwAt(s);
      }
      kind.items.push(...pieces);
      bursts.push({ pieces, size: burst.size });
      if (bursts.length > BURSTS) {
        const old = new Set(bursts.shift()!.pieces);
        kind.items = kind.items.filter((s) => !old.has(s));
      }
    },
    draw({ now, half, down, fine }, soft) {
      if (soft) return;
      const alive = new Set(kind.items);
      bursts = bursts.filter(({ pieces }) => pieces.some((s) => alive.has(s)));
      bursts.forEach(({ pieces }, k) => {
        pieces.forEach((s, i) => {
          const deep = Math.min(Math.max((now - s.at) / 0.12, 0), 1);
          rows.set(k, i * 4, [s.p[0], s.p[1], s.p[2], alive.has(s) ? s.size : 0]);
          rows.set(k, (solids.length + i) * 4, s.p.subarray(6, 10));
          rows.set(k, (solids.length * 2 + i) * 4, [s.solid.middle[0], s.solid.middle[1], s.fade * s.fade * (3 - 2 * s.fade), deep]);
          rows.set(k, (solids.length * 3 + i) * 4, [deep * ONTO * Math.min(Math.max(-s.p[1] / half.y, 0), 1), ...look(s)]);
        });
      });
      rows.send(bursts.length);
      gl.uniform1i(at("looks"), down ? 4 : 2);
      gl.enable(gl.CULL_FACE);
      gl.bindVertexArray(sheet);
      bursts.forEach(({ size }, k) => {
        gl.uniform2f(at("pixel"), fine / size, 0);
        rows.use(k);
        gl.drawElements(gl.TRIANGLES, many, gl.UNSIGNED_SHORT, 0);
      });
      gl.disable(gl.CULL_FACE);
    },
    clear() {
      bursts = [];
    },
  };
  kit.warmMesh(program, sheet, rows);
  return kind;
}
