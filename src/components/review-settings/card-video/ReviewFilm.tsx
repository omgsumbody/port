"use client";

import type { ReactNode } from "react";
import {
  along,
  Ball,
  BELOW,
  between,
  bezier,
  blend,
  Block,
  BLUE,
  bone,
  type Cam,
  clamp,
  comesOut,
  DOT,
  dot,
  type Fact,
  Film,
  goesBack,
  HOME,
  INK,
  LIGHT,
  type Line,
  Lines,
  list,
  MID,
  minute,
  mix,
  Page,
  part,
  PRESSED,
  Raw,
  type Rect,
  Results,
  Rolls,
  round,
  ROW,
  type Said,
  seen,
  SOFT,
  type Spot,
  STEADY,
  Swing,
  UNDER,
  type Way,
} from "@/components/film/kit";
import PIECES from "./pieces.json";
import SCREENS from "./screens.json";

/*
 * The film of Review Settings, for its popup on the home page. What all the films are made of is in components/film/kit.
 *
 * Here a page is counted as well, and the ball is whoever sets the cycle up. All of the screens are the real thing, letters
 * and all (screens.json, pieces.json); only the distance between two parts gets shorter when the page around them has gone.
 */

const HALF = "#9c9c9c"; // the part of a range that is not sure

// ─── The story, in seconds ───

const WALK = [0.5, 1.9]; // past the twelve pages: from, and how long
const FOUR = 2.6;
const DESIGN = FOUR + 2.1; // the first screen
const SCROLL = [DESIGN + 1.6, 1.85];
const SPLIT = DESIGN + 3.8; // its two buttons become the two ways
const PRESS = SPLIT + 1.2;
const VIEWS = PRESS + 2.25;
const COPYING = [VIEWS + 2.15, VIEWS + 3.5]; // the camera goes in, and Copy to selected is pressed
const USED = COPYING[1] + 1.7;
const GAVE = USED + 2.5;
const ELEMENTS = GAVE + 2.05;
const TICKS = [1.25, 1.43, 1.61].map((s) => ELEMENTS + s); // they come by themselves
const NEAR = ELEMENTS + 2.55;
const OPEN = NEAR + 0.95; // the menu
const PICKS = [0, 1, 2, 3].map((i) => OPEN + 0.9 + i * 0.92); // and these one by one
const NOW = PICKS[3] + 1.45;
const BEFORE = NOW + 2.75;
const SUMMARY = BEFORE + 1.95;
const RUN = [SUMMARY + 2.95, 2.7]; // down the timeline
const LAUNCH = RUN[0] + RUN[1] + 0.05;
const AFTER = LAUNCH + 0.5;
const RESULTS = AFTER + 3;
const AGAIN = RESULTS + 3.75;
export const FILM_SECONDS = Math.round((AGAIN + 1.29) * 60) / 60; // whole pictures

const SCENES = [0, DESIGN, SPLIT, VIEWS, USED, ELEMENTS, NOW, SUMMARY, AFTER, RESULTS, AGAIN];

// ─── Pieces of the screens ───

/** The same in another state, which is another colour. */
const turned = (svg: string, from: string, to: string) => svg.replaceAll(`"${from}"`, `"${to}"`);
/** The bar at the bottom of a page: nothing shines through it, and its button is not pale. */
const bar = (svg: string) => svg.replace('fill-opacity="0.9"', "").replaceAll('opacity="0.4"', "");

// ─── The number, and what it counts ───

const RIDERS = [9, 1, 2, 3, 4, 5, 6, 7]; // the pages that go into others, in that order
const rides = (i: number) => FOUR + 0.05 + (i === 9 ? 0 : i) * 0.085;

