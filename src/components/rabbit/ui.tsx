import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import r from "./rabbit.module.css";

// What several pieces of this page need. Lengths are in --k, see rabbit.module.css.

export const k = (n: number) => `calc(var(--k) * ${n})`;
export const count = (n: number) => n.toLocaleString("en-US");
export const rate = (detachments: number, insertions: number, digits = 1) => `${((detachments / insertions) * 100).toFixed(digits)}%`;

/** For a chart that is read by pointing at it: the arrow keys go through it as well. */
export const read = (label: string, many: number, at: number, says: string, go: (to: number) => void) =>
  ({
    tabIndex: 0,
    role: "slider",
    "aria-label": label,
    "aria-valuemin": 1,
    "aria-valuemax": many,
    "aria-valuenow": at + 1,
    "aria-valuetext": says,
    onKeyDown: (e: KeyboardEvent) => {
      const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!by) return;
      e.preventDefault();
      go((at + by + many) % many);
    },
  }) as const;

const PATHS = {
  send: "M4 12h15M13 6l6 6-6 6",
  close: "M6 6l12 12M18 6 6 18",
};
export function Icon({ is, size = 20 }: { is: keyof typeof PATHS; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: k(size), height: k(size), flex: "none" }}>
      <path d={PATHS[is]} />
    </svg>
  );
}
export function Person({ size = 24, paper = "#CFD7DF", ink = "#595E6A" }: { size?: number; paper?: string; ink?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: k(size), height: k(size), flex: "none", borderRadius: "50%" }}>
      <path d="M0 0h24v24H0Z" fill={paper} />
      <circle cx="12" cy="9.4" r="4.2" fill={ink} />
      <ellipse cx="12" cy="22.6" rx="7.8" ry="7" fill={ink} />
    </svg>
  );
}
export function Tag({ ink, paper, style, children, ...more }: { ink: string; paper: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <span className={r.tag} style={{ color: ink, backgroundColor: paper, ...style }} {...more}>
      {children}
    </span>
  );
}
