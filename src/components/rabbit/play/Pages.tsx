"use client";

import { useCallback, useRef, useState, type CSSProperties } from "react";
import { Box } from "@/components/case-study/pieces";
import r from "../rabbit.module.css";
import { useOnce } from "./once";

// The six templates of version 2 and their versions, sketched from what they are called. A block is "x y wide high tone" on a page
// of 100 by 72, and in every version of a page the same blocks come back somewhere else.
const PAGES: { name: string; versions: [name: string, blocks: string][] }[] = [
  {
    name: "Page Shell",
    versions: [
      ["standard", "0 0 100 9 b|0 13 20 59 a|24 13 76 59 a|100 13 0 59 a|24 13 76 0 a"],
      ["split in two", "0 0 100 9 b|0 13 20 59 a|24 13 36 59 a|64 13 36 59 a|24 13 76 0 a"],
      ["for analytics", "0 0 100 9 b|0 13 20 59 a|24 33 36 39 a|64 33 36 39 a|24 13 76 16 a"],
    ],
  },
  {
    name: "Review Cycle Setup",
    versions: [
      ["configuration", "0 0 30 6 c|34 0 30 6 b|0 14 26 4 b|0 21 62 9 a|0 36 34 4 b|0 43 62 9 a|0 58 22 4 b|0 65 62 7 a|100 14 0 58 a"],
      ["validation and preview", "0 0 30 6 b|34 0 30 6 c|10 17 32 4 b|0 15 6 8 g|10 32 38 4 b|0 30 6 8 g|10 47 26 4 b|0 45 6 8 g|56 14 44 58 a"],
    ],
  },
  {
    name: "Settings Form Page",
    versions: [
      ["with a side menu", "0 0 22 6 c|0 11 22 6 b|0 22 22 6 b|0 33 22 6 b|32 1 40 5 b|90 0 10 7 c|32 19 34 5 b|90 18 10 7 b|32 37 44 5 b|90 36 10 7 c|32 55 30 5 b|90 54 10 7 b"],
      ["with tabs", "0 0 22 6 c|26 0 22 6 b|52 0 22 6 b|78 0 22 6 b|0 17 48 5 b|90 16 10 7 c|0 32 40 5 b|90 31 10 7 b|0 47 54 5 b|90 46 10 7 c|0 62 36 5 b|90 61 10 7 b"],
    ],
  },
  {
    name: "People Analytics",
    versions: [
      ["a summary", "0 0 100 38 a|100 0 0 38 a|0 46 84 5 b|0 55 96 5 b|0 64 58 5 b|58 64 0 5 b|10 22 12 12 d|32 14 12 20 d|54 18 12 16 d|76 8 12 26 d"],
      ["four numbers and two charts", "0 24 48 48 a|52 24 48 48 a|0 0 22 18 b|26 0 22 18 b|52 0 22 18 b|78 0 22 18 b|6 54 7 12 d|16 46 7 20 d|26 50 7 16 d|36 40 7 26 d"],
    ],
  },
  {
    name: "Filterable Data View",
    versions: [
      ["normal", "0 0 22 7 b|26 0 22 7 b|84 0 16 7 c|0 13 100 9 a|0 25.500 100 9 a|0 38 100 9 a|0 50.500 100 9 a|0 63 100 9 a|0 72 100 0 a|0 72 100 0 a|0 72 100 0 a"],
      ["compact", "0 0 22 7 b|26 0 22 7 b|84 0 16 7 c|0 13 100 5.500 a|0 20.600 100 5.500 a|0 28.200 100 5.500 a|0 35.800 100 5.500 a|0 43.400 100 5.500 a|0 51 100 5.500 a|0 58.600 100 5.500 a|0 66.200 100 5.500 a"],
    ],
  },
  {
    name: "360 Feedback Drawer",
    versions: [
      ["medium, with AI help", "0 0 100 72 a|50 0 50 72 w|56 8 24 5 b|56 19 38 4 b|56 27 32 4 b|56 35 36 4 b|56 48 38 17 t"],
      ["large, without AI help", "0 0 100 72 a|26 0 74 72 w|33 8 30 5 b|33 19 58 4 b|33 27 50 4 b|33 35 56 4 b|33 65 58 0 t"],
    ],
  },
];

/** Six templates. Press one, and its blocks move into its next variant. */
export default function Pages() {
  const [{ at, last }, setAt] = useState({ at: PAGES.map(() => 0), last: -1 });
  const box = useRef<HTMLDivElement>(null);
  const turn = useCallback((i: number) => setAt((was) => ({ at: was.at.map((one, j) => (i === j ? (one + 1) % PAGES[i].versions.length : one)), last: i })), []);
  const press = useOnce(box, turn, 2);
  return (
    <Box
      height={344}
      say={last < 0 ? "Six templates. Press one for its next variant" : `${PAGES[last].name}, ${PAGES[last].versions[at[last]][0]}`}
      right={<span>Only sketched</span>}
    >
      <div ref={box} className={r.pages} data-own="">
        {PAGES.map(({ name, versions }, i) => (
          <button key={name} type="button" aria-label={`${name}, ${versions[at[i]][0]}. Show the next variant`} onClick={() => press(i)}>
            <span>
              {versions[at[i]][1].split("|").map((block, b) => {
                const [x, y, w, h, tone] = block.split(" ");
                return <i key={b} data-tone={tone} style={{ "--x": x, "--y": y, "--w": w, "--h": h } as CSSProperties} />;
              })}
            </span>
            {name}
          </button>
        ))}
      </div>
    </Box>
  );
}
