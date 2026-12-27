"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useSlideClock } from "@/components/stories/clock";
import { loadStoryFonts } from "@/components/maven/stories/MavenStoryScene";
import type { Library } from "../card-video/motion";
import { Checked, CHOSEN, FIRST_ROW, HAND, Pieces, SMALL, TOKEN } from "../card-video/shared";
import { FINISHED, IN_2025, IN_2026 } from "../card-video/table";
import { lay } from "../library";
import { MINIS } from "../minis";
import { V2 } from "../numbers";
import { Table, windowAt } from "./pages";
import { ACROSS, AREA, CARD, DOWN, HEADING, STORY_H, STORY_SECONDS, STORY_W, storyOf, UP, VIEW_H, WINDOW, type StoryNumber } from "./story";

/*
 * The film of Rabbit (card-video) put together anew for a portrait screen, in three slides as long as Maven's. The player's
 * clock moves them.
 *
 *   1  7.5s. The library, and into its most used component, the table row. The same table in 6 insertions and in 28.
 *   2  7.5s. One token is switched on, and four pages of the product turn dark.
 *   3  8s. The pages become the library: 79 components, then 47. It goes into Mesh's logo, and the results stay to the end.
 *
 * Built at 390 x 700 and scaled to fit.
 */

const GROUND = "#e9e8e4";
const MASK = `linear-gradient(to bottom, transparent 58px, #000 76px, #000 ${VIEW_H - 16}px, transparent)`; // nothing runs under the player's header
const SERIF = "var(--font-anthropic-serif), Georgia, serif";
const SANS = "var(--font-anthropic-sans), var(--font-inter), sans-serif";
const [INK, MUTED] = ["#121212", "#5F5C55"];

const CAPTIONS: Record<StoryNumber, [name: string, title: string]> = {
  1: ["Components", "The same table,\nfrom 28 insertions to 6"],
  2: ["Tokens", "One change, everywhere"],
  3: ["Library", "From 79 components to 47"],
};
const RESULTS: [value: ReactNode, says: string][] = [
  [
    <span key="79" style={{ display: "flex", alignItems: "center", gap: 12 }}>
      79
      <svg width="34" height="20" viewBox="0 0 34 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 10h29M23 2.500 31 10l-8 7.500" />
      </svg>
      47
    </span>,
    "components in a year",
  ],
  ["31", "used by all seven teams"],
  ["35%", "less often detached"],
];
const DESCRIPTIONS: Record<StoryNumber, string> = {
  1: "The library of Rabbit, every component as big as it is used. The same table is put together in 6 insertions with the components of 2026, and in 28 with those of 2025.",
  2: "The token theme/dark-mode-surface is switched on, and four pages of Mesh turn dark at once: Reviews, Goals, Develop and Feedback.",
  3: "The pages become the library. In a year it went from 79 components to 47. 31 of them are used by all seven teams, and they are detached 35% less often.",
};

// ─── The library, for a tall screen ───

const GAP = 5;
const blocks = (year: 2025 | 2026) =>
  lay(year, AREA.w + GAP, AREA.h + GAP, 1.25)
    .filter(({ w, h }) => year === 2025 || Math.min(w, h) > 14) // two are used so rarely that they would only be slivers
    .map(({ x, y, w, h, name, kind }) => {
      const gap = Math.min(GAP, w / 4, h / 4);
      return { name, kind, x: AREA.x + x, y: AREA.y + y, w: w - gap, h: h - gap };
    });
const NOW = blocks(2026).map((block) => ({ ...block, teams: V2.find(([name]) => name === block.name)![2] }));
const BEFORE = blocks(2025);
const LIBRARY: Library = { now: NOW, before: BEFORE };
const tile = ({ x, y, w, h }: Library["before"][number]): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: Math.min(12, (w + 6) / 6), background: "#fff", overflow: "hidden" });