const SAYS: Said[] = [
  [-9, "12"],
  ...RIDERS.map((page, i): Said => [rides(page) + 0.4, `${11 - i}`]),
  [DESIGN - 0.12, ""],
  [SPLIT + 0.55, "4"],
  [VIEWS - 0.1, ""],
  [USED + 0.45, "52–64%"],
  [GAVE, "44%"],
  [ELEMENTS - 0.05, ""],
  [NOW + 0.42, "44%"],
  [NOW + 1.3, "11–13%"],
  [BEFORE, "18–22"],
  [SUMMARY - 0.05, ""],
  [AFTER + 0.3, "18–22"],
  [AFTER + 1.2, "11–14"],
  [RESULTS, ""],
  [AGAIN + 0.6, "12"],
];
const LINES: Line[] = [
  [-9, FOUR + 0.2, BELOW, "pages to set up one review cycle"],
  [FOUR + 0.8, DESIGN, BELOW, "pages now"],
  [DESIGN + 0.9, SPLIT + 0.1, UNDER, "The usual setup comes prefilled"],
  [SPLIT + 0.75, VIEWS, BELOW, "pages, and two ways through them"],
  [VIEWS + 0.7, COPYING[0] + 0.2, UNDER, "Views: set up one team, copy it to the rest"],
  [USED + 0.6, GAVE + 0.12, BELOW, "of large businesses now use Views"],
  [GAVE + 0.16, ELEMENTS + 0.05, BELOW, "gave up at one step, Elements"],
  [ELEMENTS + 0.94, NEAR + 0.2, UNDER, "Smart defaults: ticked for you, or one pick away"],
  [NOW + 0.57, NOW + 1.42, BELOW, "gave up at one step, Elements"],
  [NOW + 1.46, BEFORE + 0.12, BELOW, "give up there now"],
  [BEFORE + 0.16, SUMMARY + 0.05, BELOW, "minutes to set up a cycle, before"],
  [SUMMARY + 0.94, RUN[0] - 0.55, UNDER, "Everything on one page, then launch"],
  [AFTER + 0.45, AFTER + 1.32, BELOW, "minutes to set up a cycle, before"],
  [AFTER + 1.36, RESULTS + 0.1, BELOW, "minutes now"],
  [AGAIN + 0.75, 99, BELOW, "pages to set up one review cycle"],
];

// ─── The marks ───

const PITCH = 26.55;
const page = (i: number): Rect => ({ x: MID - 154 + i * PITCH, y: ROW - 11, w: 16, h: 22, r: 2.5 });
const KEPT = [0, 8, 10, 11]; // Review Design, Timelines, Validation, Summary
const goes = (i: number) => (i < 8 ? 0 : i < 10 ? 1 : i - 8);
const four = (n: number, t: number) => mix(page(KEPT[n]).x, MID - 8 + (n - 1.5) * PITCH, part(t, FOUR + 0.12, 1.1));

/** Dark is what the number says, up to the first figure for sure, up to the second one maybe. */
const says = (i: number, sure: number, maybe = sure) => (i < sure ? INK : i < maybe ? HALF : LIGHT);
function Pages({ t }: { t: number }) {
  const ball = ballAt(t).x;
  // In the end all twelve come out of the ball again.
  if (t > AGAIN) return list(12, (i) => <Block key={i} at={between(round(ballAt(t), DOT), page(i), part(t, AGAIN + 0.5 + i * 0.022, 0.55, SOFT))} fill={i ? LIGHT : INK} seen={t > AGAIN + 0.5 ? 1 : 0} />);
  const dark = (i: number) => (t > FOUR ? 1 : clamp((ball - page(i).x) / 8));
  // On the first screen, the four of them are what its menu lists, and the seven others are listed under the first.
  const lands = (i: number) => window1(28, i < 8 ? (i ? [140, 184, 228, 272, 324, 376, 420][i - 1] : 96) : [464, 508, 552][goes(i) - 1]);
  return list(12, (i) => {
    const n = goes(i);
    if (t > DESIGN && i === 9) return null;
    const x = KEPT.includes(i) ? four(n, t) : mix(page(i).x, four(n, t), part(t, rides(i), 0.62));
    const at = { ...page(i), x };
    const fly = part(t, DESIGN + 0.08 + i * 0.018, 0.8);
    const spot = lands(i);
    return <Block key={i} at={between(at, round(i && i < 8 ? { ...spot, x: spot.x + 12.4 } : spot, i && i < 8 ? 1.9 : 2.9), fly)} fill={blend(blend(LIGHT, INK, dark(i)), "#8b96a1", fly)} seen={1 - part(t, DESIGN + 1, 0.25)} />;
  });
}

function Hundred({ t }: { t: number }) {
  return list(100, (i) => {
    const [column, { x, y }] = [i >> 2, dot(i)];
    const wave = (at: number) => part(t, at + column * 0.012, 0.35, SOFT);
    const colour = [
      [USED + 0.95, says(i, 52, 64)],
      [GAVE + 0.02, says(i, 44)],
      [NOW + 1.32, says(i, 11, 13)],
    ].reduce((is, [at, to]) => blend(is, to as string, wave(at as number)), LIGHT);
    if (t < ELEMENTS + 0.6) {
      const k = comesOut(t, USED + 0.2, x) - goesBack(t, ELEMENTS - 0.02, x);
      return <Block key={i} at={round({ x: mix(HOME.x, x, k), y: mix(HOME.y, y, k) }, DOT)} fill={colour} seen={clamp(k * 5)} />;
    }
    // The lines of the four templates run together into its four rows.
    const k = part(t, NOW + 0.06 + (3 - (i % 4)) * 0.03, 0.8);
    const line = { x: FIELD + column * 0.04 * 458 * BIG, y: LISTED(i % 4) + 39 * BIG, w: 0.04 * 458 * BIG + 0.5, h: 1, r: 0 };
    return <Block key={i} at={between(line, round({ x, y }, DOT), k)} fill={blend("#999999", colour, k * 1.6 - 0.5)} />;
  });
}

