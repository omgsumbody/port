import { at, between, type Camera, centre, count, type Drawn, firstRow, fly, goDark, interpolate, kinship, type Library, look, mix, mixed, place, show } from "./motion";
import { PAGE_H, PAGE_W } from "./pages";
import { IN_2025, middle } from "./table";

// The film as a function of time: draw(seconds) puts everything where it belongs at that moment, so every frame can be drawn on
// its own and the last one is the first one again.
//
//    0.0  The library, every component as big as it is used, comes alive. The camera flies into the table row.
//    2.3  The row lands in a table. The same table is made of 28 small components and of 6 big ones.
//    5.9  The camera moves into the finished table, which is part of a page. Somebody switches one token on.
//    7.3  Its surfaces go dark, then those of the whole page, then of three more. What can be pressed stays blue all the time.
//   10.5  Off again. The pages become the blocks of the library: 79, then 47, and then the first picture.

export const [VIEW_W, VIEW_H, SECONDS] = [960, 480, 15];
export const TABLE = { x: 280, y: 181, k: 1.125, left: -240 }; // on the page, and where the one of 2025 stands
export const SPACE = 100; // between two pages
export type { Library } from "./motion";

const T = {
  life: 0.1, dive: 0.75, land: 2.2, // the library
  build: 2.95, built: 5.4, // the two tables
  close: 5.88, label: 6.5, cursor: 6.55, press: 7.28, // the token
  dark: 7.34, out: 7.75, more: 9, names: 9.62, back: 10.36, // the whole page, then four of them
  blocks: 11, fly: 11.22, merge: 12.15, teams: 12.85, loose: 13.45, home: 14.15, // the library again
};

