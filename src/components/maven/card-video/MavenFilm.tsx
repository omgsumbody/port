"use client";

import type { ReactNode } from "react";
import {
  along,
  APART,
  Ball,
  BELOW,
  between,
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
import m from "@/components/maven-case/mesh/mesh.module.css";
import { createReview, type Review } from "@/components/maven-case/mesh/review";
import ReviewScreen from "@/components/maven-case/mesh/ReviewScreen";
import { BETTER, COIN as FOUR, NOTES, ROUGH, TONES, toned } from "@/components/maven-case/mesh/sample";
import { After, Answer, Check, Comments, Facts, Html, Part, Rules, Suggests, Tone, Tools, USE } from "./MavenScreens";
import PAGE from "./page.json";
import { lay, MESH, Reset, SPACING, spot, Text, wide, type Word } from "./words";

/*
 * The film of Maven, for its popup on the home page. What all the films are made of is in components/film/kit.
 *
 * Here the ball is the manager: it goes through the minutes, over the same lines again and again, and it writes. The screens
 * are the ones of the case study, on the page Mesh has round them (page.json, from the Figma export). Maven only ever suggests,
 * so whatever gets into the review is put there by the ball.
 */

// ─── The story, in seconds ───

const WALK = [0.5, 1.9]; // through the minutes, as far as the middle
const PAUSED = 2.95;
const SUGGESTS = PAUSED + 2.75; // the first screen
const NEAR1 = SUGGESTS + 2.45; // the camera goes in
const COPY = NEAR1 + 1.75;
const PASTE = COPY + 0.3; // and on to the review
const NO_NEXT = PASTE + 2.35;
const COIN = NO_NEXT + 2.75;
const NEAR2 = COIN + 2.35;
const TAKE = NEAR2 + 2; // a fact is copied
const THERE = TAKE + 0.3; // and taken along to the draft
const WRITE = [THERE + 1, 1.5];
const ANALYZE = WRITE[0] + WRITE[1] + 0.7;
const BACK = ANALYZE + 0.25;
const CHECKED = BACK + 0.85;
const EDITS = CHECKED + 1.65;
const OVER = [EDITS + 0.75, 1.95]; // the same line, again and again
const TONE = OVER[0] + OVER[1] + 1.25;
const NEAR3 = TONE + 2.35;
const OPEN = NEAR3 + 1.25;
const DRAG = [OPEN + 0.95, 0.75];
const APPLY = DRAG[0] + DRAG[1] + 0.75;
const ANSWER = APPLY + 0.25;
const TAKEN = ANSWER + 2.25; // the manager copies it
const USED = TAKEN + 1.5;
const AFTER = USED + 1.9;
const PASSED = AFTER + 3.05;
const RESULTS = PASSED + 3.1;
const AGAIN = RESULTS + 3.75;
export const FILM_SECONDS = Math.round((AGAIN + 1.45) * 60) / 60; // whole pictures

const SCENES = [0, SUGGESTS, NO_NEXT, COIN, EDITS, TONE, USED, AFTER, RESULTS, AGAIN];

const SAYS: Said[] = [
  [-9, "45"],
  [PAUSED + 0.1, "64%"],
  [SUGGESTS - 0.05, ""],
  [NO_NEXT + 0.45, "74%"],
  [COIN - 0.05, ""],
  [OVER[0] + 0.45, "1"],
  [OVER[0] + 0.95, "2"],
  [OVER[0] + 1.45, "3"],
  [OVER[0] + 1.95, "3.6"],
  [TONE - 0.05, ""],
  [AFTER + 0.35, "45"],
  [AFTER + 1.3, "18"],
  [PASSED + 0.1, "20%"],
  [PASSED + 1.35, "63%"],
  [RESULTS, ""],
  [AGAIN + 0.65, "45"],
];
const LINES: Line[] = [
  [-9, PAUSED + 0.12, BELOW, "minutes to write one review, roughly"],
  [PAUSED + 0.2, SUGGESTS + 0.05, BELOW, "of reviews were paused halfway, to look things up"],
  [SUGGESTS + 0.9, NEAR1 + 0.2, UNDER, "Maven Suggests: what Mesh already knows"],
  [NO_NEXT + 0.6, COIN + 0.05, BELOW, "of reviews had no next step"],
  [COIN + 0.94, NEAR2 + 0.2, UNDER, "COIN framework: Maven checks for four things"],
  [OVER[0] + 0.1, TONE + 0.05, BELOW, "edits on each question, to find the right words"],
  [TONE + 0.9, NEAR3 + 0.2, UNDER, "Change tone: the same review, more diplomatic"],
  [USED + 0.6, AFTER + 0.05, 276, "Maven helps, the manager decides"],
  [AFTER + 0.5, AFTER + 1.42, BELOW, "minutes to write one review, before"],
  [AFTER + 1.46, PASSED + 0.12, BELOW, "minutes now"],
  [PASSED + 0.25, PASSED + 1.47, BELOW, "of reviews passed our rubric, before"],
  [PASSED + 1.51, RESULTS + 0.1, BELOW, "pass now"],
  [AGAIN + 0.8, 99, BELOW, "minutes to write one review, roughly"],
];

// ─── The marks ───

const MANY = 45;
const bar = (i: number) => minute(i, MANY);
const TOP = ROW - 22.4 - 6; // on the minutes
const inPlace = (i: number) => Math.round((i * 24) / (MANY - 1)); // which of the 25 columns it goes into
const dark = (yes: boolean) => (yes ? INK : LIGHT);

/** The minutes. Each is four dots on top of each other, and from `split` on that is what they become. */
function Minutes({ t, split, came = 1, fill, then = fill }: { t: number; split: number; came?: number; fill: (i: number) => string; then?: (dot: number) => string }) {
  const out = round(ballAt(t), DOT);
  return list(MANY, (i) => {
    const late = Math.abs(i - 22) * 0.006;
    const [k, open] = [part(t, split + late, 0.75), part(t, split + late, 0.45)];
    if (k === 0) return <Block key={i} at={between(out, bar(i), came)} fill={fill(i)} seen={came > 0 ? 1 : 0} />;
    return list(4, (r) => {
      const n = inPlace(i) * 4 + r;
      const at = { x: mix(bar(i).x, dot(n).x - DOT, k), y: dot(n).y - DOT, w: DOT * 2, h: DOT * 2 + (r < 3 ? APART * (1 - open) : 0), r: DOT };
      return <Block key={i * 4 + r} at={at} fill={blend(fill(i), then(n), part(t, split + 0.15 + inPlace(i) * 0.014, 0.4, SOFT))} />;
    });
  });
}

/** A hundred reviews. Every shade is a moment, and how many are dark from then on. */
function Hundred({ t, from = -9, to, shades }: { t: number; from?: number; to: number; shades: [at: number, many: number][] }) {
  return list(100, (i) => {
    const { x, y } = dot(i);
    const k = comesOut(t, from, x) - goesBack(t, to, x);
    const colour = shades.reduce((is, [at, many]) => blend(is, dark(i < many), part(t, at + (i >> 2) * 0.012, 0.35, SOFT)), LIGHT);
    return <Block key={i} at={round({ x: mix(HOME.x, x, k), y: mix(HOME.y, y, k) }, DOT)} fill={colour} seen={clamp(k * 5)} />;
  });
}

const LONG = 24 * APART + DOT * 2; // as wide as the hundred
const row = (r: number): Rect => ({ x: MID - LONG / 2, y: ROW + (r - 1.5) * APART - DOT, w: LONG, h: DOT * 2, r: DOT });
/** Where the ball is while it goes over them: from the right to the left, back again, and so on. */
function over(t: number) {
  const u = 3.6 * clamp((t - OVER[0]) / OVER[1]);
  const [r, k] = [Math.min(3, Math.floor(u)), u - Math.min(3, Math.floor(u))];
  // The first three are one swing, the last one comes to rest where it stops.
  const way = r < 3 ? (1 - Math.cos(Math.PI * k)) / 2 : 0.6 * Math.sin((clamp(k / 0.6) * Math.PI) / 2) ** 2;
  return { r, way };
}
function Again({ t }: { t: number }) {
  const { r: now, way } = over(t);
  const away = part(t, TONE + 0.08, 0.85);
  return list(4, (r) => {
    const come = part(t, EDITS + 0.04 + r * 0.03, 0.8);
    const words = CHECKS(r, 1);
    const line = { x: words.x + 21 * NEAR, y: words.y + 10 * NEAR - DOT, w: FOUR_WIDE[r] * NEAR, h: DOT * 2, r: DOT };
    const home = spot({ x: 0, y: r * 20 + 10 }, own(427, 91));
    const bones = { x: home.x, y: home.y - 2.4, w: DRAFT_WIDE[r] * WIN.big, h: 4.8, r: 2.4 };
    const at = between(between(line, row(r), come), bones, away);
    const done = t < OVER[0] ? 0 : r < now ? 1 : r === now ? way : 0;
    const w = Math.max(at.h, at.w * done);
    return (
      <g key={r} opacity={part(t, EDITS, 0.3, SOFT) * (1 - part(t, TONE + 0.72, 0.25))}>
        <Block at={at} fill={blend(LIGHT, "#dcdcdc", away)} />
        {done > 0 && <Block at={{ ...at, x: r % 2 ? at.x : at.x + at.w - w, w }} fill={blend(INK, "#dcdcdc", away)} />}
      </g>
    );
  });
}

// ─── The page a question is on ───

const WIN: Cam = { x: 176, y: 48, big: 0.475 }; // a window of 1280 by 714
const CARD: Spot = { x: 256, y: 134 }; // the question in it, 1008 by 552
/** Where something of the question is while the page is in its window. */
const own = (x: number, y: number): Cam => ({ x: WIN.x + (CARD.x + x) * WIN.big, y: WIN.y + (CARD.y + y) * WIN.big, big: WIN.big });
const go = (a: Cam, b: Cam, k: number): Cam => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), big: mix(a.big, b.big, k) });
/** Where the page is when one part of the question is there. */
const page = (at: Cam, x: number, y: number): Cam => ({ x: at.x - (CARD.x + x) * at.big, y: at.y - (CARD.y + y) * at.big, big: at.big });
const aside = (at: Cam, x: number): Cam => ({ ...at, x: at.x + x });

