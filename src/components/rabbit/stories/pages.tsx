import type { CSSProperties, ReactNode } from "react";
import { Page, PAGE_H, PAGE_W, PAGES } from "../card-video/pages";
import { TABLE_H, TABLE_W } from "../card-video/table";
import { ACROSS, DOWN, TABLE, WINDOW } from "./story";

export const Table = ({ up = 0, children }: { up?: number; children: ReactNode }) => (
  <svg viewBox={`0 0 ${TABLE_W} ${TABLE_H}`} style={{ position: "absolute", left: TABLE.x, top: TABLE.y - up, width: TABLE_W * TABLE.k, height: TABLE_H * TABLE.k, overflow: "visible" }}>
    {children}
  </svg>
);

/** Where a page is, and as much of it as fits a phone. */
export const windowAt = (i: number): CSSProperties => ({ position: "absolute", left: WINDOW.x + (i % 2) * ACROSS, top: (i >> 1) * DOWN, width: WINDOW.w, height: WINDOW.h, overflow: "hidden" });

/** The pages themselves. The story shows pictures of them (scripts/render-rabbit-pages.mjs). */
export const Windows = () =>
  PAGES.map((page, i) => (
    <div key={page.name} style={windowAt(i)}>
      <div style={{ position: "absolute", left: -WINDOW.x, top: 0, width: PAGE_W, height: PAGE_H }}>
        <Page {...page} />
      </div>
    </div>
  ));