const bar22 = (i: number) => minute(i, 22);
function Minutes({ t }: { t: number }) {
  const first = t < SUMMARY + 1;
  return list(25, (i) => {
    const wave = (at: number) => part(t, at + (21 - i) * 0.02, 0.35, SOFT);
    if (first) {
      // Four dots in a column run together into one minute.
      const [k, grow] = [part(t, BEFORE + 0.05 + i * 0.008, 0.6), part(t, BEFORE + 0.02 + i * 0.008, 0.45)];
      if (i > 21) return list(4, (r) => <Block key={i * 4 + r} at={round(dot(i * 4 + r), DOT * (1 - grow))} fill={LIGHT} />);
      const gone = goesBack(t, SUMMARY - 0.02, bar22(i).x);
      return list(4, (r) => {
        const { y } = dot(i * 4 + r);
        const was = says(i * 4 + r, 11, 13);
        const at = { x: mix(dot(i * 4).x - DOT, bar22(i).x, k), y: y - DOT, w: DOT * 2, h: DOT * 2 + (r < 3 ? 9.6 * grow : 0), r: DOT };
        return <Block key={i * 4 + r} at={between(at, round(HOME, DOT), gone)} fill={blend(was, says(i, 18, 22), part(t, BEFORE + 0.1 + i * 0.014, 0.4, SOFT))} />;
      });
    }
    if (i > 21) return null;
    const k = comesOut(t, AFTER + 0.12, bar22(i).x) - goesBack(t, RESULTS - 0.02, bar22(i).x);
    return <Block key={i} at={between(round(ballAt(t), DOT), bar22(i), k)} fill={blend(says(i, 18, 22), says(i, 11, 14), wave(AFTER + 1.2))} seen={clamp(k * 5)} />;
  });
}

// ─── The screens ───

const WIN = { x: 176, y: 58, big: 0.475 }; // a window of 1280 by 680
const window1 = (x: number, y: number): Spot => ({ x: WIN.x + x * WIN.big, y: WIN.y + y * WIN.big });
const HEAD = [bone(24, 14, 110, 24), bone(160, 10, 238, 32), bone(300, 92, 150, 18)];
const MENU = [96, 140, 184, 228, 272, 324, 376, 420, 464, 508, 552].map((y, i) => bone(i && i < 8 ? 82 : 56, y - 6, i % 3 ? 84 : 100, 12, 6));

/** Everything of a screen comes in round the ball, and goes the same way on. */
const Round = ({ t, from, to, children }: { t: number; from: number; to: number; children: ReactNode }) => (
  <Swing t={t} from={from} to={to} round={ballAt(t)}>
    {children}
  </Swing>
);

/** A part of a page, on its way from its place in the window to its place in the middle of the white. */
function Piece({ svg, own, from, to, k, big = 1, seen = 1 }: { svg: string; own: [number, number]; from: Spot; to: Spot; k: number; big?: number; seen?: number }) {
  if (seen <= 0) return null;
  return (
    <g fill="none" opacity={seen} transform={`translate(${mix(from.x, to.x, k)} ${mix(from.y, to.y, k)}) scale(${mix(WIN.big, big, k)}) translate(${-own[0]} ${-own[1]})`}>
      <Raw svg={svg} />
    </g>
  );
}

// ─── Review Design: one page, and two ways on ───

const A = SCREENS.design;
const [UPPER, LOWER] = [293, 338]; // the two ways
const JOIN = 315.5; // where they start and where they meet again
const WAYS = { first: 246, buttons: 281, steps: 432, last: 634 };
const mark = (x: number, y: number): Rect => ({ x, y: y - 11, w: 16, h: 22, r: 2.5 });

