import gsap from "gsap";
import { middle, PALE } from "./table";

// What the film and the story for phones (../stories) are both moved with. Everything is a function of time or of how much of it is done.

export type Rect = { x: number; y: number; w: number; h: number };
export type Library = { now: (Rect & { kind: string; teams: number })[]; before: (Rect & { kind: string })[] };
export const centre = ({ x, y, w, h }: Rect) => [x + w / 2, y + h / 2] as [number, number];

export const { interpolate } = gsap.utils;
const EASE = Object.fromEntries(["none", "sine.inOut", "power1.inOut", "power2.in", "power2.out", "power2.inOut", "power3.out", "power3.inOut", "back.out(1.6)", "back.out(2.4)"].map((name) => [name, gsap.parseEase(name)]));
/** How much of something that begins at `from` and takes `long` is done, from 0 to 1. */
export const at = (t: number, from: number, long: number, ease = "power2.inOut") => EASE[ease](Math.min(1, Math.max(0, (t - from) / long)));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const mixed = (a: Rect, b: Rect, p: number): Rect => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p) });

/** What lies in the middle of the picture, and how near it is. */
export type Camera = { x: number; y: number; z: number };
/** From one place to the next. One point stays in sight all the way: it moves evenly across the picture while everything grows or shrinks. */
export const fly = (a: Camera, b: Camera, [x, y]: [number, number], p: number): Camera => {
  const z = a.z * (b.z / a.z) ** p;
  return { x: x - mix((x - a.x) * a.z, (x - b.x) * b.z, p) / z, y: y - mix((y - a.y) * a.z, (y - b.y) * b.z, p) / z, z };
};
export type Drawn = (HTMLElement | SVGElement) & ElementCSSInlineStyle;
export const look = (one: Drawn, { x, y, z }: Camera, [left, up]: [number, number]) => (one.style.transform = `translate(${left - x * z}px, ${up - y * z}px) scale(${z})`);
export const place = (one: Drawn, { x, y, w, h }: Rect) => Object.assign(one.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, borderRadius: `${Math.min(12, (w + 6) / 6)}px` });
export const show = (one: Drawn, much: number) => {
  one.style.opacity = String(much);
  one.style.visibility = much > 0.002 ? "visible" : "hidden";
};

/** Two outlines made of the same steps, number by number. */
export function drawn(a: string, b: string): (p: number) => string {
  const [from, to] = [a, b].map((d) => d.match(/[a-z]|-?\d*\.?\d+/gi) ?? []);
  if (from.length !== to.length) return (p) => (p < 0.5 ? a : b);
  return (p) => from.map((step, i) => (isNaN(Number(step)) ? step : mix(Number(step), Number(to[i]), p).toFixed(3))).join(" ");
}

/** Everything in which two states of the same drawing differ, as something to go through from 0 to 1. */
export function between(now: Element, then: Element): ((p: number) => void)[] {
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
export function darken(part: Element) {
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
/** Turns a copy of the pages into what they are with the token on. */
export function goDark(night: HTMLElement) {
  if (!night.dataset.done) {
    night.querySelectorAll("*").forEach(darken);
    night.querySelectorAll("[data-ground]").forEach((ground) => ground.setAttribute("fill", "#10151D"));
    // The bars of the page have a light shadow, which would be a bright line here.
    night.querySelectorAll('[filter^="url(#filter"]').forEach((bar) => bar.removeAttribute("filter"));
    night.dataset.done = "yes";
  }
}

/** The first row of the table: from 0, the small drawing of the library, to 1, a row like the others. */
export function firstRow(root: HTMLElement): (p: number) => void {
  const Y = middle(0);
  // The first row arrives as the small drawing, four times as big, and becomes a row of the table.
  const part = (name: string) => root.querySelector<SVGElement>(`[data-row="${name}"]`)!;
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
  let rowWas = -1;
  return (p) => {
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
}

/** How many pieces are there by now, and a tick after the last one. */
export function count(box: HTMLElement, steps: number[], t: number) {
  box.children[0].textContent = String(steps.filter((beat) => beat <= t + 0.02).length);
  const tick = box.lastElementChild as SVGElement;
  const p = at(t, steps[steps.length - 1] + 0.12, 0.3, "back.out(2.4)");
  tick.style.opacity = String(Math.min(1, p * 2));
  tick.style.transform = `scale(${p})`;
}

/** Who becomes whom between the library of 2025 and the one of 2026. */
export function kinship(before: Library["before"], now: Library["now"]) {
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
  return { seed, grows, next };
}
