"use client";

import { memo, type ReactNode } from "react";

/*
 * What the films in the home page's popups are made of: a lot of white, and one thing at a time in the middle of it.
 *
 * What is counted is drawn with the same small marks from the first second to the last: one in a hundred, a minute. They never
 * get bigger, there are only more or fewer of them, and dark is what the number says.
 *
 * What changes a number is shown on the real screen. The whole page comes first, in its window, so that one sees where one is;
 * then the camera goes to the one part that matters and the rest of the page goes.
 *
 * The ball is the person it is about. The screens come in round it, and the marks come out of it and go back into it.
 *
 * A film is nothing but a function of the time, so scripts/render-video.mjs can go through it picture by picture.
 */

export const FILM_W = 960;
export const FILM_H = 480;

export const MID = 480; // everything stands on this axis
export const ROW = 292; // the middle of what is counted
export const SIZE = 88;
export const BASE = 196; // where the number stands
export const BELOW = 233; // and what it counts
export const UNDER = 424; // what a window shows
const SMALL = { size: 60, y: 228 }; // the numbers at the end, side by side

export const INK = "#1a1a1a";
export const LIGHT = "#e4e4e4";
export const GREY = "#6b6b6b";
export const BLUE = "#1565BC"; // Mesh's own, for what can be pressed
export const PRESSED = "#104F95";

// ─── Time ───

export type Ease = (k: number) => number;
export const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const bezier =
  (x1: number, y1: number, x2: number, y2: number): Ease =>
  (x) => {
    if (x <= 0 || x >= 1) return clamp(x);
    const at = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
    let [low, high] = [0, 1];
    for (let i = 0; i < 24; i++) {
      const s = (low + high) / 2;
      if (at(x1, x2, s) < x) low = s;
      else high = s;
    }
    return at(y1, y2, low);
  };
export const SOFT = bezier(0.32, 0.72, 0, 1); // the popup's own: fast off the mark, and a long way of coming to rest
export const GLIDE = bezier(0.6, 0, 0.2, 1); // from one rest to the next
export const AWAY = bezier(0.5, 0, 0.85, 0.5); // off, and not coming back
/** At one speed, but for a short way at both ends. */
export const STEADY: Ease = (k) => {
  const [a, v] = [0.14, 1 / 0.86];
  return k < a ? (v * k * k) / (2 * a) : k > 1 - a ? 1 - (v * (1 - k) ** 2) / (2 * a) : v * (k - a / 2);
};
export const part = (t: number, from: number, long: number, ease: Ease = GLIDE) => ease(clamp((t - from) / long));
/** There from one moment to another. It comes gently, and is gone when the second one is reached. */
export const seen = (t: number, from: number, to: number) => Math.min(part(t, from, 0.4, SOFT), 1 - part(t, to - 0.22, 0.22, SOFT));

// ─── Shapes ───

export type Spot = { x: number; y: number };
export type Rect = Spot & { w: number; h: number; r: number };
export const between = (a: Rect, b: Rect, k: number): Rect => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), h: mix(a.h, b.h, k), r: mix(a.r, b.r, k) });
export const round = ({ x, y }: Spot, r: number): Rect => ({ x: x - r, y: y - r, w: r * 2, h: r * 2, r });
const parts = (colour: string) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
export const blend = (a: string, b: string, k: number) => "#" + parts(a).map((v, i) => Math.round(mix(v, parts(b)[i], clamp(k))).toString(16).padStart(2, "0")).join("");
export const list = <T,>(many: number, make: (i: number) => T) => Array.from({ length: many }, (_, i) => make(i));

export const Block = ({ at: { x, y, w, h, r }, fill = INK, seen = 1, line }: { at: Rect; fill?: string; seen?: number; line?: string }) =>
  seen > 0 && w > 0 ? <rect x={x} y={y} width={w} height={h} rx={Math.max(0, Math.min(r, w / 2, h / 2))} fill={fill} stroke={line} opacity={seen} /> : null;