function Design({ t }: { t: number }) {
  const scroll = 3261 * part(t, SCROLL[0], SCROLL[1], bezier(0.45, 0, 0.12, 1));
  const [details, timelines] = [part(t, SPLIT, 0.9), part(t, SPLIT + 0.09, 0.9)]; // one after the other, or they would cross
  const shrink = part(t, SPLIT + 0.16, 0.8); // the page closes behind them
  const on = part(t, DESIGN + 0.9, 0.3); // the buttons come with the page
  const pressed = t >= PRESS && t < PRESS + 0.3;
  const ball = ballAt(t).x;
  const slow = part(t, PRESS + 0.1, 1.75, STEADY); // step by step, that is the other way
  const [walks, end] = [mix(WAYS.buttons + 94, WAYS.last + 8, slow), 1 - part(t, VIEWS - 0.1, 0.3)];
  const frame = between({ x: WIN.x, y: WIN.y, w: 1280 * WIN.big, h: 680 * WIN.big, r: 9.5 }, mark(WAYS.first, JOIN), shrink);
  return (
    <>
      <Raw defs svg={A.defs} />
      <Page t={t} from={DESIGN + 0.1} near={SPLIT + 0.58} cam={{ x: frame.x, y: frame.y, big: frame.w / 1280 }} high={(frame.h * 1280) / frame.w} bones={[...HEAD, bone(256, 142, 1008, 112), bone(256, 270, 1008, 284), bone(256, 570, 1008, 60)]}>
        <g transform={`translate(-8 ${-6 - scroll})`}>
          <Raw svg={A.cards} />
        </g>
        <rect x={240} y={607} width={1040} height={73} fill="#F5F7F9" />
        <rect x={240} y={606} width={1040} height={2} fill="#CFD7DF" />
        <g transform="translate(-8 -6)">
          <Raw svg={A.menu} />
          <Raw svg={A.title} />
          <Raw svg={A.header} />
        </g>
      </Page>
      {t > SPLIT && (
        <g opacity={end}>
          <Block at={frame} seen={clamp((shrink - 0.86) / 0.13)} />
          {list(7, (i) => {
            const came = part(t, SPLIT + 0.55 + (6 - i) * 0.03, 0.7, SOFT);
            const at = mark(mix(WAYS.buttons + 64, WAYS.steps + i * PITCH, came), LOWER);
            return <Block key={i} at={at} fill={blend(LIGHT, INK, (walks - at.x - 8) / 9)} seen={clamp(came * 4)} />;
          })}
          {list(3, (i) => {
            const came = part(t, SPLIT + 0.75 + i * 0.05, 0.6, SOFT);
            const at = mark(WAYS.last + i * PITCH + 14 * (1 - came), JOIN);
            return <Block key={i} at={at} fill={blend(LIGHT, INK, (ball - at.x) / 8)} seen={came} />;
          })}
          {slow > 0 && slow < 1 && <circle cx={walks} cy={mix(LOWER, JOIN, clamp((walks - WAYS.last + 27) / 27))} r={5} fill="#fff" stroke={INK} strokeWidth={2} opacity={Math.min(clamp(slow * 14), clamp((1 - slow) * 12))} />}
        </g>
      )}
      <g opacity={end}>
        <Piece svg={PIECES.toDetails.svg.replace("<rect", '<rect fill="#fff"')} own={[1013, 3566]} from={window1(1005, 644)} to={{ x: WAYS.buttons, y: LOWER }} k={details} big={0.88} seen={on} />
        <Piece svg={turned(PIECES.toTimelines.svg, "#99D2F9", pressed ? PRESSED : BLUE)} own={[1125, 3566]} from={window1(1117, 644)} to={{ x: WAYS.buttons, y: UPPER }} k={timelines} big={0.88} seen={on} />
      </g>
    </>
  );
}

// ─── Views: one team, copied ───

const C = SCREENS.reviewers;
const SCROLLED = 879; // how far down the page is
const CARDS: [from: Rect, to: Rect][] = [
  [{ x: 256, y: 1244 - SCROLLED, w: 1008, h: 69, r: 8 }, { x: 160, y: 124, w: 640, h: 72, r: 10 }],
  [{ x: 256, y: 1329 - SCROLLED, w: 1008, h: 64, r: 8 }, { x: 160, y: 210, w: 640, h: 64, r: 10 }],
  [{ x: 256, y: 1409 - SCROLLED, w: 1008, h: 64, r: 8 }, { x: 160, y: 288, w: 640, h: 64, r: 10 }],
];
const inWindow = ({ x, y, w, h, r }: Rect): Rect => ({ ...window1(x, y), w: w * WIN.big, h: h * WIN.big, r: r * WIN.big });
const LINE = [160, 242, 320]; // the middle of the three