const HEAD = [bone(24, 14, 110, 24), bone(412, 10, 238, 32), bone(268, 90, 120, 16, 8), bone(24, 118, 96, 12, 6), bone(24, 140, 140, 10, 5)];
const MENU = [200, 240, 280, 344, 384, 424].map((y, i) => bone(24, y, i % 3 ? 120 : 150, 12, 6));

type WindowProps = { t: number; from: number; near: number; cam: Cam; bones: Rect[]; review: Review; without: string[]; children?: ReactNode };
/** `without` is what the camera takes along, or what is drawn here instead. */
const Window = ({ t, from, near, cam, bones, review, without, children }: WindowProps) => (
  <Page t={t} from={from} near={near} cam={cam} high={714} ground="#F5F7F9" bones={[...HEAD, ...MENU, ...bones.map((at) => ({ ...at, x: at.x + CARD.x, y: at.y + CARD.y }))]}>
    <g fontFamily={MESH}>
      <Raw defs svg={PAGE.defs} />
      <Raw svg={PAGE.menu} />
      <Raw svg={PAGE.title} />
      <g transform={`translate(${CARD.x} ${CARD.y})`}>
        <Html w={1008} h={552} style={{ overflow: "hidden", borderRadius: 8, background: "#fff" }}>
          <style>{without.map((name) => `[data-real] .${name}{visibility:hidden}`).join("")}</style>
          <div data-real="" style={{ borderRadius: "inherit" }}>
            <ReviewScreen review={review} />
          </div>
          {children}
        </Html>
      </g>
      <Raw svg={PAGE.header} />
    </g>
  </Page>
);
const Round = ({ t, from, to, children }: { t: number; from: number; to: number; children: ReactNode }) => (
  <Swing t={t} from={from} to={to} round={ballAt(t)}>
    {children}
  </Swing>
);

