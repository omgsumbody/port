import gsap from "gsap";
import { PAGE_H, PAGE_W } from "./pages";
import { IN_2025, middle, PALE } from "./table";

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
export type Rect = { x: number; y: number; w: number; h: number };
export type Library = { now: (Rect & { kind: string; teams: number })[]; before: (Rect & { kind: string })[] };

const T = {
  life: 0.1, dive: 0.75, land: 2.2, // the library
  build: 2.95, built: 5.4, // the two tables
  close: 5.88, label: 6.5, cursor: 6.55, press: 7.28, // the token
  dark: 7.34, out: 7.75, more: 9, names: 9.62, back: 10.36, // the whole page, then four of them
  blocks: 11, fly: 11.22, merge: 12.15, teams: 12.85, loose: 13.45, home: 14.15, // the library again
};

const { interpolate } = gsap.utils;
const EASE = Object.fromEntries(["none", "sine.inOut", "power1.inOut", "power2.in", "power2.out", "power2.inOut", "power3.out", "power3.inOut", "back.out(1.6)", "back.out(2.4)"].map((name) => [name, gsap.parseEase(name)]));
/** How much of something that begins at `from` and takes `long` is done, from 0 to 1. */
const at = (t: number, from: number, long: number, ease = "power2.inOut") => EASE[ease](Math.min(1, Math.max(0, (t - from) / long)));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const mixed = (a: Rect, b: Rect, p: number): Rect => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p) });

/** What lies in the middle of the picture, and how near it is. */
type Camera = { x: number; y: number; z: number };
/** From one place to the next. One point stays in sight all the way: it moves evenly across the picture while everything grows or shrinks. */
const fly = (a: Camera, b: Camera, [x, y]: [number, number], p: number): Camera => {
  const z = a.z * (b.z / a.z) ** p;
  return { x: x - mix((x - a.x) * a.z, (x - b.x) * b.z, p) / z, y: y - mix((y - a.y) * a.z, (y - b.y) * b.z, p) / z, z };
};
type Drawn = (HTMLElement | SVGElement) & ElementCSSInlineStyle;
const look = (one: Drawn, { x, y, z }: Camera) => (one.style.transform = `translate(${VIEW_W / 2 - x * z}px, ${VIEW_H / 2 - y * z}px) scale(${z})`);
const place = (one: Drawn, { x, y, w, h }: Rect) => Object.assign(one.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, borderRadius: `${Math.min(12, (w + 6) / 6)}px` });
const show = (one: Drawn, much: number) => {
  one.style.opacity = String(much);
  one.style.visibility = much > 0.002 ? "visible" : "hidden";
};

/** Two outlines made of the same steps, number by number. */
function drawn(a: string, b: string): (p: number) => string {
  const [from, to] = [a, b].map((d) => d.match(/[a-z]|-?\d*\.?\d+/gi) ?? []);
  if (from.length !== to.length) return (p) => (p < 0.5 ? a : b);
  return (p) => from.map((step, i) => (isNaN(Number(step)) ? step : mix(Number(step), Number(to[i]), p).toFixed(3))).join(" ");
}

/** Everything in which two states of the same drawing differ, as something to go through from 0 to 1. */
function between(now: Element, then: Element): ((p: number) => void)[] {
  const [from, to] = [now, then].map((one) => [...one.querySelectorAll<SVGElement>("*")]);
  if (from.length !== to.length) return [];
  return from.flatMap((one, i) => {
    const acts: ((p: number) => void)[] = [];
    for (const name of ["fill", "stroke", "x", "y", "width", "height", "d", "stroke-dasharray"]) {
      const [a, b] = [one.getAttribute(name), to[i].getAttribute(name)];
      if (a === null || b === null || a === b) continue;
      const way = name === "d" ? drawn(a, b) : (interpolate(a, b) as (p: number) => string | number);
      acts.push((p) => one.setAttribute(name, p === 0 ? a : String(way(p))));
    }
    for (const name of ["transform", "opacity", "clipPath"] as const) {
      const [a, b] = [one.style[name], to[i].style[name]];
      if (!a || !b || a === b) continue;
      const way = interpolate(a, b) as (p: number) => string | number;
      acts.push((p) => (one.style[name] = p === 0 ? a : String(way(p))));
    }
    if (one.tagName === "text" && one.textContent !== to[i].textContent) {
      const [a, b] = [one.textContent, to[i].textContent];
      acts.push((p) => (one.textContent = p < 0.5 ? a : b));
    }
    return acts;
  });
}