function Views({ t }: { t: number }) {
  const k = part(t, COPYING[0], 0.95);
  const pressed = t >= COPYING[1] && t < COPYING[1] + 0.32;
  const cam = { x: mix(WIN.x, 710 - 1186, k), y: mix(WIN.y, LINE[0] - 398, k), big: mix(WIN.big, 1, k) };
  const there = part(t, VIEWS + 0.92, 0.28); // with the page
  const move = (svg: string, x: number, y: number, tx: number, ty: number, key: string, seen = there) => (
    <Piece key={key} svg={svg} own={[x, y]} from={window1(x, y - SCROLLED)} to={{ x: tx, y: ty }} k={k} seen={seen} />
  );
  return (
    <Round t={t} from={VIEWS + 0.08} to={USED + 0.12}>
      <Raw defs svg={C.defs} />
      <Page t={t} from={VIEWS + 0.08} near={COPYING[0]} cam={cam} bones={[...HEAD, ...MENU, bone(256, 142, 1008, 290), bone(256, 450, 1008, 64), bone(256, 530, 1008, 64)]}>
        <g transform={`translate(0 ${-SCROLLED})`}>
          <Raw svg={C.sales} />
          <Raw svg={bar(turned(C.footer, "#99D2F9", BLUE))} />
        </g>
        <Raw svg={C.menu} />
        <Raw svg={C.title} />
        <Raw svg={C.header} />
      </Page>
      <g opacity={there}>
        {CARDS.map(([from, to], i) => (
          <Block key={i} at={between(inWindow(from), to, k)} fill="#fff" line={k > 0 ? blend("#ffffff", "#dfe4ea", k * 1.6) : undefined} />
        ))}
        <rect x={mix(window1(447, 0).x, 354, k)} y={mix(window1(0, 1296.5 - SCROLLED).y, 179, k)} width={mix(333 * WIN.big, 246, k)} height={mix(WIN.big, 1, k)} fill="#999" />
      </g>
      {move(C.label, 277, 1277.5, 184, LINE[0], "label")}
      {move(C.field, 448, 1277.5, 355, LINE[0], "field")}
      {move(C.arrow, 755, 1277.5, 582, LINE[0], "arrow")}
      {[0, 1].map((i) => {
        // What the one team has goes over to the two others.
        const [at, file, row] = [COPYING[1] + 0.12 + i * 0.12, 1361 + i * 80, LINE[i + 1]];
        const [go, says] = [part(t, at, 0.7), part(t, at + 0.5, 0.45, SOFT)];
        const [name, tag, same] = i ? [C.name1, C.tag1, C.same1] : [C.name0, C.tag0, C.same0];
        return (
          <g key={i}>
            {move(name, 272, file, 184, row, "name")}
            {move(tag, 963, file, 732, mix(LINE[0], row, go), "tag", clamp(go * 6))}
            {move(same, 787, file, 556 + 10 * (1 - says), row, "same", says)}
          </g>
        );
      })}
      {move(pressed ? turned(PIECES.copy.svg, BLUE, "#FFFFFF").replace("<rect", `<rect fill="${PRESSED}"`) : PIECES.copy.svg, 1121, 1277.5, 645, LINE[0], "copy")}
    </Round>
  );
}

// ─── Elements: three that come ticked, and four to pick ───

const D = SCREENS.empty;
const BIG = 0.9;
const FIELD = 333; // where the fields start
const ACTIVE = 82; // the line that is being picked
const LIST = 1107; // how far down the page is, in the export
const LISTED = (i: number) => 100 + i * 81; // where the four of them stand in the end
const tall = (i: number, t: number) => 72 + 18 * part(t, PICKS[i] + 0.1, 0.5);
const sum = (many: number, of: (i: number) => number) => list(many, of).reduce((a, b) => a + b, 0);
/** The menu stays where it is, and the list goes up one line after every pick. In the end all four of them stand in the middle. */
function lineAt(i: number, t: number) {
  const up = sum(3, (n) => tall(n, t) * part(t, PICKS[n] + 0.1, 0.5));
  const y = ACTIVE + (sum(i, (n) => tall(n, t)) - up) * BIG;
  return mix(y, LISTED(i), part(t, PICKS[3] + 0.22, 0.75));
}
const OPTION = (i: number) => ACTIVE + (21.5 + 7 + 76 + i * 56) * BIG; // the middle of one of the five
const CHOSEN = [0, 2, 0, 4]; // the template for each of them