// ─── Maven Suggests: a fact, copied into the review ───

const EMPTY = createReview("suggests");
const NOTED: Cam = { x: 282, y: 72, big: 1.1 }; // the card, near
const BOX: Cam = { x: 204, y: 166, big: 1.1 }; // and the review
const FACT = NOTES[0][1];
// Their letters are measured, so they can only be laid when the film runs.
const once = <T,>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};
const factThere = once(() => lay(FACT, 298, wide("Goal", 590) + wide(" ")));
const factHere = once(() => lay(FACT, 478));
const end = (words: Word[]) => words.at(-1)!.to;

function SuggestsScene({ t }: { t: number }) {
  const k = part(t, NEAR1, 0.95);
  const at = go(own(66, 89), NOTED, k);
  const card = <Suggests high={mix(372, 305, k)} foot={1 - clamp(k * 2.5)} copied={t >= COPY} notes={list(5, (i) => part(t, SUGGESTS + 1.2 + i * 0.14, 0.45, SOFT))} />;
  return (
    <Round t={t} from={SUGGESTS + 0.26} to={NO_NEXT + 0.12}>
      <Window t={t} from={SUGGESTS + 0.26} near={NEAR1} cam={page(at, 66, 89)} review={EMPTY} without={[m.suggests]} bones={[bone(20, 22, 420, 16, 8), bone(66, 89, 360, 372), bone(482, 77, 200, 12, 6), bone(482, 125, 502, 42), bone(482, 203, 502, 271)]}>
        {t < NEAR1 && <div style={{ position: "absolute", left: 66, top: 89, width: 360 }}>{card}</div>}
      </Window>
      {t >= NEAR1 && (
        <Part at={at} seen={1 - part(t, PASTE, 0.4, SOFT)}>
          <Html w={360} h={372}>{card}</Html>
        </Part>
      )}
      <Part at={BOX} seen={part(t, PASTE + 0.65, 0.5, SOFT)}>
        <Html w={502} h={150}>
          <Comments high={150} awake={part(t, PASTE + 1.2, 0.5, SOFT)} />
        </Html>
      </Part>
      {t > COPY && <Reset t={t} from={PASTE} down={0.22} a={{ words: factThere(), at: { ...NOTED, ...spot({ x: 17, y: 56 }, NOTED) } }} b={{ words: factHere(), at: { ...BOX, ...spot({ x: 12, y: 12 }, BOX) } }} />}
    </Round>
  );
}