export function film(root: HTMLElement, { now, before }: Library): (t: number) => void {
  const all = <E extends Drawn = SVGElement>(select: string) => [...root.querySelectorAll<E>(select)];
  const one = <E extends Drawn = HTMLElement>(select: string) => root.querySelector<E>(select)!;

  // ─── The library ───
  const library = one("[data-library]");
  const tiles = all<HTMLElement>("[data-tile]");
  const old = all<HTMLElement>("[data-old]");
  const row = centre(now[0]);
  const far = Math.max(...now.map((tile) => Math.hypot(VIEW_W - centre(tile)[0], centre(tile)[1])));
  const life = tiles.map((tile, i) => {
    const [x, y] = centre(now[i]);
    return { begins: T.life + (0.85 * Math.hypot(VIEW_W - x, y)) / far, acts: between(tile.children[0], tile.children[1]) };
  });
  const whole: Camera = { x: VIEW_W / 2, y: VIEW_H / 2, z: 1 };
  const inRow: Camera = { x: row[0], y: row[1], z: 7.4 };
  const beside: Camera = { x: 480 - (622 - 480) / 0.66, y: 240, z: 0.66 }; // on the right, next to the numbers

  // ─── The tables and the pages, all in one world ───
  const world = one("[data-world]");
  const sheet = one("[data-sheet]");
  const unit = (now[0].w * 0.86 * inRow.z) / 100; // one unit of the small drawing, at the end of the flight
  const Y = middle(0);
  const onPage = (x: number, y: number): [number, number] => [TABLE.x + x * TABLE.k, TABLE.y + y * TABLE.k];
  const [rowAt, button] = [onPage(200, Y), onPage(323, Y)];
  const landed: Camera = { x: rowAt[0], y: rowAt[1], z: unit / 4 / TABLE.k };
  const both: Camera = { x: 245, y: 350, z: 0.87 };
  const close: Camera = { x: rowAt[0], y: rowAt[1] + 104, z: 1.43 }; // the whole table, with room for the token below it
  const full: Camera = { x: PAGE_W / 2, y: 345, z: 0.65 };
  const four: Camera = { x: PAGE_W + SPACE / 2, y: PAGE_H + SPACE / 2, z: 0.287 };
  const later: Camera = { ...four, z: 0.282 };

  const drawRow = firstRow(root);
  const beats = Array.from({ length: IN_2025.length }, (_, i) => T.build + (T.built - T.build) * ((i + 1) / IN_2025.length) ** 0.9);
  const pieces = [
    ...all("[data-in='2025']").map((piece, i) => ({ piece, begins: beats[i], small: true })),
    ...all("[data-in='2026']").map((piece, i) => ({ piece, begins: beats[i + 1], small: false })),
  ].map((it) => ({ ...it, frame: it.piece.querySelector<SVGElement>("[data-frame]")! }));
  const counts = all<HTMLElement>("[data-count]").map((box) => ({ box, many: Number(box.dataset.count) }));
  const only = all<HTMLElement>("[data-only]"); // what belongs to the two tables only
  const page = one("[data-page='0']");
  const names = all<HTMLElement>("[data-name]");

  // The same pages with the token on lie right above the others. A circle around the switch lets them through.
  const night = one("[data-night]");
  goDark(night);
  /** Where on the pages something is that is seen at this place of the picture. */
  const under = ({ x, y, z }: Camera, [left, up]: [number, number]) => [x + (left - VIEW_W / 2) / z, y + (up - VIEW_H / 2) / z];
  const [LOW, BIG] = [439, 1.36]; // how low the token is while one page is in sight, and how big next to the table
  const pressAt: [number, number] = [VIEW_W / 2 + 99 * BIG, LOW];
  const [onAt, offAt] = [under(close, pressAt), under(later, [VIEW_W / 2 + 99, VIEW_H / 2])];

  // ─── The token ───
  const [token, track, knob] = ["token", "track", "knob"].map((name) => one(`[data-token="${name}"]`));
  const [cursor, ripple] = [one("[data-cursor]"), one("[data-ripple]")];

  // ─── The blocks ───
  // Each page is cut into 20 blocks. Together that is one more than the library had components in 2025.
  const toLibrary = (x: number, y: number) => [beside.x + (x - VIEW_W / 2) / beside.z, beside.y + (y - VIEW_H / 2) / beside.z];
  const cells = Array.from({ length: 80 }, (_, i) => {
    const [side, tier, n] = [Math.floor(i / 20) % 2, i >= 40 ? 1 : 0, i % 20];
    const [w, h] = [(PAGE_W * later.z) / 5, (PAGE_H * later.z) / 4];
    const x = VIEW_W / 2 + (side * (PAGE_W + SPACE) - later.x) * later.z + (n % 5) * w;
    const y = VIEW_H / 2 + (tier * (PAGE_H + SPACE) - later.y) * later.z + Math.floor(n / 5) * h;
    const [left, up] = toLibrary(x + 1.5, y + 1.5);
    return { x: left, y: up, w: (w - 3) / beside.z, h: (h - 3) / beside.z };
  }).sort((a, b) => a.x - b.x || a.y - b.y);
  const order = before.map((_, i) => i).sort((a, b) => centre(before[a])[0] - centre(before[b])[0] || before[a].y - before[b].y);
  const cut = before.map((_, i) => cells[order.indexOf(i)]);
  const { seed, grows, next } = kinship(before, now);
  const stats = all<HTMLElement>("[data-stat]");
  const [then, rolls] = [one("[data-then]"), all<HTMLElement>("[data-roll]")];
  const hang = now.map((_, j) => (j * 7) % 9 < 4 && j < 45 ? [((j * 5) % 7) - 3 || 2, ((j * 3) % 5) - 2, 2.5 + (j % 3)] : null);
  const hanging = hang.flatMap((it, j) => (it ? [j] : [])).slice(0, 20);

  const drawLibrary = (t: number) => {
    const early = t < T.land + 0.1;
    library.style.display = early || t > T.blocks ? "" : "none";
    if (!early && t <= T.blocks) return;
    look(library, early ? fly(whole, inRow, row, at(t, T.dive, T.land - T.dive, "power3.inOut")) : fly(beside, whole, [VIEW_W / 2, VIEW_H / 2], at(t, T.home, SECONDS - T.home - 0.04, "power3.inOut")), [VIEW_W / 2, VIEW_H / 2]);
    const late = (j: number) => T.merge + (0.18 * now[j].x) / VIEW_W;
    const merges = (j: number) => (early ? 1 : at(t, late(j), 0.56, "power2.inOut"));
    tiles.forEach((tile, j) => {
      const merged = merges(j);
      place(tile, merged === 1 ? now[j] : mixed(before[seed[j]], now[j], merged));
      show(tile, early || t >= T.merge ? 1 : 0);
      life[j].acts.forEach((act) => act(early ? at(t, life[j].begins, 0.5) : 0));
      const others = early || now[j].teams === 7 ? 0 : at(t, T.teams, 0.35) - at(t, T.loose - 0.05, 0.35);
      tile.style.background = others ? `rgba(255,255,255,${1 - 0.72 * others})` : "#fff";
      (tile.children[0] as SVGElement).style.opacity = String((1 - 0.72 * others) * (early || before[seed[j]].kind === now[j].kind ? 1 : at(t, late(j) + 0.06, 0.26)));
      const n = hanging.indexOf(j);
      const [turn, x, y] = hang[j] ?? [0, 0, 0];
      const off = early || n < 0 ? 0 : at(t, T.loose + n * 0.008, 0.3, "back.out(1.6)") - (n % 3 === 0 && n < 21 ? at(t, T.loose + 0.36 + n * 0.012, 0.26, "power3.inOut") : at(t, T.home + n * 0.012, 0.4, "power3.inOut"));
      tile.style.transform = off ? `translate(${x * off}px, ${y * off}px) rotate(${turn * 1.5 * off}deg)` : "";
      tile.style.boxShadow = off > 0.01 ? `0 ${6 * off}px ${14 * off}px rgba(27,35,48,${0.16 * off})` : "";
      tile.style.zIndex = off > 0.01 ? "2" : "";
    });
    old.forEach((tile, i) => {
      const k = order.indexOf(i) / before.length;
      const there = at(t, T.blocks + k * 0.22, 0.24, "power2.out");
      const j = grows.get(i);
      const gone = at(t, late(j ?? next[i]) + 0.02, j === undefined ? 0.36 : 0.22);
      show(tile, early || (j !== undefined && t >= T.merge && before[i].kind === now[j].kind) ? 0 : there * (1 - gone));
      if (early || !there || gone === 1) return;
      // The one something grows out of only leaves its drawing on it, and that fades. The others move into their neighbour.
      tile.style.background = j !== undefined && t >= T.merge ? "none" : "#fff";
      tile.style.zIndex = j !== undefined && t >= T.merge ? "1" : "";
      place(tile, t < T.merge ? mixed(cut[i], before[i], at(t, T.fly + k * 0.24, 0.62, "power3.inOut")) : mixed(before[i], now[j ?? next[i]], j === undefined ? 0.8 * gone : merges(j)));
      tile.style.transform = `scale(${mix(0.82, 1, there)})`;
    });
  };

  const drawWorld = (t: number) => {
    const seen = t >= T.land + 0.1 && t < T.fly + 0.3;
    world.style.display = sheet.style.display = seen ? "" : "none";
    if (!seen) return;
    const camera =
      t < T.close ? fly(landed, both, rowAt, at(t, T.land + 0.1, 0.84, "power2.inOut")) : t < T.out ? fly(both, close, rowAt, at(t, T.close, 0.95, "power3.inOut")) : t < T.more ? fly(close, full, button, at(t, T.out, 0.92)) : t < T.more + 0.95 ? fly(full, four, [full.x, full.y], at(t, T.more, 0.95)) : fly(four, later, [four.x, four.y], at(t, T.more + 0.95, 1.4, "none"));
    look(world, camera, [VIEW_W / 2, VIEW_H / 2]);
    sheet.style.opacity = t < T.press ? "1" : "0";
    drawRow(at(t, T.land + 0.1, 0.84, "power2.inOut"));

    for (const { piece, begins, frame, small } of pieces) {
      const p = at(t, begins - 0.04, small ? 0.24 : 0.34, "power3.out");
      piece.style.opacity = String(Math.min(1, p * 1.6));
      piece.style.transform = `translate(0, ${-16 * (1 - p)}px) scale(${mix(small ? 1.16 : 1.05, 1, p)})`;
      frame.style.opacity = String(p * (1 - at(t, begins + 0.16, 0.3, "power1.inOut")));
    }
    const leaves = 1 - at(t, T.close + 0.05, 0.4);
    only.forEach((it) => show(it, leaves * at(t, T.build - 0.12, 0.3)));
    for (const { box, many } of counts) {
      const steps = many === 28 ? beats : beats.slice(0, 6);
      count(box, steps, t);
    }

    show(page, at(t, T.close + 0.38, 0.45, "power1.inOut"));
    all<HTMLElement>("[data-page]:not([data-page='0'])").forEach((other) => show(other, t > T.press ? 1 - at(t, T.blocks + 0.14, 0.3) : 0));
    if (t > T.blocks) {
      show(page, 1 - at(t, T.blocks + 0.14, 0.3));
      one("[data-table='2026']").style.opacity = String(1 - at(t, T.blocks + 0.14, 0.3));
    } else one("[data-table='2026']").style.opacity = "1";
    names.forEach((name, i) => {
      const p = at(t, T.names + i * 0.08, 0.4, "power2.out") - at(t, T.blocks, 0.25);
      show(name, p);
    });

    // The dark comes from the switch: over the page while the camera draws back, then over the others. It leaves the same way.
    const spreads = 900 * at(t, T.dark, 1.2, "none") ** 1.9 + 1480 * at(t, T.more + 0.18, 0.78, "sine.inOut");
    const light = 1900 * at(t, T.back + 0.04, 0.56, "sine.inOut");
    night.style.display = spreads > 0 && light < 1900 ? "" : "none";
    const [x, y] = offAt;
    night.style.clipPath = light ? `path(evenodd, "M-99 -99H2999V1999H-99Z M${x - light} ${y}a${light} ${light} 0 1 0 ${2 * light} 0a${light} ${light} 0 1 0 ${-2 * light} 0Z")` : `circle(${spreads}px at ${onAt[0]}px ${onAt[1]}px)`;
  };

  const drawToken = (t: number) => {
    const there = at(t, T.label, 0.34, "back.out(1.6)") * (1 - at(t, T.blocks - 0.05, 0.25));
    show(token, Math.min(1, there * 1.5));
    if (!there) {
      show(cursor, 0);
      show(ripple, 0);
      return;
    }
    const [away, among] = [at(t, T.out, 0.92), at(t, T.more, 0.95)];
    const gives = at(t, T.press - 0.06, 0.06) - at(t, T.press + 0.08, 0.2) + at(t, T.back - 0.1, 0.08) - at(t, T.back + 0.04, 0.2);
    const on = at(t, T.press, 0.24) - at(t, T.back - 0.04, 0.24);
    // Low in the picture while there is one page, then in the middle of all four.
    token.style.transform = `translate(${VIEW_W / 2 - 131}px, ${mix(LOW, VIEW_H / 2, among) - 23 + 14 * (1 - there)}px) scale(${mix(mix(BIG, 1.1, away), 1, among) * mix(0.9, 1, there)})`;
    track.style.background = interpolate(interpolate("#768292", "#1565BC", on) as string, "#0B3A70", gives) as string;
    track.style.transform = `scale(${1 - 0.06 * gives})`;
    knob.style.transform = `translate(${18 * on}px, 0)`;

    // The hand that does it
    const [comes, goes] = [at(t, T.cursor, 0.6, "power3.inOut"), at(t, T.press + 0.3, 0.55, "power2.in")];
    show(cursor, at(t, T.cursor, 0.2) - at(t, T.press + 0.5, 0.3));
    cursor.style.transform = `translate(${mix(mix(850, pressAt[0] + 3, comes), 800, goes)}px, ${mix(mix(300, pressAt[1] + 3, comes), 500, goes)}px) scale(${1 - 0.12 * (t < T.out ? gives : 0)})`;
    const wide = at(t, T.press - 0.02, 0.45, "power2.out");
    show(ripple, wide > 0 && wide < 1 ? 0.3 * (1 - wide) : 0);
    ripple.style.transform = `translate(${pressAt[0] - 20}px, ${pressAt[1] - 20}px) scale(${mix(0.4, 1.7, wide)})`;
  };

  const drawStats = (t: number) => {
    const leaves = at(t, T.home - 0.03, 0.38, "power2.in");
    [T.fly + 0.2, T.teams, T.loose].forEach((begins, i) => {
      const p = at(t, begins, 0.36, "power3.out");
      show(stats[i], Math.min(p, 1 - leaves));
      stats[i].style.transform = `translate(${-22 * leaves}px, ${12 * (1 - p)}px)`;
    });
    const p = at(t, T.merge + 0.1, 0.4, "power3.out");
    then.style.opacity = String(p);
    then.style.transform = `translate(${-12 * (1 - p)}px, 0)`;
    (then.previousElementSibling as HTMLElement).style.color = interpolate("#1b2330", "#5B606B", p) as string;
    rolls.forEach((roll, i) => (roll.textContent = String(Math.round(Number(roll.dataset.roll) * at(t, [T.teams, T.loose][i], 0.5, "power2.out")))));
  };

  return (t) => {
    drawLibrary(t);
    drawWorld(t);
    drawToken(t);
    drawStats(t);
  };
}