function Elements({ t }: { t: number }) {
  const k = part(t, NEAR, 0.95);
  const cam = { x: mix(WIN.x, 724 - 860 * BIG, k), y: mix(WIN.y, ACTIVE - 585 * BIG, k), big: mix(WIN.big, BIG, k) };
  const open = Math.min(part(t, OPEN, 0.3, SOFT), 1 - part(t, PICKS[3] + 0.12, 0.2, SOFT));
  const there = part(t, ELEMENTS + 1.12, 0.28);
  const ball = ballAt(t);
  const tap = Math.max(...PICKS.map((at) => Math.sin(clamp((t - at + 0.05) / 0.3) * Math.PI)));
  const top = ACTIVE + 27 * BIG;
  return (
    <Round t={t} from={ELEMENTS + 0.26} to={99}>
      <Raw defs svg={A.defs} />
      <Raw defs svg={D.defs} />
      <Raw defs svg={SCREENS.menu.defs} />
      <Page t={t} from={ELEMENTS + 0.26} near={NEAR} cam={cam} bones={[...HEAD, ...MENU, bone(256, 147, 1008, 70), bone(293, 310, 303, 103), bone(609, 310, 303, 103), bone(925, 310, 303, 103), bone(272, 440, 976, 170)]}>
        <g transform={`translate(-8 ${-LIST})`} fill="none">
          <Raw svg={D.card} />
          {[D.tile0, D.tile1, D.tile2].map((tile, i) => {
            const [came, x, y] = [part(t, TICKS[i], 0.32, SOFT), 578.5 + i * 316, 1446.5];
            return (
              <g key={i}>
                <rect x={301.5 + i * 316} y={1417.5} width={302} height={102} rx={3.5} fill="#fff" stroke="#e3e3e3" />
                <g opacity={came}>
                  <Raw svg={tile} />
                </g>
                <Raw svg={[D.body0, D.body1, D.body2][i]} />
                <rect x={x - 7} y={y - 7} width={14} height={14} rx={1.5} fill="#fff" stroke="#999" />
                <g opacity={clamp(came * 3)} transform={`translate(${x} ${y}) scale(${mix(0.4, 1, came)}) translate(${-x} ${-y})`}>
                  <Raw svg={[D.tick0, D.tick1, D.tick2][i]} />
                </g>
              </g>
            );
          })}
        </g>
        <rect x={240} y={607} width={1040} height={73} fill="#F5F7F9" />
        <rect x={240} y={606} width={1040} height={2} fill="#CFD7DF" />
        <g transform="translate(-8 -2922)">
          <Raw svg={PIECES.toDetails.svg} />
          <Raw svg={turned(PIECES.toTimelines.svg, "#99D2F9", BLUE)} />
        </g>
        <g transform="translate(-8 -6)">
          <Raw svg={A.menu} />
          <Raw svg={A.title} />
          <Raw svg={A.header} />
        </g>
      </Page>
      <g opacity={1 - part(t, NOW - 0.2, 0.24)}>
        {list(4, (i) => {
          const y = lineAt(i, t);
          const own = window1(293, 585 + i * 72);
          const [set, empty] = [part(t, PICKS[i] + 0.02, 0.35, SOFT), 1 - part(t, PICKS[i] - 0.04, 0.12)];
          const row = (i ? clamp(k * 2.4 - 0.8) : there) * clamp((y - 22) / 40);
          const line = y + mix(21.5, 39, part(t, PICKS[i] + 0.1, 0.5)) * BIG;
          const at = (x: number) => ({ from: { x: own.x + x * WIN.big, y: own.y }, to: { x: 214 + x * BIG, y }, k, big: BIG });
          return (
            <g key={i} opacity={row}>
              <Piece svg={PIECES[`label${i}` as "label0"].svg} own={[301, 1949.5 + i * 90]} {...at(0)} />
              <rect opacity={t < NOW ? 1 : 0} x={mix(own.x + 131 * WIN.big, FIELD, k)} y={mix(own.y + 21.5 * WIN.big, line, k)} width={458 * mix(WIN.big, BIG, k)} height={mix(WIN.big, 1, k)} fill="#999" />
              <Piece svg={D.place} own={[433, 1691.5]} {...at(132)} seen={empty} />
              <Piece svg={D.arrow} own={[433, 1691.5]} {...at(132)} seen={empty} />
              <Piece svg={PIECES[`name${i}` as "name0"].svg} own={[433, 1949.5 + i * 90]} {...at(132)} seen={set} />
              <Piece svg={A[`sub${i}` as "sub0"]} own={[433, 1949.5 + i * 90]} {...at(132)} seen={part(t, PICKS[i] + 0.2, 0.35, SOFT)} />
              <Piece svg={PIECES.tools.svg} own={[433, 1949.5]} {...at(132)} seen={part(t, PICKS[i] + 0.25, 0.3)} />
            </g>
          );
        })}
      </g>
      {open > 0 && (
        <g opacity={open} transform={`translate(${FIELD} ${top}) scale(${BIG} ${BIG * mix(0.94, 1, open)}) translate(-7 -7)`}>
          <rect x={2} y={16} width={12} height={300} fill="#fff" /> {/* or the lines under it look out by a hair */}
          <g fill="none">
            <Raw svg={SCREENS.menu.all} />
          </g>
          <rect x={8} y={(ball.y - top) / BIG + 7 - 28} width={456} height={56} fill={blend("#e3f1fe", "#c4e0fb", tap)} opacity={part(t, OPEN + 0.32, 0.25)} style={{ mixBlendMode: "multiply" }} />
        </g>
      )}
    </Round>
  );
}

// ─── The Summary: a staircase down to the launch ───