// ─── COIN: what is missing, and the line that adds it ───

const MISSING = BETTER.slice(0, BETTER.indexOf(" Next quarter"));
const THREE = createReview("coin", { draft: MISSING, comments: ROUGH, analyzed: null, blocks: [{ id: 0, is: "coin", from: MISSING }] });
const NEAR = 1.3;
const [LEFT, UP, LATE, LATER] = [251, 101, 299, 146]; // the four things, first and in the end
/** Where one of the four stands: `k` is how much it has moved to its place in the end. */
const CHECKS = (i: number, k: number): Cam => ({ x: mix(LEFT, LATE, k), y: mix(UP + i * 30 * NEAR, LATER + (34 + i * 30) * NEAR, k), big: NEAR });
const FACTS: Cam = { x: LEFT, y: UP + 122 * NEAR, big: NEAR };
const FOUR_WIDE = [257, 245, 149, 178]; // how long the four of them are
const DRAFT_WIDE = [538, 508, 549, 490]; // and the lines of the draft
const DRAFT: Cam = { x: 148, y: 144, big: 1.2 };
const TO_DRAFT = 420;
const lines = once(() => lay(BETTER, 554));
const [ADDED, TAKEN_ALONG] = [MISSING.split(" ").length, FOUR[3].facts[0][1].split(" ").slice(1)]; // support and sales
const inFact = once(() => lay(FOUR[3].facts[0][1], 999, wide(FOUR[3].facts[0][0]) + 6).slice(1));
const texts = (at: Cam): Cam => ({ ...at, y: at.y + 24 * at.big });

