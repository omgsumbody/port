import { at, between, type Camera, centre, count, type Drawn, firstRow, fly, interpolate, kinship, type Library, look, mix, mixed, place, type Rect, show } from "../card-video/motion";
import { IN_2025, middle } from "../card-video/table";

// The three slides as functions of time, like the film they come from (card-video/film.ts). Each one begins with the last picture
// of the one before.

export type StoryNumber = 1 | 2 | 3;
export const STORY_SECONDS: Record<StoryNumber, number> = { 1: 7.5, 2: 7.5, 3: 8 };

export const [STORY_W, STORY_H] = [390, 700];
export const VIEW_H = 600; // the picture is above this, the caption below
export const AREA = { x: 12, y: 74, w: 366, h: 512 }; // where the library is

// The world of the tables and the pages is measured in units of the first page.
export const CARD: Rect = { x: 256, y: 162, w: 498, h: 362 }; // the table's own card on that page
export const TABLE = { x: 280, y: 181, k: 1.125 };
export const UP = 450; // how much higher the card of 2025 is
export const HEADING = 62; // what is written above a card
export const WINDOW = { x: 240, w: 684, h: 640 }; // as much of a page as fits a phone
export const [ACROSS, DOWN] = [WINDOW.w + 50, WINDOW.h + 400]; // from one window to the next

const FOCUS: [number, number] = [STORY_W / 2, 336]; // where the camera puts what it looks at
const X = CARD.x + CARD.w / 2;
const on2026: Camera = { x: X, y: CARD.y + (CARD.h - HEADING) / 2, z: 0.74 };
const on2025: Camera = { ...on2026, y: on2026.y - UP };
const both: Camera = { x: X, y: on2026.y - UP / 2, z: 0.575 };
const token: Camera = { x: X, y: 456, z: 0.74 }; // the table, with room for the token below it
const four: Camera = { x: WINDOW.x + (ACROSS + WINDOW.w) / 2, y: (DOWN + WINDOW.h - 90) / 2, z: 0.241 };
const closer: Camera = { ...four, z: 0.247 };

const PRESS: [number, number] = [STORY_W / 2 + 99 * 1.24, 486]; // the switch
const rowAt: [number, number] = [TABLE.x + 200 * TABLE.k, TABLE.y + middle(0) * TABLE.k];
/** Where in the world something is that is seen at this place of the picture. */
const under = ({ x, y, z }: Camera, [left, up]: [number, number]): [number, number] => [x + (left - FOCUS[0]) / z, y + (up - FOCUS[1]) / z];

type Find = { one: <E extends Drawn = HTMLElement>(select: string) => E; all: <E extends Drawn = HTMLElement>(select: string) => E[] };
const finder = (root: HTMLElement): Find => ({ one: (select) => root.querySelector(select)!, all: (select) => [...root.querySelectorAll(select)] as never[] });
const caption = (one: Find["one"], p: number) => {
  const words = one("[data-caption]");
  show(words, 1 - p);
  words.style.transform = `translate(0, ${8 * p}px)`;
};
const circle = (radius: number, [x, y]: [number, number]) => `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0Z`;

// ─── 1. The library, the row, and the same table twice ───

const A = { life: 0.05, dive: 0.6, land: 2, build: 2.6, up: 3.72, small: 4.25, built: 6.05, apart: 6.12 };