const E = SCREENS.summary;
const BARS = list(7, (i) => PIECES[`bar${i}` as "bar0"]);
const BUTTON: Rect = { x: 1088, y: 584, w: 197, h: 40, r: 4 }; // the last step
const STEPS = [...BARS.map(({ x, y, w }) => ({ end: x + w, top: y })), { end: Infinity, top: BUTTON.y }];
const FALL = 60; // it takes that much of the way from one step down to the next
const FALLING = bezier(0.5, 0, 0.55, 1);
const START = 70; // where the ball waits
const lands = (i: number) => (i ? STEPS[i - 1].end + FALL * 0.6 : START);
const runs = (t: number) => mix(START, BUTTON.x + BUTTON.w / 2, part(t, RUN[0], RUN[1], STEADY));
const height = (u: number) => STEPS.reduce((y, { top }, i) => (i ? mix(y, top, FALLING(clamp((u - STEPS[i - 1].end + 4) / FALL))) : top), 0);
const STILL: Spot = { x: MID, y: 232 }; // the ball stands here, and the stairs go by under it
const ROLLS = 10; // its radius then
const closeUp = (t: number) => part(t, RUN[0] - 0.85, 0.95);
/** Where the page is, so that the ball is on its step. */
function stairs(t: number): Cam {
  const [k, u] = [closeUp(t), runs(t)];
  const big = mix(WIN.big, 1, k);
  const start = window1(START + 249, STEPS[0].top + 106);
  return { x: mix(start.x, STILL.x, k) - u * big, y: mix(start.y, STILL.y + ROLLS, k) - height(u) * big, big };
}

function Summary({ t }: { t: number }) {
  const [k, u, { x, y, big }] = [closeUp(t), runs(t), stairs(t)];
  const pressed = t >= LAUNCH && t < LAUNCH + 0.3;
  const there = part(t, SUMMARY + 1.12, 0.28);
  const last = part(t, LAUNCH - 0.45, 0.4); // only the button is left
  const off = part(t, AFTER - 0.16, 0.38); // it goes into the ball
  /** White all round: what is far from the ball is not there yet, or not any more. */
  const near = (at: Rect) => clamp((1.18 - Math.max(Math.abs(at.x + at.w / 2 - MID) / 330, Math.abs(at.y + at.h / 2 - STILL.y) / 172)) / 0.36);
  const drawn = BARS.map((bar, i) => {
    const at = { x: x + bar.x * big, y: y + bar.y * big, w: bar.w * big, h: bar.h * big, r: 3.5 * big };
    const open = t > RUN[0] ? SOFT(clamp((u - lands(i)) / 70)) : 0; // what the ball has been on lies open
    const seen = mix(1, near(at), k) * (1 - last);
    return (
      seen > 0 && (
        <g key={i} opacity={seen}>
          <Block at={at} fill="#fff" />
          <g fill="none" transform={`translate(${x} ${y}) scale(${big})`}>
            <Raw svg={bar.svg} />
          </g>
          <Block at={{ ...at, x: at.x + 0.5, y: at.y + 0.5, w: at.w - 1, h: at.h - 1 }} fill="none" line="#dfe4ea" />
          <Block at={{ ...at, x: at.x + at.w * open, w: at.w * (1 - open) }} fill="#ececec" seen={part(t, RUN[0] - 0.8, 0.45, SOFT)} />
        </g>
      )
    );
  });
  const button = { x: x + BUTTON.x * big, y: y + BUTTON.y * big, w: BUTTON.w, h: BUTTON.h, r: 4 };
  return (
    <Round t={t} from={SUMMARY + 0.26} to={99}>
      <Raw defs svg={E.defs} />
      <Page t={t} from={SUMMARY + 0.26} near={RUN[0] - 0.85} cam={{ x: x - 249 * big, y: y - 106 * big, big }} bones={[...HEAD, ...MENU, bone(256, 142, 1008, 448)]}>
        <Raw svg={E.page} />
        {k === 0 && <g transform={`scale(${1 / big}) translate(${249 * big - x} ${106 * big - y})`}>{drawn}</g>}
        <g transform="translate(0 -137)">
          <Raw svg={bar(E.footer)} />
        </g>
        <Raw svg={E.menu} />
        <Raw svg={E.title} />
        <Raw svg={E.header} />
      </Page>
      <g opacity={there}>{k > 0 && drawn}</g>
      {t > RUN[0] + 1.6 && (
        <g opacity={near(button)}>
          <Block at={between(button, round(ballAt(t), DOT), off)} fill={blend(pressed ? PRESSED : BLUE, INK, off * 1.3)} seen={1 - part(t, AFTER + 0.2, 0.08)} />
          <g opacity={1 - clamp(off * 5)} fill="none" transform={`translate(${button.x} ${button.y}) translate(${-PIECES.launch.x} ${-PIECES.launch.y})`}>
            <Raw svg={PIECES.launch.svg.replace(/<rect[^>]*>/, "")} />
          </g>
        </g>
      )}
    </Round>
  );
}