function CoinScene({ t }: { t: number }) {
  const k = part(t, NEAR2, 0.95);
  const on = part(t, THERE, 0.95) - part(t, BACK, 0.95);
  const back = t > ANALYZE;
  const [panel, draft] = [-TO_DRAFT * on, TO_DRAFT * (1 - on)];
  const [there, here] = [t < ANALYZE ? 1 - part(t, THERE, 0.4, SOFT) : clamp(2 - on * 2), t < ANALYZE ? clamp(on * 1.8 - 0.6) : 1 - part(t, BACK, 0.4, SOFT)];
  const at = (i: number) => go(own(24, [144, 168, 192, 248][i]), CHECKS(i, back ? 1 : 0), k);
  const off = part(t, EDITS - 0.05, 0.3, SOFT); // they become the lines that are gone over
  const all = lines();
  const words = { ...texts(DRAFT) };
  const first = all.findIndex((word, i) => i > ADDED && word.text === TAKEN_ALONG[0]);
  const along = (i: number) => i >= first && i < first + TAKEN_ALONG.length;
  const pen = t < WRITE[0] + WRITE[1] ? (ballAt(t).x - words.x) / words.big : 999;
  return (
    <Round t={t} from={COIN + 0.26} to={99}>
      <Window t={t} from={COIN + 0.26} near={NEAR2} cam={page(at(0), 24, 144)} review={THREE} without={t < NEAR2 ? [] : [m.line, m.facts]} bones={[bone(20, 16, 24, 24), bone(56, 20, 260, 16, 8), ...[68, 100, 144, 168, 192, 248].map((y, i) => bone(24, y + 4, [220, 300, 270, 250, 170, 200][i], 12, 6)), bone(24, 274, 352, 92), bone(415, 83, 578, 414)]} />
      {t >= NEAR2 &&
        list(4, (i) => (
          <Part key={i} at={aside(at(i), panel)} seen={there * (1 - off)}>
            <Html w={352} h={20}>
              <Check at={i} there={i < 3 ? 1 : part(t, CHECKED, 0.4, SOFT)} />
            </Html>
          </Part>
        ))}
      {t >= NEAR2 && !back && (
        <Part at={aside(go(own(24, 274), FACTS, k), panel)} seen={there}>
          <Html w={352} h={92}>
            <Facts of={3} copied={t >= TAKE} />
          </Html>
        </Part>
      )}
      {back && (
        <Part at={{ x: LATE + panel, y: LATER, big: NEAR }} seen={part(t, CHECKED + 0.1, 0.5, SOFT) * (1 - off)}>
          <Html w={352} h={20}>
            <strong>Well done, your draft is perfect!</strong>
          </Html>
        </Part>
      )}
      <Part at={aside(DRAFT, draft)} seen={here}>
        <Html w={554} h={16}>
          <YourDraft />
        </Html>
      </Part>
      <Text words={all.slice(0, ADDED)} at={aside(words, draft)} seen={here} />
      <Part at={{ ...aside(DRAFT, draft), y: DRAFT.y + 128 * DRAFT.big }} seen={here}>
        <Tools pressed={t >= ANALYZE && t < ANALYZE + 0.3 ? "Analyze" : undefined} />
        <Use />
      </Part>
      {/* The words that were copied come along, and the ball writes the others round them. */}
      <Text words={all.filter((_, i) => i >= ADDED && !along(i))} at={aside(words, back ? draft : 0)} seen={t > WRITE[0] ? (back ? here : 1) : 0} upTo={pen} />
      {t > TAKE && (
        <Reset t={t} from={THERE} a={{ words: inFact(), at: { ...FACTS, ...spot({ x: 12, y: 32 }, FACTS) } }} b={{ words: all.filter((_, i) => along(i)), at: aside(words, back ? draft : 0), seen: back ? here : 1 }} />
      )}
    </Round>
  );
}
const Use = ({ pressed }: { pressed?: boolean }) => (
  <>
    <rect x={USE.x} width={USE.w} height={USE.h} rx={4} fill={pressed ? PRESSED : BLUE} />
    <UseThis />
  </>
);
const UseThis = () => (
  <text x={USE.x + USE.w / 2} y={21} textAnchor="middle" fontFamily={MESH} fontSize={14} fontWeight={590} letterSpacing={SPACING} fill="#fff">
    Use This
  </text>
);

// ─── Change tone: an answer, and what the manager does with it ───

