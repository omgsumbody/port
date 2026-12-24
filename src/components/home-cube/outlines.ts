import { LETTERING } from "./lettering";
import type { Obstacle } from "./motion";

// Solid shapes for the cube to meet, as closed outlines running clockwise on screen.
type Point = [number, number];
type Loop = Point[];
type Box = { left: number; top: number; width: number; height: number };

const area = (loop: Loop) =>
  loop.reduce((sum, [x, y], i) => {
    const [nx, ny] = loop[(i + 1) % loop.length];
    return sum + (x * ny - nx * y) / 2;
  }, 0);

/** The straight lines that make up some loops, leaving out any that nothing can reach. */
function lines(loops: Loop[], floor = Infinity) {
  return loops.flatMap((loop) =>
    loop.flatMap(([x, y], i): [number, number, number, number][] => {
      const [nx, ny] = loop[(i + 1) % loop.length];
      return Math.min(y, ny) < floor ? [[x, y, nx, ny]] : []; // nothing gets below the floor to touch the rest
    }),
  );
}

function solid(id: string, lively: boolean, { left, top, width, height }: Box, edges: [number, number, number, number][]): Obstacle {
  const xs = edges.flatMap(([x, , nx]) => [x, nx]);
  const ys = edges.flatMap(([, y, , ny]) => [y, ny]);
  const around = { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
  return { id, lively, lines: new Float32Array(edges.flat()), ...around, middle: { x: left + width / 2, y: top + height / 2 }, size: 1, swell: 0 };
}

/** A rectangle with round corners; a radius of half its height makes a pill. */
export function roundedBox(id: string, lively: boolean, box: Box, radius: number): Obstacle {
  const { left, top, width, height } = box;
  const r = Math.min(radius, width / 2, height / 2);
  const loop: Loop = [];
  const corners: [number, number, number][] = [
    [left + width - r, top + r, -Math.PI / 2],
    [left + width - r, top + height - r, 0],
    [left + r, top + height - r, Math.PI / 2],
    [left + r, top + r, Math.PI],
  ];
  for (const [cx, cy, from] of corners) {
    for (let i = 0; i <= 8; i++) {
      const a = from + (i / 8) * (Math.PI / 2);
      loop.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  }
  return solid(id, lively, box, lines([loop]));
}

/** The outer edges of the lettering, flattened to short straight lines, in its own units. */
const LETTERS: Loop[] = (() => {
  const loops = LETTERING.d.split("Z").filter(Boolean).map((part) => {
    const n = part.match(/-?\d*\.?\d+/g)!.map(Number);
    const loop: Loop = [[n[0], n[1]]];
    for (let i = 2; i < n.length; i += 6) {
      const [x0, y0] = loop[loop.length - 1];
      const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6);
      // As many pieces as it takes to stay within a third of a unit (an eighth of a pixel) of the curve.
      const bend = Math.max(Math.hypot(x0 - 2 * x1 + x2, y0 - 2 * y1 + y2), Math.hypot(x1 - 2 * x2 + x3, y1 - 2 * y2 + y3));
      const pieces = Math.max(1, Math.ceil(Math.sqrt((0.75 * bend) / 0.33)));
      for (let k = 1; k <= pieces; k++) {
        const t = k / pieces;
        const u = 1 - t;
        const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
        loop.push([a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3]);
      }
    }
    const [first, last] = [loop[0], loop[loop.length - 1]];
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.5) loop.pop();
    return loop;
  });
  // Nothing can get inside the holes in the a's and the P: a loop within another one is a hole.
  const within = ([x, y]: Point, loop: Loop) =>
    loop.reduce((odd, [ax, ay], i) => {
      const [bx, by] = loop[(i + 1) % loop.length];
      return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !odd : odd;
    }, false);
  return loops.filter((loop) => !loops.some((other) => other !== loop && within(loop[0], other))).map((loop) => (area(loop) < 0 ? loop.reverse() : loop));
})();

/**
 * The lettering where it stands on screen: `box` is the drawn name. It is one thing to hit, but cut
 * into upright slices, so that each has a snug box around it and only the near ones need checking.
 */
export function letteringOutline(id: string, box: Box, floor: number, slices = 14): Obstacle[] {
  const scale = box.width / LETTERING.width;
  const edges = lines(LETTERS.map((loop) => loop.map(([x, y]): Point => [box.left + x * scale, box.top + y * scale])), floor);
  const slice = ([x, , nx]: number[]) => Math.min(Math.max(Math.floor((((x + nx) / 2 - box.left) / box.width) * slices), 0), slices - 1);
  return Array.from({ length: slices }, (_, i) => edges.filter((edge) => slice(edge) === i))
    .filter((some) => some.length > 0)
    .map((some) => solid(id, true, box, some));
}
