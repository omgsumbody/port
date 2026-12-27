"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { lay } from "../library";
import { MINIS } from "../minis";
import { V2 } from "../numbers";
import { film, SPACE, TABLE, VIEW_H, VIEW_W, type Library } from "./film";
import { Page, PAGE_H, PAGE_W, PAGES, Shared } from "./pages";
import { Checked, CHOSEN, FIRST_ROW, HAND, Pieces, SMALL, TOKEN } from "./shared";
import { FINISHED, IN_2025, IN_2026, TABLE_H, TABLE_W } from "./table";

const [EDGE, GAP] = [15, 6];
const [WIDE, HIGH] = [VIEW_W - 2 * EDGE + GAP, VIEW_H - 2 * EDGE + GAP];
// The popup has a ball in its corner that closes it. The library leaves as much room there as one of its own blocks would need,
// so the ball covers nothing. It is laid out upside down, since that corner is its last one.
const blocks = (year: 2025 | 2026, free: number) =>
  lay(year, WIDE, HIGH, 1.2, free)
    .filter(({ w, h }) => year === 2025 || Math.min(w, h) > 20) // two are used so rarely that they would only be slivers
    .map(({ x, y, w, h, name, kind }) => {
      const gap = Math.min(GAP, w / 4, h / 4);
      return { name, kind, x: EDGE + x, y: EDGE + HIGH - y - h, w: w - gap, h: h - gap };
    });
const NOW = blocks(2026, 88).map((block) => ({ ...block, teams: V2.find(([name]) => name === block.name)![2] }));
const BEFORE = blocks(2025, 0);
const LIBRARY: Library = { now: NOW, before: BEFORE };

const tile = ({ x, y, w, h }: Library["before"][number]): CSSProperties => ({ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: Math.min(12, (w + GAP) / 6), background: "#fff", overflow: "hidden" });
const sheet = (i: number): CSSProperties => ({
  position: "absolute",
  left: (i % 2) * (PAGE_W + SPACE),
  top: (i >> 1) * (PAGE_H + SPACE),
  width: PAGE_W,
  height: PAGE_H,
  borderRadius: 32,
  overflow: "hidden",
  boxShadow: "0 0 0 1px rgba(27,35,48,0.08), 0 14px 50px rgba(27,35,48,0.1)",
});
const table = (year: number | "night", left: number, inside: React.ReactNode) => (
  <svg data-table={year} data-only={year === 2025 ? "2025" : undefined} viewBox={`0 0 ${TABLE_W} ${TABLE_H}`} style={{ position: "absolute", left, top: TABLE.y, width: TABLE_W * TABLE.k, height: TABLE_H * TABLE.k, overflow: "visible" }}>
    {inside}
  </svg>
);

const BIG = 1 / 0.87; // what is written next to the tables is seen from this far away
const STAT: CSSProperties = { display: "flex", alignItems: "baseline", gap: 10, fontSize: 44, lineHeight: "44px", fontWeight: 600, letterSpacing: "-0.035em", color: "#1b2330" };
const SAYS: CSSProperties = { marginTop: 5, fontSize: 16, lineHeight: "22px", fontWeight: 500, color: "#4F5663" };