const DIPLOMATIC = 3;
const FULL = createReview("coin", { draft: BETTER, comments: ROUGH, analyzed: null, blocks: [{ id: 0, is: "coin", from: BETTER }] });
// Of the whole review, the sentence that has just been added: there one sees best what the tone does.
const lastOf = (text: string) => text.slice(text.indexOf("Next quarter"));
const neutral = once(() => lay(lastOf(BETTER), 999));
const softer = once(() => lay(lastOf(toned(BETTER, DIPLOMATIC)), 999));
const CLOSE = 1.15;
const [REST, RAISED] = [210, 138]; // how high it stands, and while the slider is open
const line = (words: Word[], y: number): Cam => ({ x: MID - (end(words) / 2) * CLOSE, y, big: CLOSE });
const UNDER_IT = 46; // what is under the line, from its top
const SLIDER: Cam = { x: MID - 145 * CLOSE, y: RAISED + UNDER_IT, big: CLOSE };
const TOOLS_AT: Cam = { x: MID - ((181.4 + USE.x + USE.w) / 2) * CLOSE, y: REST + 46 * CLOSE, big: CLOSE };
const ICONS: Cam = { x: MID - 46 * CLOSE, y: REST + 32 * CLOSE, big: CLOSE };
const RULE: Rect = { x: MID - 60, y: 193, w: 120, h: 41.7, r: 5.2 }; // Use This, alone
/** What stands over the line, in the middle of it. */
const Over = ({ at, seen, h, children }: { at: Cam; seen: number; h: number; children: ReactNode }) => (
  <Part at={at} seen={seen}>
    <Html w={300} h={h} style={{ display: "flex", justifyContent: "center" }}>
      {children}
    </Html>
  </Part>
);
const YourDraft = () => (
  <p className={m.label} style={{ color: "inherit" }}>
    Your final draft
  </p>
);

function ToneScene({ t }: { t: number }) {
  const k = part(t, NEAR3, 0.95);
  const near = t >= NEAR3;
  const high = t < ANSWER ? mix(REST, RAISED, part(t, OPEN + 0.05, 0.7)) : mix(RAISED, REST, part(t, ANSWER, 0.8)); // the line, and all that belongs to it
  const at = go(own(427, 151), line(neutral(), high), k);
  const over = (y: number): Cam => ({ x: MID - 150 * CLOSE, y: y - 24 * CLOSE, big: CLOSE });
  const open = Math.min(part(t, OPEN + 0.24, 0.5, SOFT), 1 - part(t, APPLY + 0.16, 0.22, SOFT));
  const back = part(t, TAKEN + 0.3, 0.45, SOFT); // it is in the draft
  const gone = part(t, USED + 0.2, 0.35, SOFT); // all but one button
  const button = between({ x: TOOLS_AT.x + USE.x * CLOSE, y: TOOLS_AT.y, w: USE.w * CLOSE, h: USE.h * CLOSE, r: 4 * CLOSE }, RULE, part(t, USED + 0.25, 0.8));
  const off = part(t, AFTER - 0.16, 0.38); // it goes into the ball
  const answer = part(t, ANSWER + 0.3, 0.5, SOFT) * (1 - part(t, TAKEN + 0.2, 0.25, SOFT));
  return (
    <>
      <Window t={t} from={TONE + 0.1} near={NEAR3} cam={page(at, 427, 151)} review={FULL} without={near ? [m.tools] : []} bones={[bone(20, 16, 24, 24), bone(56, 20, 260, 16, 8), ...[68, 96, 124, 148, 172, 196].map((y, i) => bone(24, y + 4, [220, 230, 270, 250, 170, 190][i], 12, 6)), bone(619, 516, 260, 16, 8), bone(900, 508, 92, 32)]} />
      {near && t < ANSWER + 0.3 && (
        <>
          <Over at={over(at.y)} h={16} seen={part(t, NEAR3 + 0.55, 0.4, SOFT) * (1 - part(t, ANSWER, 0.2, SOFT))}>
            <YourDraft />
          </Over>
          <Part at={go(own(438, 508), TOOLS_AT, k)} seen={1 - part(t, OPEN + 0.12, 0.2, SOFT)}>
            <Tools pressed={t >= OPEN ? "Change Tone" : undefined} />
            <Use />
          </Part>
        </>
      )}
      {near && t < ANSWER && <Text words={neutral()} at={at} />}
      {open > 0 && (
        <Part at={{ x: MID, y: high + UNDER_IT, big: mix(0.96, 1, open) }} seen={open}>
          <Part at={{ ...SLIDER, x: SLIDER.x - MID, y: 0 }}>
            <Html w={290} h={154}>
              <Tone tone={2 + part(t, DRAG[0], DRAG[1])} says={TONES[DIPLOMATIC]} name={part(t, DRAG[0] + 0.3, 0.4, SOFT)} pressed={t >= APPLY} />
            </Html>
          </Part>
        </Part>
      )}
      {t >= ANSWER && (
        <>
          <g opacity={1 - gone}>
            <Reset t={t} from={ANSWER} a={{ words: neutral(), at: line(neutral(), RAISED) }} b={{ words: softer(), at: line(softer(), REST) }} />
            <Over at={over(REST)} h={16} seen={back}>
              <YourDraft />
            </Over>
            <Part at={TOOLS_AT} seen={back}>
              <Tools />
            </Part>
          </g>
          <Over at={{ ...over(REST), y: high - 30 * CLOSE }} h={20} seen={answer}>
            <Answer pill={TONES[DIPLOMATIC]} />
          </Over>
          <Part at={{ ...ICONS, y: high + 32 * CLOSE }} seen={answer}>
            <Html w={92} h={28}>
              <After copied={t >= TAKEN} />
            </Html>
          </Part>
          <g opacity={back}>
            <Block at={between(button, round(ballAt(t), DOT), off)} fill={blend(t >= USED && t < USED + 0.3 ? PRESSED : BLUE, INK, off * 1.3)} seen={1 - part(t, AFTER + 0.2, 0.08)} />
            <g opacity={1 - clamp(off * 5)} transform={`translate(${button.x} ${button.y}) scale(${button.w / USE.w}) translate(${-USE.x} 0)`}>
              <UseThis />
            </g>
          </g>
        </>
      )}
    </>
  );
}