/** The components of 2026. Awake, they also have the drawing they turn into. */
const Now = ({ awake = false }: { awake?: boolean }) =>
  NOW.map((block, i) => (
    <div key={block.name} data-tile="" style={tile(block)}>
      <svg viewBox="0 0 100 72" style={SMALL}>
        {MINIS[block.kind](0)}
      </svg>
      {awake && (
        <svg viewBox="0 0 100 72" style={{ display: "none" }}>
          {i ? MINIS[block.kind](1) : CHOSEN}
        </svg>
      )}
    </div>
  ));

// ─── The tables and the pages ───

const card = (up = 0): CSSProperties => ({ position: "absolute", left: CARD.x, top: CARD.y - up, width: CARD.w, height: CARD.h, borderRadius: 16, background: "#fff" });
const Heading = ({ year, many, up = 0 }: { year: number; many: number; up?: number }) => (
  <div data-heading={year} data-only="" style={{ position: "absolute", left: CARD.x + 4, top: CARD.y - HEADING - up, width: CARD.w - 8, height: 52, display: "flex", justifyContent: "space-between", alignItems: "center", color: "#1b2330", fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em" }}>
    <span>{year}</span>
    <span data-count={many} style={{ display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap" }}>
      <b style={{ fontSize: 42, fontWeight: 600, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums" }}>{many}</b>
      <span style={{ fontSize: 27, fontWeight: 500 }}>insertions</span>
      <Checked size={28} />
    </span>
  </div>
);
const NAMES = ["Reviews", "Goals", "Develop", "Feedback"];
const photo = (name: string, look: "light" | "dark") => `/rabbit/story/${name.toLowerCase()}-${look}.webp`;
/** The pages, which are ready before the slide begins. */
export const PHOTOS = NAMES.flatMap((name) => [photo(name, "light"), photo(name, "dark")]);
const Photos = ({ look }: { look: "light" | "dark" }) =>
  NAMES.map((name, i) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={name}
      data-page={look === "light" ? i : undefined}
      src={photo(name, look)}
      alt=""
      draggable={false}
      style={{ ...windowAt(i), maxWidth: "none", borderRadius: 32, boxShadow: look === "light" ? "0 0 0 1px rgba(27,35,48,0.08), 0 14px 50px rgba(27,35,48,0.1)" : undefined }}
    />
  ));
const Everything = () => (
  <>
    {NAMES.map((name, i) => (
      <div key={name} data-name="" style={{ position: "absolute", left: WINDOW.x + 12 + (i % 2) * ACROSS, top: (i >> 1) * DOWN - 92, fontSize: 56, lineHeight: "76px", fontWeight: 600, letterSpacing: "-0.02em", color: "#1b2330" }}>
        {name}
      </div>
    ))}
    <Photos look="light" />
    <div data-night="" style={{ position: "absolute", left: 0, top: 0, width: WINDOW.x + ACROSS + WINDOW.w, height: DOWN + WINDOW.h }}>
      <Photos look="dark" />
    </div>
  </>
);
const World = ({ children }: { children: ReactNode }) => (
  <div data-world="" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0" }}>
    {children}
  </div>
);

const SCENES: Record<StoryNumber, ReactNode> = {
  1: (
    <>
      <World>
        <div data-card="2025" style={card(UP)} />
        <Table up={UP}>
          <Pieces year={2025} pieces={IN_2025} />
        </Table>
        <Heading year={2025} many={28} up={UP} />
        <div data-card="2026" style={card()} />
        <Table>
          {FIRST_ROW}
          <Pieces year={2026} pieces={IN_2026} />
        </Table>
        <Heading year={2026} many={6} />
      </World>
      <div data-library="" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0" }}>
        <Now awake />
      </div>
    </>
  ),
  2: (
    <>
      <World>
        <Everything />
        <div data-first="">
          <div data-card="2026" style={card()} />
          <Table>{FINISHED}</Table>
        </div>
        <div data-only="">
          <div style={card(UP)} />
          <Table up={UP}>{FINISHED}</Table>
        </div>
        <Heading year={2025} many={28} up={UP} />
        <Heading year={2026} many={6} />
      </World>
      {TOKEN}
      {HAND}
    </>
  ),
  3: (
    <>
      <World>
        <Everything />
      </World>
      {BEFORE.map((block) => (
        <div key={block.name} data-old="" style={tile(block)}>
          <svg viewBox="0 0 100 72" style={SMALL}>
            {MINIS[block.kind](0)}
          </svg>
        </div>
      ))}
      <Now />
      {TOKEN}
    </>
  ),
};

const Results = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 135, display: "flex", flexDirection: "column", alignItems: "center", color: INK }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img data-sign="" src="/home-cube/logos/mesh.svg" alt="" width={108} height={36} style={{ display: "block" }} />
    <p data-by="" style={{ margin: "10px 0 34px", fontFamily: SANS, fontSize: 13, lineHeight: "18px", color: MUTED, letterSpacing: "0.01em" }}>
      Design system, since August 2022
    </p>
    {RESULTS.map(([value, says], i) => (
      <div key={says} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        {i > 0 && <div data-rule="" style={{ width: 48, height: 1, margin: "16px 0", background: "#C6C1B5" }} />}
        <div data-result="" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <span style={{ fontFamily: SERIF, fontSize: 56, lineHeight: "58px", letterSpacing: "-0.01em" }}>{value}</span>
          <span style={{ fontFamily: SANS, fontSize: 15, lineHeight: "20px", color: MUTED }}>{says}</span>
        </div>
      </div>
    ))}
  </div>
);

export default function RabbitStoryScene({ story }: { story: StoryNumber }) {
  const root = useRef<HTMLDivElement>(null);
  const clock = useSlideClock();
  useLayoutEffect(() => {
    const draw = storyOf(story, root.current!, LIBRARY);
    const seek = (ms: number) => draw(clock.reduced ? STORY_SECONDS[story] : ms / 1000);
    seek(clock.now());
    return clock.subscribe(seek);
  }, [clock, story]);
  const [name, title] = CAPTIONS[story];

  return (
    <div ref={root} aria-hidden="true" style={{ position: "relative", width: STORY_W, height: STORY_H, fontFamily: "var(--font-inter), sans-serif", letterSpacing: "-0.01em", textRendering: "geometricPrecision" }}>
      <div style={{ position: "absolute", left: -200, top: 0, width: STORY_W + 400, height: VIEW_H, overflow: "hidden", maskImage: MASK, WebkitMaskImage: MASK }}>
        <div style={{ position: "absolute", left: 200, top: 0, width: STORY_W, height: VIEW_H }}>{SCENES[story]}</div>
      </div>
      {story === 3 && <Results />}
      <div data-caption="" style={{ position: "absolute", left: 24, right: 24, top: VIEW_H + 10 }}>
        <p style={{ margin: 0, fontFamily: SANS, fontSize: 12, lineHeight: "18px", fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", color: MUTED }}>{name}</p>
        <p style={{ margin: "4px 0 0", fontFamily: SERIF, fontSize: 24, lineHeight: "30px", color: INK, letterSpacing: "-0.005em", whiteSpace: "pre-line" }}>{title}</p>
      </div>
    </div>
  );
}

/** One of the slides, scaled to the player's screen. */
export function RabbitStorySlide({ story }: { story: StoryNumber }) {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    void loadStoryFonts().then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);
  useLayoutEffect(() => {
    const [el, inner] = [box.current!, stage.current!];
    const fit = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      const k = Math.min(w / STORY_W, h / STORY_H);
      inner.style.transform = `translate(${(w - STORY_W * k) / 2}px, ${(h - STORY_H * k) / 2}px) scale(${k})`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} style={{ position: "absolute", inset: 0, overflow: "hidden", background: GROUND }}>
      <div ref={stage} style={{ position: "absolute", left: 0, top: 0, width: STORY_W, height: STORY_H, transformOrigin: "0 0", visibility: ready ? "visible" : "hidden" }}>
        <RabbitStoryScene story={story} />
      </div>
      <p className="sr-only">{DESCRIPTIONS[story]}</p>
    </div>
  );
}