/** The film for the home page: fifteen seconds, one idea. One change, everywhere. */
export default function RabbitCardScene({ ready }: { ready: (draw: (seconds: number) => void) => void }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const draw = film(root.current!, LIBRARY);
    draw(0);
    ready(draw);
  }, [ready]);

  return (
    <div ref={root} style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#e9e8e4", fontFamily: "var(--font-inter), sans-serif", letterSpacing: "-0.01em", textRendering: "geometricPrecision" }}>
      <Shared />
      <div data-sheet="" style={{ position: "absolute", inset: 0, background: "#fff" }} />

      {/* Two tables, and the page one of them belongs to, with three more pages around it */}
      <div data-world="" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0" }}>
        {PAGES.map((page, i) => (
          <div key={page.name} data-page={i} style={sheet(i)}>
            <Page {...page} />
          </div>
        ))}
        {/* Beside the middle of the pages, since the popup has its closing ball in the corner */}
        {PAGES.map(({ name }, i) => (
          <div
            key={name}
            data-name=""
            style={{ position: "absolute", top: (i >> 1) * (PAGE_H + SPACE) + PAGE_H / 2 - 30, left: i % 2 ? 2 * PAGE_W + SPACE + 46 : -346, width: 300, textAlign: i % 2 ? "left" : "right", fontSize: 52, lineHeight: "60px", fontWeight: 600, letterSpacing: "-0.02em", color: "#1b2330" }}
          >
            {name}
          </div>
        ))}
        {table(2025, TABLE.left, <Pieces year={2025} pieces={IN_2025} />)}
        {table(
          2026,
          TABLE.x,
          <>
            {FIRST_ROW}
            <Pieces year={2026} pieces={IN_2026} />
          </>,
        )}
        {([[2025, TABLE.left, 28], [2026, TABLE.x, 6]] as const).map(([year, left, many]) => (
          <div key={year}>
            <b data-only={year} style={{ position: "absolute", left, top: TABLE.y - 50, fontSize: 21 * BIG, lineHeight: "30px", fontWeight: 600, letterSpacing: "-0.02em", color: "#1b2330" }}>
              {year}
            </b>
            <p data-only={year} data-count={many} style={{ position: "absolute", left, top: TABLE.y + TABLE_H * TABLE.k + 16, margin: 0, display: "flex", alignItems: "baseline", gap: 9 * BIG, whiteSpace: "nowrap", color: "#1b2330", fontSize: 19 * BIG, lineHeight: "50px", fontWeight: 500 }}>
              <b style={{ fontSize: 40 * BIG, fontWeight: 600, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums" }}>{many}</b>
              insertions
              <Checked size={24 * BIG} />
            </p>
          </div>
        ))}
        {/* The same pages with the token on */}
        <div data-night="" style={{ position: "absolute", left: 0, top: 0, width: 2 * PAGE_W + SPACE, height: 2 * PAGE_H + SPACE }}>
          {PAGES.map((page, i) => (
            <div key={page.name} style={{ ...sheet(i), boxShadow: "none" }}>
              <Page {...page} />
            </div>
          ))}
          {table("night", TABLE.x, FINISHED)}
        </div>
      </div>

      {/* The library: as it is now, and as it was in 2025 */}
      <div data-library="" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformOrigin: "0 0" }}>
        {BEFORE.map((block) => (
          <div key={block.name} data-old="" style={tile(block)}>
            <svg viewBox="0 0 100 72" style={SMALL}>
              {MINIS[block.kind](0)}
            </svg>
          </div>
        ))}
        {NOW.map((block, i) => (
          <div key={block.name} data-tile="" style={tile(block)}>
            <svg viewBox="0 0 100 72" style={SMALL}>
              {MINIS[block.kind](0)}
            </svg>
            <svg viewBox="0 0 100 72" style={{ display: "none" }}>
              {i ? MINIS[block.kind](1) : CHOSEN}
            </svg>
          </div>
        ))}
      </div>

      {/* The token, and the hand that switches it on */}
      {TOKEN}
      {HAND}

      {/* What it comes to */}
      <div style={{ position: "absolute", left: 44, top: 92, height: 296, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div data-stat="">
          <div style={STAT}>
            <span>79</span>
            <span data-then="">→ 47</span>
          </div>
          <div style={SAYS}>components</div>
        </div>
        <div data-stat="">
          <div style={STAT}>
            <span data-roll="31">31</span>
          </div>
          <div style={SAYS}>used by all seven teams</div>
        </div>
        <div data-stat="">
          <div style={STAT}>
            <span>
              <span data-roll="35">35</span>%
            </span>
          </div>
          <div style={SAYS}>less often detached</div>
        </div>
      </div>
    </div>
  );
}
