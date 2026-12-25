export type Place = { x: number; y: number; w: number; h: number };

/** Divides a surface among some sizes, the biggest first. Everyone gets as much of it as its size says, and nearly the same shape. */
export function divide(sizes: number[], wide: number, high: number, shape: number): Place[] {
  const all = sizes.reduce((sum, size) => sum + size, 0);
  const areas = sizes.map((size) => (size / all) * (wide / shape) * high);
  const places: Place[] = [];
  let [x, y, w, h] = [0, 0, wide / shape, high];
  while (places.length < areas.length) {
    const side = Math.min(w, h);
    // How far the worst of a line would be from a square.
    const worst = (line: number[]) => {
      const sum = line.reduce((a, b) => a + b, 0);
      return Math.max((side * side * Math.max(...line)) / (sum * sum), (sum * sum) / (side * side * Math.min(...line)));
    };
    const left = areas.slice(places.length);
    let many = 1;
    while (many < left.length && worst(left.slice(0, many + 1)) <= worst(left.slice(0, many))) many++;
    const line = left.slice(0, many);
    const thick = line.reduce((a, b) => a + b, 0) / side;
    let at = 0;
    for (const area of line) {
      const long = area / thick;
      places.push(w >= h ? { x: x * shape, y: y + at, w: thick * shape, h: long } : { x: (x + at) * shape, y, w: long * shape, h: thick });
      at += long;
    }
    if (w >= h) [x, w] = [x + thick, w - thick];
    else [y, h] = [y + thick, h - thick];
  }
  return places;
}