// ─── The results ───

const FACTS: Fact[] = [
  ["35%", ["faster review", "cycle creation"]],
  ["40%", ["lower", "abandonment"]],
  ["17%", ["better user", "feedback"]],
  ["8%", ["more review", "cycles created"]],
];
// ─── The ball ───

const TOP = ROW - 11 - 6; // on the pages
const arrow = window1(860, 585);
const inMenu = (i: number) => ({ x: 684, y: OPTION(CHOSEN[i]) });
const WAY: Way = [
  [WALK[0], WALK[1], page(11).x + 8, TOP, 6, STEADY],
  [FOUR + 0.12, 1.1, MID + 1.5 * PITCH, TOP, 6],
  [DESIGN + 0.05, 1, window1(1231, 674).x, window1(1231, 674).y, 7],
  [SPLIT + 0.09, 0.9, WAYS.buttons + 102, UPPER + 18, 9],
  [PRESS + 0.14, 1, WAYS.last + 2 * PITCH + 8, JOIN - 11 - 9, 9],
  [VIEWS - 0.05, 0.75, window1(1214, 422).x, window1(1214, 422).y, 7],
  [COPYING[0], 0.95, 742, LINE[0] + 23, 10],
  [USED - 0.16, 0.5, HOME.x, HOME.y, DOT],
  [ELEMENTS + 0.12, 0.34, HOME.x, HOME.y, 7],
  [ELEMENTS + 0.42, 0.85, arrow.x, arrow.y, 7],
  [NEAR, 0.95, 724, ACTIVE + 2, 10],
  [OPEN + 0.12, 0.62, inMenu(0).x, inMenu(0).y, 10],
  ...[1, 2, 3].map((i): Way[number] => [PICKS[i - 1] + 0.16, 0.62, inMenu(i).x, inMenu(i).y, 10]),
  [PICKS[3] + 0.22, 0.75, 724, LISTED(3) + 9, 10],
];
const GO = window1(START + 249, STEPS[0].top + 106);
const WAY2: Way = [
  [SUMMARY + 0.12, 0.34, HOME.x, HOME.y, 7],
  [SUMMARY + 0.42, 0.85, GO.x, GO.y - 7, 7],
  [RUN[0] - 0.85, 0.95, STILL.x, STILL.y, ROLLS],
  [AFTER - 0.05, 0.5, HOME.x, HOME.y, DOT],
  [RESULTS + 0.12, 0.34, HOME.x, HOME.y, 7],
  [RESULTS + 0.36, 0.7, MID, 340, 7],
  [AGAIN - 0.05, 0.75, page(0).x + 8, TOP, 6],
];
const TOUCHES = [PRESS, COPYING[1], OPEN - 0.02, ...PICKS, LAUNCH]; // it gives a little

function ballAt(t: number) {
  if (t < NOW + 1) return along(WAY, t, { x: page(0).x + 8, y: TOP, r: 6 });
  return along(WAY2, t, { ...HOME, r: 0 });
}
/** Where it is one of the marks. */
const among = (t: number) => Math.max(seen(t, USED + 0.3, ELEMENTS + 0.34), t > NOW - 0.1 ? 1 - part(t, SUMMARY + 0.16, 0.14) : 0, seen(t, AFTER + 0.12, RESULTS + 0.34));

export default function ReviewFilm({ t }: { t: number }) {
  return (
    <Film t={t} scenes={SCENES}>
      {t > DESIGN && t < VIEWS + 0.3 && <Design t={t} />}
      {(t < DESIGN + 1.3 || t > AGAIN) && <Pages t={t} />}
      {t > VIEWS && t < USED + 0.12 && <Views t={t} />}
      {((t > USED + 0.15 && t < ELEMENTS + 0.6) || (t > NOW - 0.1 && t < BEFORE)) && <Hundred t={t} />}
      {t > ELEMENTS && t < NOW + 0.3 && <Elements t={t} />}
      {((t >= BEFORE && t < SUMMARY + 0.6) || (t > AFTER + 0.1 && t < RESULTS + 0.6)) && <Minutes t={t} />}
      {t > SUMMARY && t < AFTER + 0.4 && <Summary t={t} />}
      {t > RESULTS && <Results t={t} from={RESULTS + 0.5} to={AGAIN} facts={FACTS} apart={172} />}
      <Rolls t={t} says={SAYS} />
      <Lines t={t} lines={LINES} />
      <Ball t={t} at={ballAt(t)} presses={TOUCHES} away={among(t)} />
    </Film>
  );
}