/** A piece of a screen as it was exported. */
export const Raw = memo(function Raw({ svg, defs }: { svg: string; defs?: boolean }) {
  return defs ? <defs dangerouslySetInnerHTML={{ __html: svg }} /> : <g dangerouslySetInnerHTML={{ __html: svg }} />;
});

// ─── The number, and what it counts ───

const AIR = 0.055; // on both sides of a dash, the figures stand close together
const widths = new Map<string, number>();
let pen: CanvasRenderingContext2D | null = null;
/** How far something reaches in the number's letters. */
function reach(text: string, size: number) {
  const key = size + text;
  if (!widths.has(key)) {
    pen ??= document.createElement("canvas").getContext("2d")!;
    pen.font = `500 ${size}px ${getComputedStyle(document.body).getPropertyValue("--font-inter")}`;
    pen.letterSpacing = `${-0.052 * size}px`;
    widths.set(key, pen.measureText(text).width);
  }
  return widths.get(key)!;
}
/** Where the figure with that number stands, from the middle. */
function place(text: string, i: number, size: number) {
  const dash = text.indexOf("–");
  const to = (n: number) => reach(text.slice(0, n), size) + (dash < 0 ? 0 : AIR * size * (+(n >= dash) + +(n > dash)));
  return to(i) - (to(text.length) - 0.052 * size) / 2;
}

export type Said = [at: number, number: string];
/** Its figures roll up, one shortly after the other. The ones that stay the same only make room. */
export function Rolls({ t, says, x = MID, y = BASE, size = SIZE }: { t: number; says: Said[]; x?: number; y?: number; size?: number }) {
  const now = says.findLastIndex(([at]) => at <= t);
  if (now < 0) return null;
  const [at, text] = says[now];
  const was = says[now - 1]?.[1] ?? "";
  const long = Math.min(0.6, (says[now + 1]?.[0] ?? Infinity) - at);
  const late = long < 0.6 ? 0 : 0.03; // not while it counts
  const stays = (i: number) => was[i] === text[i];
  const figure = (all: string, i: number, up: number, seen: number, at = x + place(all, i, size)) =>
    seen > 0 && (
      <text key={(up > 0 ? "in" : "out") + i} x={at} y={y + up * size * 0.7} opacity={seen}>
        {all[i]}
      </text>
    );
  return (
    <g fontSize={size} fontWeight={500} fill={INK} mask={`url(#roll${size})`}>
      {[...was].map((_, i) => {
        const k = part(t, at + i * late * 0.7, long, SOFT);
        return !stays(i) && figure(was, i, -k, 1 - clamp(k * 1.6));
      })}
      {[...text].map((_, i) => {
        if (stays(i)) return figure(text, i, 1e-9, 1, x + mix(place(was, i, size), place(text, i, size), part(t, at, long, SOFT)));
        const k = part(t, at + (late && 0.04) + i * late, long, SOFT);
        return figure(text, i, 1 - k + 1e-9, clamp(k * 1.4));
      })}
    </g>
  );
}
/** What the figures roll through. A comma reaches lower than they do. */
const Mask = ({ size, y, low = 0.26 }: { size: number; y: number; low?: number }) => (
  <mask id={`roll${size}`} maskUnits="userSpaceOnUse" x={0} y={0} width={FILM_W} height={FILM_H}>
    <linearGradient id={`edge${size}`} x1={0} x2={0} y1={y - size * 0.98} y2={y + size * low} gradientUnits="userSpaceOnUse">
      <stop offset={0} stopColor="#000" />
      <stop offset={0.17} stopColor="#fff" />
      <stop offset={0.84} stopColor="#fff" />
      <stop offset={1} stopColor="#000" />
    </linearGradient>
    <rect y={y - size} width={FILM_W} height={size * (1.04 + low)} fill={`url(#edge${size})`} />
  </mask>
);