// What the token changes, and into what. Only what lies behind the content, and what is written on it. A blue surface is something to
// press or a value, and stays exactly as it is. Blue words and outlines get lighter, so they can still be read.
const DARK: Record<string, string> = {
  "#323846": "#F2F4F7", "#333": "#F2F4F7", "#333333": "#F2F4F7", "#313847": "#F2F4F7", "#666666": "#B6BFCC", "#999999": "#93A0B1", "#8a949f": "#93A0B1",
  "#cfd7df": "#3D4859", "#c9d1d9": "#4A566A", "#ebeff3": "#2C3646", "#f5f7f9": "#171D27", "#e3e8ed": "#3A4557", "#e6f1fd": "#1D3A5E", [PALE.toLowerCase()]: "#1B2C45",
  "#1a5724": "#A5DDB0", "#bfe8c6": "#21492B", "#7a5c00": "#F5D27E", "#ffefd5": "#4A3B14", "#dbf2d3": "#2B4A31", "#44812f": "#7FCB66", "#104f95": "#8FC0F5", "#a9c7ea": "#2F4B70",
};
function darken(part: Element) {
  if (part.closest("mask, clipPath, defs")) return;
  const line = part.tagName === "text" || part.tagName === "path"; // words and small signs
  const filled = part.getAttribute("fill")?.toLowerCase() === "#1565bc"; // its outline is no outline
  for (const name of ["fill", "stroke"]) {
    const colour = part.getAttribute(name)?.toLowerCase() ?? "";
    const white = colour === "#fff" || colour === "white";
    const to = white ? (name === "fill" && /rect|circle/.test(part.tagName) ? "#1C2330" : undefined) : colour === "#1565bc" ? (line || (name === "stroke" && !filled) ? "#6FAEF0" : undefined) : DARK[colour];
    if (to) part.setAttribute(name, to);
  }
}