function components(root: HTMLElement, { now }: Library) {
  const { one, all } = finder(root);
  const [library, world] = [one("[data-library]"), one("[data-world]")];
  const tiles = all("[data-tile]");
  const row = centre(now[0]);
  const far = Math.max(...now.map((tile) => Math.hypot(centre(tile)[0] - row[0], centre(tile)[1] - row[1])));
  // It wakes up from the far end towards the row, where the camera goes.
  const life = tiles.map((tile, i) => ({ begins: A.life + 0.7 * (1 - Math.hypot(centre(now[i])[0] - row[0], centre(now[i])[1] - row[1]) / far), acts: between(tile.children[0], tile.children[1]) }));

  const { w, h } = now[0];
  const small = Math.min(0.86 * w, ((h - 0.14 * w) / 72) * 100) / 100; // one unit of the small drawing
  const near = (4 * TABLE.k * on2026.z) / small;
  const whole: Camera = { x: FOCUS[0], y: FOCUS[1], z: 1 };
  const inRow: Camera = { x: row[0], y: row[1], z: near };
  const landed: Camera = { ...on2026, x: rowAt[0], y: rowAt[1] };
  const block: Rect = { x: rowAt[0] - (w * near) / landed.z / 2, y: rowAt[1] - (h * near) / landed.z / 2, w: (w * near) / landed.z, h: (h * near) / landed.z };

  const drawRow = firstRow(root);
  const card = one("[data-card='2026']");
  const steps2026 = Array.from({ length: 6 }, (_, i) => A.build + i * 0.17);
  const steps2025 = Array.from({ length: IN_2025.length }, (_, i) => A.small + (A.built - A.small) * (i / (IN_2025.length - 1)) ** 0.92);
  const pieces = [
    ...all<SVGElement>("[data-in='2025']").map((piece, i) => ({ piece, begins: steps2025[i], little: true })),
    ...all<SVGElement>("[data-in='2026']").map((piece, i) => ({ piece, begins: steps2026[i + 1], little: false })),
  ].map((it) => ({ ...it, frame: it.piece.querySelector<SVGElement>("[data-frame]")! }));
  const [first, second] = [one("[data-card='2025']"), one("[data-heading='2025']")];
  const heading = one("[data-heading='2026']");
  const counts = all("[data-count]").map((box) => ({ box, steps: box.dataset.count === "28" ? steps2025 : steps2026 }));

  return (t: number) => {
    const inside = t < A.land;
    library.style.display = inside ? "" : "none";
    world.style.display = inside ? "none" : "";
    if (inside) {
      const camera = fly(whole, inRow, row, at(t, A.dive, A.land - A.dive, "power3.inOut"));
      look(library, camera, FOCUS);
      const others = 1 - at(t, A.land - 0.5, 0.42, "power1.inOut");
      tiles.forEach((tile, i) => {
        // What has left the picture isn't drawn any more.
        const { x, y, w, h } = now[i];
        const [left, up] = [FOCUS[0] + (x - camera.x) * camera.z, FOCUS[1] + (y - camera.y) * camera.z];
        const seen = left < STORY_W && up < VIEW_H && left + w * camera.z > 0 && up + h * camera.z > 0;
        show(tile, seen ? (i ? others : 1) : 0);
        if (seen) life[i].acts.forEach((act) => act(at(t, life[i].begins, 0.45)));
      });
      return;
    }
    const lands = at(t, A.land, 0.62, "power2.inOut");
    look(world, t < A.up ? fly(landed, on2026, rowAt, lands) : t < A.apart ? fly(on2026, on2025, [X, on2026.y], at(t, A.up, 0.62)) : fly(on2025, both, [X, both.y], at(t, A.apart, 0.72)), FOCUS);
    // The block of the library becomes the card of the table.
    place(card, mixed(block, CARD, lands));
    card.style.borderRadius = `${mix(12 * (near / landed.z) * Math.min(1, w / 72), 16, lands)}px`;
    drawRow(lands);
    for (const { piece, begins, frame, little } of pieces) {
      const p = at(t, begins - 0.04, little ? 0.2 : 0.3, "power3.out");
      piece.style.visibility = p ? "visible" : "hidden";
      piece.style.opacity = String(Math.min(1, p * 1.6));
      piece.style.transform = `translate(0, ${-14 * (1 - p)}px) scale(${mix(little ? 1.16 : 1.04, 1, p)})`;
      frame.style.opacity = String(p * (1 - at(t, begins + 0.16, 0.26, "power1.inOut")));
    }
    show(heading, at(t, A.build - 0.16, 0.3));
    show(first, at(t, A.up, 0.3));
    show(second, at(t, A.up, 0.3));
    counts.forEach(({ box, steps }) => count(box, steps, t));
  };
}

// ─── 2. One token, four pages ───

const B = { close: 0.3, page: 0.65, label: 1.25, hand: 1.45, press: 2.4, dark: 2.47, out: 3.35, names: 4.3 };