export type Line = [from: number, to: number, y: number, line: string];
export const Lines = ({ t, lines }: { t: number; lines: Line[] }) =>
  lines.map(([from, to, y, line]) => {
    const k = seen(t, from, to);
    return (
      k > 0 && (
        <text key={from} fontSize={19} letterSpacing={-0.15} fill={GREY} textAnchor="middle" opacity={k} x={MID} y={y + 6 * (1 - part(t, from, 0.5, SOFT))}>
          {line}
        </text>
      )
    );
  });

export type Fact = [number: string, words: [string, string]];
/** The results, side by side. */
export function Results({ t, from, to, facts, apart }: { t: number; from: number; to: number; facts: Fact[]; apart: number }) {
  return facts.map(([number, words], i) => {
    const [x, comes] = [MID + (i - (facts.length - 1) / 2) * apart, from + i * 0.16];
    return (
      <g key={number}>
        <Rolls t={t} x={x} y={SMALL.y} size={SMALL.size} says={[[comes, number], [to + i * 0.03, ""]]} />
        <g fontSize={16.5} letterSpacing={-0.1} fill={GREY} textAnchor="middle" opacity={seen(t, comes + 0.15, to + 0.2)} transform={`translate(${x} ${6 * (1 - part(t, comes + 0.15, 0.5, SOFT))})`}>
          <text y={262}>{words[0]}</text>
          <text y={284}>{words[1]}</text>
        </g>
      </g>
    );
  });
}

// ─── The marks ───

export const DOT = 3.5;
export const APART = 12.6; // from one mark to the next
export const HOME: Spot = { x: MID, y: ROW }; // where they come from and go to
export const dot = (i: number): Spot => ({ x: MID + ((i >> 2) - 12) * APART, y: ROW + ((i % 4) - 1.5) * APART }); // one in a hundred
export const minute = (i: number, many: number): Rect => ({ x: MID - DOT + (i - (many - 1) / 2) * APART, y: ROW - 22.4, w: DOT * 2, h: 44.8, r: DOT });

/** Something comes out of the ball, the near ones first, or goes back into it, the far ones first. */
export const comesOut = (t: number, from: number, x: number, reach = 154) => part(t, from + (Math.abs(x - MID) / reach) * 0.16, 0.62, SOFT);
export const goesBack = (t: number, from: number, x: number, reach = 154) => part(t, from + (1 - Math.abs(x - MID) / reach) * 0.1, 0.42);

// ─── The screens ───

