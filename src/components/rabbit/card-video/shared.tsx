import type { CSSProperties } from "react";
import { bar, box, chip, face, INK, LINE, line, more, tick, TINT, TONES } from "../minis";
import { Box, Face, middle, More, Name, PALE, Press, Role, Says, type Piece } from "./table";

// What the film and the story for phones (../stories) are both drawn with.

export const SMALL: CSSProperties = { display: "block", width: "100%", height: "100%", padding: "7%", overflow: "visible" };
// The row the camera flies into gets its tick on the way.
export const CHOSEN = (
  <>
    {box(0, 20, 100, 32, TINT, 3)}
    {line("M0 20H100M0 52H100", LINE, 0.9)}
    {tick(4, 31, 10, true)}
    {face(27, 36, 7.5)}
    {bar(39, 30.5, 21, INK)}
    {bar(39, 38, 14)}
    {chip(65, 30, 24, 12, TONES[0])}
    {more(96, 36)}
  </>
);

const Y = middle(0);
const ROW = {
  pale: <rect x="0" y={Y - 22.5} width="400" height="45" fill={PALE} data-row="pale" />,
  above: <path d={`M0 ${Y}H400`} stroke={LINE} strokeLinecap="round" data-row="above" />,
  under: <path d={`M0 ${Y}H400`} stroke={LINE} strokeLinecap="round" data-row="under" />,
};
const FIRST = { tick: <Box i={0} />, face: face(51, Y, 13), short: <Face i={0} />, bar: box(156, Y - 22, 84, 12.8, INK, 6.4), line: box(156, Y + 8, 56, 12.8, LINE, 6.4), name: <Name i={0} />, role: <Role i={0} />, says: <Says i={0} />, press: <Press i={0} />, more: <More i={0} /> };
/** The first row, in parts that find their place one by one. */
export const FIRST_ROW = (
  <>
    {ROW.pale}
    {ROW.above}
    {ROW.under}
    {Object.entries(FIRST).map(([name, draw]) => (
      <g key={name} data-row={name}>
        {draw}
      </g>
    ))}
  </>
);

export const Pieces = ({ year, pieces }: { year: number; pieces: Piece[] }) =>
  pieces.map(({ at: [x, y, w, h], draw }, i) => (
    <g key={i} data-in={year} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
      {draw}
      <rect x={x} y={y} width={w} height={h} rx="5" fill="none" stroke="#1565BC" strokeWidth="1.6" data-frame="" />
    </g>
  ));

export const Checked = ({ size }: { size: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} style={{ alignSelf: "center" }}>
    <circle cx="12" cy="12" r="12" fill="#1F7A4D" />
    <path d="M7 12.500l3.400 3.400L17 9" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The token, and the hand that switches it on. */
export const TOKEN = (
  <div data-token="token" style={{ position: "absolute", left: 0, top: 0, width: 262, height: 46, borderRadius: 12, background: "#fff", boxShadow: "0 0 0 1px rgba(27,35,48,0.1), 0 12px 32px rgba(15,23,42,0.26), 0 2px 6px rgba(15,23,42,0.14)", color: "#1b2330" }}>
    <b style={{ position: "absolute", left: 16, top: 13, fontSize: 14.5, lineHeight: "20px", fontWeight: 600, letterSpacing: "-0.005em", whiteSpace: "nowrap" }}>theme/dark-mode-surface</b>
    <i data-token="track" style={{ position: "absolute", right: 12, top: 12, width: 40, height: 22, borderRadius: 11 }}>
      <i data-token="knob" style={{ position: "absolute", left: 2, top: 2, width: 18, height: 18, borderRadius: 9, background: "#fff", boxShadow: "0 1px 2px rgba(15,23,42,0.3)" }} />
    </i>
  </div>
);
export const HAND = (
  <>
    <i data-ripple="" style={{ position: "absolute", left: 0, top: 0, width: 40, height: 40, borderRadius: "50%", background: "#1565BC" }} />
    <div data-cursor="" style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0" }}>
      <svg width="27" height="27" viewBox="0 0 22 22" style={{ display: "block", transform: "translate(-3.600px, -2.500px)", filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.35))" }}>
        <path d="M3 2.2 18 11l-6.6 1.4L8.2 19z" fill="#121212" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  </>
);