export function film(root: HTMLElement, { now, before }: Library): (t: number) => void {
  const all = <E extends Drawn = SVGElement>(select: string) => [...root.querySelectorAll<E>(select)];
  const one = <E extends Drawn = HTMLElement>(select: string) => root.querySelector<E>(select)!;

  // ─── The library ───
  const library = one("[data-library]");
  const tiles = all<HTMLElement>("[data-tile]");
  const old = all<HTMLElement>("[data-old]");
  const centre = ({ x, y, w, h }: Rect) => [x + w / 2, y + h / 2] as [number, number];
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

  // The first row arrives as the small drawing, four times as big, and becomes a row of the table.
  const part = (name: string) => one<SVGElement>(`[data-row="${name}"]`);
  const [plain, above, below] = [part("pale"), part("above"), part("under")];
  /** Where a part comes from, seen from its own middle: [middle of the small drawing] and how much bigger it is there. */
  const moves = (
    [
      ["tick", 17, 0, 36, 0, 40 / 14],
      ["face", 51, 0, 108, 0, 30 / 13],
      ["short", 51, 0, 108, 0, 30 / 13],
      ["name", 106, -7, 198, -15.6, 1.5],
      ["role", 113, 7.6, 184, 14.4, 1.5],
      ["bar", 198, -15.6, 198, -15.6, 1],
      ["line", 184, 14.4, 184, 14.4, 1],
      ["says", 228, 0, 308, 0, 96 / 44],
      ["press", 323, 0, 372, 0, 1.2],
      ["more", 384, 0, 384, 0, 2.88],
    ] as const
  ).map(([name, x, y, fromX, fromY, big]) => ({ name, part: part(name), x, y: Y + y, dx: fromX - x, dy: fromY - y, big }));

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
  if (!night.dataset.done) {
    night.querySelectorAll("*").forEach(darken);
    night.querySelectorAll("[data-ground]").forEach((ground) => ground.setAttribute("fill", "#10151D"));
    // The bars of the page have a light shadow, which would be a bright line here.
    night.querySelectorAll('[filter^="url(#filter"]').forEach((bar) => bar.removeAttribute("filter"));
    night.dataset.done = "yes";
  }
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
  // Everyone in 2026 grows out of a component of 2025 close by, one of the same kind if there is any. The others go into their neighbour.
  const way = (i: number, j: number) => Math.hypot(centre(before[i])[0] - centre(now[j])[0], centre(before[i])[1] - centre(now[j])[1]);
  const seed: number[] = [];
  const grows = new Map<number, number>();
  for (const [i, j] of before.flatMap((_, i) => now.map((_, j) => [i, j, way(i, j) + (before[i].kind === now[j].kind ? 0 : 150)])).sort((a, b) => a[2] - b[2])) {
    if (grows.has(i) || seed[j] !== undefined) continue;
    grows.set(i, j);
    seed[j] = i;
  }
  const next = before.map((_, i) => now.map((_, j) => j).sort((a, b) => way(i, a) - way(i, b))[0]);
  const stats = all<HTMLElement>("[data-stat]");
  const [then, rolls] = [one("[data-then]"), all<HTMLElement>("[data-roll]")];
  const hang = now.map((_, j) => (j * 7) % 9 < 4 && j < 45 ? [((j * 5) % 7) - 3 || 2, ((j * 3) % 5) - 2, 2.5 + (j % 3)] : null);
  const hanging = hang.flatMap((it, j) => (it ? [j] : [])).slice(0, 20);

  const drawLibrary = (t: number) => {
    const early = t < T.land + 0.1;
    library.style.display = early || t > T.blocks ? "" : "none";
    if (!early && t <= T.blocks) return;
    look(library, early ? fly(whole, inRow, row, at(t, T.dive, T.land - T.dive, "power3.inOut")) : fly(beside, whole, [VIEW_W / 2, VIEW_H / 2], at(t, T.home, SECONDS - T.home - 0.04, "power3.inOut")));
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

  let rowWas = -1;
  const drawRow = (p: number) => {
    if (p === rowWas) return; // so the token can colour it later on
    rowWas = p;
    const words = Math.min(1, Math.max(0, (p - 0.42) / 0.4));
    for (const { name, part, x, y, dx, dy, big } of moves) {
      const k = 1 - p;
      part.style.transform = name === "bar" || name === "line" ? `translate(${mix(0, name === "bar" ? 106 - 198 : 113 - 184, p)}px, ${mix(0, name === "bar" ? 8.6 : -6.8, p)}px) scale(${mix(1, 0.66, p)})` : `translate(${dx * k}px, ${dy * k}px) scale(${mix(1, big, k)})`;
      part.style.transformOrigin = `${x}px ${y}px`;
      if (name === "bar" || name === "line") part.style.opacity = String(1 - words);
      if (name === "name" || name === "role" || name === "short") part.style.opacity = String(words);
      if (name === "press") part.style.opacity = String(Math.min(1, Math.max(0, (p - 0.78) / 0.2)));
    }
    const high = mix(64, 22.5, p);
    for (const [name, value] of Object.entries({ y: Y - high, height: 2 * high, rx: mix(12, 0, p), fill: interpolate("#E6F1FD", PALE, p) })) plain.setAttribute(name, String(value));
    for (const [line, y] of [[above, Y - high], [below, Y + high]] as const) {
      line.setAttribute("d", `M0 ${y}H400`);
      line.setAttribute("stroke-width", String(mix(3.6, 0.9, p)));
    }
    above.style.opacity = String(1 - words);
  };

  const drawWorld = (t: number) => {
    const seen = t >= T.land + 0.1 && t < T.fly + 0.3;
    world.style.display = sheet.style.display = seen ? "" : "none";
    if (!seen) return;
    const camera =
      t < T.close ? fly(landed, both, rowAt, at(t, T.land + 0.1, 0.84, "power2.inOut")) : t < T.out ? fly(both, close, rowAt, at(t, T.close, 0.95, "power3.inOut")) : t < T.more ? fly(close, full, button, at(t, T.out, 0.92)) : t < T.more + 0.95 ? fly(full, four, [full.x, full.y], at(t, T.more, 0.95)) : fly(four, later, [four.x, four.y], at(t, T.more + 0.95, 1.4, "none"));
    look(world, camera);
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
      box.children[0].textContent = String(steps.filter((beat) => beat <= t + 0.02).length);
      const tick = box.lastElementChild as SVGElement;
      const p = at(t, steps[steps.length - 1] + 0.12, 0.3, "back.out(2.4)");
      tick.style.opacity = String(Math.min(1, p * 2));
      tick.style.transform = `scale(${p})`;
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