export type Cam = Spot & { big: number };
type PageProps = { t: number; from: number; near: number; cam: Cam; high?: number; ground?: string; bones: Rect[]; children: ReactNode };
/** A page of the app in its window. It comes as blocks, and from the top down they become the page. When the camera goes in, it goes. */
export function Page({ t, from, near, cam, high = 680, ground = "#EBEFF3", bones, children }: PageProps) {
  const gone = part(t, near, 0.45, SOFT);
  const down = mix(-260, 700, part(t, from + 0.42, 0.75, bezier(0.4, 0, 0.4, 1)));
  if (gone >= 1) return null;
  return (
    <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.big})`} opacity={part(t, from, 0.32, SOFT) * (1 - gone)}>
      <linearGradient id="down" x1={0} x2={0} y1={down} y2={down + 260} gradientUnits="userSpaceOnUse">
        <stop offset={0} stopColor="#fff" />
        <stop offset={1} stopColor="#000" />
      </linearGradient>
      <mask id="page" maskUnits="userSpaceOnUse" x={0} y={0} width={1280} height={high}>
        <rect width={1280} height={high} fill="url(#down)" />
      </mask>
      <clipPath id="frame">
        <rect width={1280} height={high} rx={20} />
      </clipPath>
      <rect x={30} y={60} width={1220} height={high - 40} rx={20} fill="#101828" opacity={0.13} filter="url(#lift)" />
      <g clipPath="url(#frame)">
        <rect width={1280} height={high} fill="#fff" />
        {bones.map((at, i) => (
          <Block key={i} at={at} fill="#efefef" />
        ))}
        <g mask="url(#page)" fill="none">
          <rect width={1280} height={high} fill={ground} />
          {children}
        </g>
      </g>
      <rect width={1280} height={high} rx={20} fill="none" stroke="#101828" strokeOpacity={0.1} strokeWidth={0.76 / cam.big} />
    </g>
  );
}
export const bone = (x: number, y: number, w: number, h: number, r = 10): Rect => ({ x, y, w, h, r });

/** Everything of a screen comes in round a still point, and goes the same way on. */
export function Swing({ t, from, to, round: { x, y }, children }: { t: number; from: number; to: number; round: Spot; children: ReactNode }) {
  const [came, gone] = [part(t, from, 0.85, SOFT), part(t, to - 0.32, 0.32, AWAY)];
  const big = mix(0.9, 1, came) * mix(1, 0.86, gone);
  return (
    <g opacity={1 - gone} transform={`translate(${x} ${y}) rotate(${7 * (1 - came) - 6 * gone}) scale(${big}) translate(${-x} ${-y})`}>
      {children}
    </g>
  );
}

// ─── The ball ───

export type At = Spot & { r: number };
export type Way = [from: number, long: number, x: number, y: number, r: number, ease?: Ease][];
export const along = (way: Way, t: number, start: At) =>
  way.reduce((at, [from, long, x, y, r, ease]) => {
    const k = part(t, from, long, ease);
    return { x: mix(at.x, x, k), y: mix(at.y, y, k), r: mix(at.r, r, k) };
  }, start);
/** It gives a little when it presses something. Among the marks it is one of them, and is not seen. */
export function Ball({ t, at: { x, y, r }, presses, away }: { t: number; at: At; presses: number[]; away: number }) {
  const press = Math.max(...presses.map((at) => Math.sin(clamp((t - at + 0.1) / 0.28) * Math.PI)));
  const ring = 1.6; // a hair of white, so that it stands out from what it is on
  return away < 1 ? <circle cx={x} cy={y} r={r * (1 - 0.16 * press) + ring / 2} fill={INK} stroke="#fff" strokeWidth={ring} opacity={1 - away} /> : null;
}

// ─── The picture ───

/** Nothing ever stands quite still: from one scene to the next the camera goes in a little, and back while all is moving anyway. */
function closer(t: number, scenes: number[]) {
  const i = scenes.findLastIndex((at) => at <= t);
  const back = i ? part(t, scenes[i], 0.9) : 1;
  const by = (from: number, to: number) => 0.022 * clamp((t - from) / (to - from));
  return 1 + (t < scenes.at(-1)! ? by(scenes[i], scenes[i + 1]) * back : 0) + (i ? 0.022 * (1 - back) : 0);
}

export const Film = ({ t, scenes, commas, lean = 0.004, children }: { t: number; scenes: number[]; commas?: boolean; lean?: number; children: ReactNode }) => (
  <svg viewBox={`0 0 ${FILM_W} ${FILM_H}`} width={FILM_W} height={FILM_H} style={{ display: "block", background: "#fff", fontFamily: "var(--font-inter)", textRendering: "geometricPrecision" }} aria-hidden="true">
    <defs>
      <Mask size={SIZE} y={BASE} />
      <Mask size={SMALL.size} y={SMALL.y} low={commas ? 0.48 : undefined} />
      <filter id="lift" x="-20%" y="-20%" width="140%" height="150%">
        <feGaussianBlur stdDeviation={38} />
      </filter>
    </defs>
    {/* Letters that stand quite straight are set on whole pixels, and would hop when the camera moves this slowly: so they lean by nothing one could see. The smaller the letters are drawn, the more it takes. */}
    <g transform={`translate(${MID} ${FILM_H / 2}) rotate(${lean}) scale(${closer(t, scenes)}) translate(${-MID} ${-FILM_H / 2})`}>{children}</g>
  </svg>
);