// ─── The results ───

const RESULT: Fact[] = [
  ["60%", ["less time", "on each review"]],
  ["215%", ["better", "feedback"]],
  ["$5,000", ["saved per manager,", "at most"]],
];

// ─── The ball ───

const near = (x: number, y: number, at: Cam) => [at.x + x * at.big, at.y + y * at.big] as const;
const [note, fact, tool] = [own(403, 159), own(358, 316), own(427 + 490 + 16, 91 + 70)]; // what it goes to in the three windows
const START = { x: MID - 22 * APART, y: TOP, r: 6 };
const way = once((): Way => {
  const [last, line, fact2] = [lines().slice(ADDED), texts(DRAFT), near(349, 47, FACTS)];
  return [
    [WALK[0], WALK[1], MID, TOP, 6, STEADY],
    [PAUSED + 0.05, 0.5, HOME.x, HOME.y, DOT],
    [SUGGESTS + 0.12, 0.34, HOME.x, HOME.y, 7],
    [SUGGESTS + 0.42, 0.85, note.x, note.y, 7],
    [NEAR1, 0.95, ...near(351, 85, NOTED), 9],
    [PASTE, 1, ...near(12 + end(factHere()) + 13, 22, BOX), 8],
    [NO_NEXT - 0.16, 0.5, HOME.x, HOME.y, DOT],
    [COIN + 0.12, 0.34, HOME.x, HOME.y, 7],
    [COIN + 0.42, 0.85, fact.x, fact.y, 7],
    [NEAR2, 0.95, ...fact2, 9],
    [THERE, 0.45, fact2[0], fact2[1] + 34, 8],
    [THERE + 0.05, 0.95, ...near(-8, 70, line), 8],
    [WRITE[0], WRITE[1], ...near(end(last) + 9, 70, line), 8, STEADY],
    [WRITE[0] + WRITE[1] + 0.1, 0.55, ...near(430, 160, DRAFT), 9],
    [BACK, 0.95, ...near(21 + FOUR_WIDE[3] + 14, 10, CHECKS(3, 1)), 8],
    [EDITS + 0.05, 0.65, MID + LONG / 2, row(0).y + DOT, 6],
  ];
});
const way2: Way = [
  [TONE + 0.15, 0.9, tool.x, tool.y, 7],
  [NEAR3, 0.95, MID + 300, REST + 11, 9],
  [NEAR3 + 0.6, 0.6, ...near(238, 32, TOOLS_AT), 9],
  [OPEN + 0.14, 0.7, ...near(145, 53, SLIDER), 9],
  [DRAG[0], DRAG[1], ...near(205.75, 53, SLIDER), 9],
  [DRAG[0] + DRAG[1] + 0.12, 0.5, ...near(279, 144, SLIDER), 9],
  [ANSWER + 0.35, 1.1, ...near(92, 31, ICONS), 9],
  [TAKEN + 0.25, 0.85, ...near(546, 30, TOOLS_AT), 9],
  [USED + 0.25, 0.8, MID + 52, 232, 9],
  [AFTER - 0.05, 0.5, HOME.x, HOME.y, DOT],
  [RESULTS + 0.12, 0.34, HOME.x, HOME.y, 7],
  [RESULTS + 0.36, 0.7, MID, 340, 7],
  [AGAIN - 0.05, 0.75, START.x, START.y, 6],
];
const PRESSES = [COPY, TAKE, ANALYZE, OPEN, APPLY, TAKEN, USED];

