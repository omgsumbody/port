/*
 * The logo cube's surface: one unbroken skin. The faces are very slightly full and ease into the
 * corners, with no point where flat stops and round starts, which is what makes it look poured
 * rather than machined. The curve is fitted to the outline of public/logo.svg. Colours and the
 * pale lines between them are only painted on (cube.ts); nothing stands proud of the surface.
 *
 * The mesh (cube.ts) and the outline that collides (motion.ts) are both made from it, so what
 * touches is exactly what is drawn. Sizes are in half-cubes: the cube is 2 across.
 */

export type Vec3 = [number, number, number];

const EDGE = 0.38; // how far in from the sides the corners begin to turn
const FLAT = 1 - EDGE;
const FULL = 0.05; // how far it leans toward a ball, for faces that aren't dead flat
const BALL = 1.22; // that ball's radius: a little outside the faces, well inside the corners

// How far out the surface is along a direction. Past FLAT the sides are joined by a cubic curve,
// which starts turning from nothing, instead of by a quarter circle, which starts all at once.
function reach(x: number, y: number, z: number) {
  const [a, b, c] = [Math.abs(x), Math.abs(y), Math.abs(z)];
  const past = (v: number) => (v > FLAT ? v - FLAT : 0);
  let t = 1 / Math.max(a, b, c);
  for (let i = 0; i < 12; i++) {
    const [pa, pb, pc] = [past(a * t), past(b * t), past(c * t)];
    const over = pa * pa * pa + pb * pb * pb + pc * pc * pc - EDGE * EDGE * EDGE;
    if (over < 1e-9) break;
    t -= over / (3 * (pa * pa * a + pb * pb * b + pc * pc * c));
  }
  return t + (BALL / Math.hypot(a, b, c) - t) * FULL;
}

/** The point on the surface in the direction (x, y, z) from the middle. */
export function surface(x: number, y: number, z: number): Vec3 {
  const t = reach(x, y, z);
  return [x * t, y * t, z * t];
}

/** Directions over the six sides, as rows that share their edges; `along` runs from -1 to 1 across a side. */
export function sides(along: number[]): Vec3[][][] {
  const facing: ((a: number, b: number) => Vec3)[] = [
    (a, b) => [a, b, 1],
    (a, b) => [-a, b, -1],
    (a, b) => [1, b, -a],
    (a, b) => [-1, b, a],
    (a, b) => [a, 1, -b],
    (a, b) => [a, -1, b],
  ];
  return facing.map((at) => along.map((b) => along.map((a) => at(a, b))));
}

/** The surface as a sparse set of points, enough to know the cube's outline from any angle. */
export function outlinePoints(): Float32Array {
  // Close together where it bends and far apart where it doesn't. The outline is within a fifth
  // of a pixel of the true one, even on a 27-inch screen.
  const half = [0.4, 0.7, 0.8, 0.87, 0.93, 0.97, 1];
  const all = sides([...half.map((v) => -v).reverse(), 0, ...half]);
  // Every point has a twin on the opposite side of the cube, so three sides tell the whole story.
  return new Float32Array([all[0], all[2], all[4]].flat(2).flatMap(([x, y, z]) => surface(x, y, z)));
}

/** Turned to the logo's pose: yellow on top, red-orange on the left, amber on the right. */
export const LOGO_POSE: [number, number, number, number] = (() => {
  const ax = Math.atan(Math.SQRT1_2) / 2; // tip the top toward us
  const ay = -Math.PI / 8; // after turning a corner to the front
  const [sx, cx, sy, cy] = [Math.sin(ax), Math.cos(ax), Math.sin(ay), Math.cos(ay)];
  return [sx * cy, cx * sy, sx * sy, cx * cy];
})();