function tokens(root: HTMLElement) {
  const { one, all } = finder(root);
  const [world, night, panel] = [one("[data-world]"), one("[data-night]"), one('[data-token="token"]')];
  const [track, knob, hand, ripple] = [one('[data-token="track"]'), one('[data-token="knob"]'), one("[data-cursor]"), one("[data-ripple]")];
  const [pages, names, only, first, card] = [all("[data-page]"), all("[data-name]"), all("[data-only]"), one("[data-first]"), one("[data-card='2026']")];
  const switchAt = under(token, PRESS);

  return (t: number) => {
    const away = at(t, B.out, 1.15, "power2.inOut");
    look(world, t < B.out ? fly(both, token, [X, CARD.y + CARD.h / 2], at(t, B.close, 0.9, "power3.inOut")) : t < B.out + 1.15 ? fly(token, four, [X, CARD.y + CARD.h / 2], away) : fly(four, closer, [four.x, four.y], at(t, B.out + 1.15, STORY_SECONDS[2] - B.out - 1.15, "none")), FOCUS);
    only.forEach((it) => show(it, 1 - at(t, B.close, 0.35)));
    const page = at(t, B.page, 0.45, "power1.inOut");
    pages.forEach((it, i) => show(it, i ? (t > B.press ? 1 : 0) : page));
    card.style.borderRadius = `${mix(16, 8, page)}px`;
    show(first, page < 1 ? 1 : 0); // it is on the page as well
    names.forEach((name, i) => show(name, at(t, B.names + i * 0.08, 0.4, "power2.out")));

    // The dark comes out of the switch: over the first page, then over the others while the camera draws back.
    const spreads = 520 * at(t, B.dark, 0.95, "none") ** 1.7 + 1700 * at(t, B.out + 0.1, 1.15, "sine.inOut");
    show(night, spreads ? 1 : 0);
    night.style.clipPath = spreads < 2200 ? `path("${circle(spreads, switchAt)}")` : "none";

    const there = at(t, B.label, 0.36, "back.out(1.6)");
    const gives = at(t, B.press - 0.06, 0.06) - at(t, B.press + 0.08, 0.2);
    const on = at(t, B.press, 0.24);
    show(panel, Math.min(1, there * 1.5));
    panel.style.transform = `translate(${STORY_W / 2 - 131}px, ${mix(PRESS[1], FOCUS[1], away) - 23 + 16 * (1 - there)}px) scale(${mix(1.24, 1, away) * mix(0.9, 1, there)})`;
    track.style.background = interpolate(interpolate("#768292", "#1565BC", on) as string, "#0B3A70", gives) as string;
    track.style.transform = `scale(${1 - 0.06 * gives})`;
    knob.style.transform = `translate(${18 * on}px, 0)`;
    const [comes, goes] = [at(t, B.hand, 0.7, "power3.inOut"), at(t, B.press + 0.35, 0.55, "power2.in")];
    show(hand, at(t, B.hand, 0.2) - at(t, B.press + 0.55, 0.3));
    hand.style.transform = `translate(${mix(mix(372, PRESS[0] + 3, comes), 372, goes)}px, ${mix(mix(330, PRESS[1] + 3, comes), 590, goes)}px) scale(${1 - 0.12 * gives})`;
    const wide = at(t, B.press - 0.02, 0.45, "power2.out");
    show(ripple, wide > 0 && wide < 1 ? 0.3 * (1 - wide) : 0);
    ripple.style.transform = `translate(${PRESS[0] - 20}px, ${PRESS[1] - 20}px) scale(${mix(0.4, 1.7, wide)})`;
  };
}

// ─── 3. The library: 79 components, then 47, and what it comes to ───

const C = { back: 0.2, blocks: 0.85, fly: 1.1, merge: 2.35, gather: 3.95, sign: 4.62, results: 4.85 };