function ballAt(t: number) {
  if (t < OVER[0]) return along(way(), t, START);
  const { r, way: k } = over(Math.min(t, TONE));
  const { x, y } = row(r);
  const turn = r > 0 ? part(k, 0, 0.12, SOFT) : 1; // down to the next one
  const at = { x: x + LONG * (r % 2 ? k : 1 - k), y: mix(y - APART, y, turn) + DOT, r: 6 };
  return along(way2, t, at);
}
/** Where it is one of the marks. */
const among = (t: number) => Math.max(seen(t, PAUSED + 0.3, SUGGESTS + 0.34), seen(t, NO_NEXT + 0.3, COIN + 0.34), seen(t, AFTER + 0.12, RESULTS + 0.34));

export default function MavenFilm({ t }: { t: number }) {
  const walked = (i: number) => blend(LIGHT, INK, (ballAt(t).x - bar(i).x) / DOT);
  const ball = <Ball t={t} at={ballAt(t)} presses={PRESSES} away={among(t)} />;
  const behind = t > AFTER + 0.2 && t < PASSED; // what comes out of it covers it
  return (
    <Film t={t} scenes={SCENES} commas lean={0.024}>
      <Rules />
      {behind && ball}
      {t < PAUSED + 1.1 && <Minutes t={t} split={PAUSED} fill={walked} then={(n) => dark(n < 64)} />}
      {t >= PAUSED + 1.1 && t < SUGGESTS + 0.6 && <Hundred t={t} to={SUGGESTS - 0.02} shades={[[-9, 64]]} />}
      {t > SUGGESTS && t < NO_NEXT + 0.12 && <SuggestsScene t={t} />}
      {t > NO_NEXT + 0.15 && t < COIN + 0.6 && <Hundred t={t} from={NO_NEXT + 0.2} to={COIN - 0.02} shades={[[NO_NEXT + 0.95, 74]]} />}
      {t > COIN && t < EDITS + 0.3 && <CoinScene t={t} />}
      {t > TONE && t < AFTER + 0.4 && <ToneScene t={t} />}
      {t > EDITS - 0.02 && t < TONE + 1 && <Again t={t} />}
      {t > AFTER + 0.1 && t < PASSED + 1.1 && (
        <Minutes t={t} split={PASSED} came={part(t, AFTER + 0.22, 0.75, SOFT)} fill={(i) => blend(INK, dark(i < 18), part(t, AFTER + 1.3 + (44 - i) * 0.012, 0.4, SOFT))} then={(n) => dark(n < 20)} />
      )}
      {t >= PASSED + 1.1 && t < RESULTS + 0.6 && <Hundred t={t} to={RESULTS - 0.02} shades={[[-9, 20], [PASSED + 1.38, 63]]} />}
      {t > RESULTS && <Results t={t} from={RESULTS + 0.5} to={AGAIN} facts={RESULT} apart={232} />}
      {t > AGAIN + 0.4 && <Minutes t={t} split={99} came={part(t, AGAIN + 0.5, 0.85, SOFT)} fill={walked} />}
      <Rolls t={t} says={SAYS} />
      <Lines t={t} lines={LINES} />
      {!behind && ball}
    </Film>
  );
}