function library(root: HTMLElement, { now, before }: Library) {
  const { one, all } = finder(root);
  const [world, night, panel, track, knob] = [one("[data-world]"), one("[data-night]"), one('[data-token="token"]'), one('[data-token="track"]'), one('[data-token="knob"]')];
  const [tiles, old, sheets, names] = [all("[data-tile]"), all("[data-old]"), all("[data-page]"), all("[data-name]")];
  const [sign, by, results, rules] = [one("[data-sign]"), one("[data-by]"), all("[data-result]"), all("[data-rule]")];
  const switchAt = under(closer, [STORY_W / 2 + 99, FOCUS[1]]);

  // Each window is cut into 20 blocks. Together that is one more than the library had components in 2025.
  const cells = Array.from({ length: 80 }, (_, i): Rect => {
    const [side, tier, n] = [Math.floor(i / 20) % 2, i >= 40 ? 1 : 0, i % 20];
    const [w, h] = [(WINDOW.w * closer.z) / 4, (WINDOW.h * closer.z) / 5];
    return { x: FOCUS[0] + (WINDOW.x + side * ACROSS - closer.x) * closer.z + (n % 4) * w + 1, y: FOCUS[1] + (tier * DOWN - closer.y) * closer.z + Math.floor(n / 4) * h + 1, w: w - 2, h: h - 2 };
  }).sort((a, b) => a.y - b.y || a.x - b.x);
  const order = before.map((_, i) => i).sort((a, b) => before[a].y - before[b].y || before[a].x - before[b].x);
  const rank = before.map((_, i) => order.indexOf(i) / before.length);
  const cut = before.map((_, i) => cells[order.indexOf(i)]);
  const { seed, grows, next } = kinship(before, now);
  const late = (j: number) => C.merge + (0.2 * (now[j].y - AREA.y)) / AREA.h;
  const into: [number, number] = [STORY_W / 2, 153]; // the middle of Mesh's logo
  const way = now.map((tile) => Math.hypot(centre(tile)[0] - into[0], centre(tile)[1] - into[1]));
  const longest = Math.max(...way);

  return (t: number) => {
    caption((select) => one(select), at(t, C.gather + 0.1, 0.4, "power2.in"));

    // The token goes off again, and the light comes back from the switch.
    const light = 1500 * at(t, C.back + 0.05, 0.62, "sine.inOut");
    const fades = 1 - at(t, C.blocks + 0.1, 0.3);
    const leaves = at(t, C.blocks - 0.1, 0.25);
    show(panel, 1 - leaves);
    world.style.display = fades ? "" : "none";
    if (fades) {
      look(world, closer, FOCUS);
      show(night, light < 1500 ? 1 : 0);
      night.style.clipPath = light ? `path(evenodd, "M-99 -199H2999V2199H-99Z ${circle(light, switchAt)}")` : "none";
      sheets.forEach((it) => show(it, fades));
      names.forEach((it) => show(it, 1 - at(t, C.blocks - 0.1, 0.25)));
      const off = at(t, C.back - 0.04, 0.24);
      panel.style.transform = `translate(${STORY_W / 2 - 131}px, ${FOCUS[1] - 23}px) scale(${1 - 0.06 * leaves})`;
      track.style.background = interpolate("#1565BC", "#768292", off) as string;
      knob.style.transform = `translate(${18 * (1 - off)}px, 0)`;
    }

    tiles.forEach((tile, j) => {
      const merged = at(t, late(j), 0.56);
      const leaves = at(t, C.gather + (0.3 * way[j]) / longest, 0.55, "power2.in");
      show(tile, t < late(j) || leaves === 1 ? 0 : 1 - at(leaves, 0.82, 0.18, "none"));
      if (t < late(j) || leaves === 1) return;
      place(tile, merged === 1 ? now[j] : mixed(before[seed[j]], now[j], merged));
      (tile.children[0] as SVGElement).style.opacity = String(before[seed[j]].kind === now[j].kind ? 1 : at(t, late(j) + 0.06, 0.26));
      const [x, y] = centre(now[j]);
      tile.style.transform = leaves ? `translate(${(into[0] - x) * leaves}px, ${(into[1] - y) * leaves}px) scale(${mix(1, 0.08, leaves)})` : "";
    });
    old.forEach((tile, i) => {
      const k = rank[i];
      const there = at(t, C.blocks + k * 0.2, 0.24, "power2.out");
      const j = grows.get(i);
      const starts = late(j ?? next[i]);
      const gone = at(t, starts + 0.02, j === undefined ? 0.36 : 0.22);
      const same = j !== undefined && t >= starts && before[i].kind === now[j].kind;
      show(tile, same ? 0 : there * (1 - gone));
      if (!there || gone === 1 || same) return;
      // The one something grows out of only leaves its drawing on it. The others move into their neighbour.
      const parent = j !== undefined && t >= starts;
      tile.style.background = parent ? "none" : "#fff";
      tile.style.zIndex = parent ? "1" : "";
      place(tile, t < C.merge ? mixed(cut[i], before[i], at(t, C.fly + k * 0.3, 0.7, "power3.inOut")) : mixed(before[i], now[j ?? next[i]], j === undefined ? 0.8 * gone : at(t, starts, 0.56)));
      tile.style.transform = `scale(${mix(0.82, 1, there)})`;
    });

    // Everything goes into Mesh's logo, and the results stay.
    const signed = at(t, C.sign, 0.45, "back.out(1.6)");
    show(sign, Math.min(1, signed * 1.4));
    sign.style.transform = `scale(${mix(0.7, 1, signed)})`;
    show(by, at(t, C.sign + 0.2, 0.4, "power2.out"));
    results.forEach((result, i) => {
      const p = at(t, C.results + i * 0.22, 0.5, "power3.out");
      show(result, p);
      result.style.transform = `translate(0, ${16 * (1 - p)}px)`;
    });
    rules.forEach((rule, i) => show(rule, at(t, C.results + 0.2 + i * 0.22, 0.4, "power2.out")));
  };
}

export const storyOf = (story: StoryNumber, root: HTMLElement, blocks: Library): ((t: number) => void) => (story === 1 ? components(root, blocks) : story === 2 ? tokens(root) : library(root, blocks));
