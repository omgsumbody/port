import type { ReactNode } from "react";
import { bar, BLUE, box, chip, dot, edge, face, FAINT, GREY, INK, LINE, line, RED, SOFT, tick, TINT, TONES, word } from "./minis";

// Where each variant is meant to go: 400 wide and 250 high. The screen around it is grey, only the variant itself has its colours.

const AROUND = "#E2E6EA";
const grey = (x: number, y: number, w: number, h = 8) => bar(x, y, w, AROUND, h);
const PALE: (typeof TONES)[number] = [SOFT, SOFT, ""];
const person = (x: number, y: number) => face(x, y, 13, SOFT, "#C3CAD2");
const rows = (many: number, from: number, high: number, inside: (y: number, i: number) => ReactNode) =>
  Array.from({ length: many }, (_, i) => (
    <g key={i}>
      {inside(from + i * high, i)}
      {line(`M28 ${from + (i + 1) * high}H372`, SOFT, 1)}
    </g>
  ));
const pencil = (x: number, y: number, ink: string) => line(`M${x - 5} ${y + 5}l1.5-5 7-7 3.5 3.5-7 7z`, ink, 1.5);
const trend = (d: string) => line(d, BLUE, 2.6);

export type Use = { name: string; use: string; draw: ReactNode };
/** In the order of VARIANTS in numbers.ts: what is used most comes first. */
export const USES: { component: string; name: string; variants: Use[] }[] = [
  {
    component: "Button",
    name: "Button",
    variants: [
      { name: "Primary, MD", use: "The one thing a page is there for", draw: <>{grey(28, 30, 130, 11)}{grey(28, 52, 210)}{edge(28, 80, 344, 34, SOFT, 5)}{edge(28, 126, 344, 34, SOFT, 5)}{box(188, 188, 84, 36, SOFT, 5)}{box(284, 188, 88, 36, BLUE, 5)}{word(328, 211, "Publish", 14, "#fff", 600, "middle")}</> },
      { name: "Secondary, MD", use: "The way out, next to a primary button", draw: <>{box(50, 34, 300, 182, FAINT, 12)}{grey(74, 62, 150, 11)}{grey(74, 88, 240)}{grey(74, 106, 190)}<rect x="154" y="158" width="82" height="36" rx="5" fill="#fff" stroke={BLUE} strokeWidth="1.5" />{word(195, 181, "Cancel", 14, BLUE, 600, "middle")}{box(248, 158, 78, 36, AROUND, 5)}</> },
      { name: "Primary, SM", use: "Adds something, at the top of a page or a table", draw: <>{grey(28, 34, 140, 12)}{box(296, 26, 76, 28, BLUE, 4)}{word(334, 44.5, "New goal", 12, "#fff", 600, "middle")}{rows(4, 72, 40, (y, i) => <>{person(44, y + 20)}{grey(70, y + 16, [90, 120, 74, 104][i])}{grey(240, y + 16, 60)}</>)}</> },
      { name: "Ghost, SM", use: "A small step inside a card", draw: <>{box(80, 26, 240, 198, FAINT, 12)}{grey(100, 48, 90, 10)}{[46, 74, 58, 92, 80].map((h, i) => <g key={h}>{box(102 + i * 40, 180 - h, 26, h, AROUND, 3)}</g>)}{word(302, 209, "See everyone", 12.5, BLUE, 600, "end")}</> },
      { name: "Icon, XS", use: "Comes back in every row, where a word is too much", draw: rows(4, 34, 45, (y, i) => <>{person(44, y + 22)}{grey(70, y + 14, [96, 74, 112, 84][i])}{grey(70, y + 27, [60, 52, 72, 48][i], 6)}{edge(338, y + 9, 27, 27, LINE, 5)}{pencil(351, y + 22.5, INK)}</>) },
      { name: "Primary, LG", use: "The first step on an empty page", draw: <>{dot(200, 70, 36, FAINT)}{box(182, 50, 36, 42, AROUND, 5)}{grey(130, 124, 140, 10)}{grey(150, 144, 100)}{box(130, 172, 140, 48, BLUE, 6)}{word(200, 202, "Set a goal", 17, "#fff", 600, "middle")}</> },
    ],
  },
  {
    component: "Text Field",
    name: "Text field",
    variants: [
      { name: "MD", use: "The usual one, in a form", draw: <>{word(50, 52, "Name of the cycle", 13, GREY, 500)}{edge(50, 62, 300, 40, "#A9B4C0", 5)}{word(64, 87, "Mid-year review", 14.5, INK, 400)}{grey(50, 128, 80)}{edge(50, 146, 142, 38, SOFT, 5)}{grey(208, 128, 64)}{edge(208, 146, 142, 38, SOFT, 5)}</> },
      { name: "SM", use: "Where there is little room, like in a table", draw: rows(4, 34, 45, (y, i) => <>{person(44, y + 22)}{grey(70, y + 18, [96, 74, 112, 84][i])}{edge(306, y + 8, 60, 29, i === 1 ? "#A9B4C0" : SOFT, 5)}{i === 1 ? word(318, y + 27.5, "4.5", 13, INK, 500) : grey(318, y + 19, 22)}</>) },
      { name: "LG", use: "When it is the only question on a page", draw: <>{grey(100, 62, 200, 13)}{edge(50, 96, 300, 56, "#A9B4C0", 6)}{word(70, 131, "What went well?", 18, "#8A8F98", 400)}{box(150, 180, 100, 36, AROUND, 5)}</> },
      { name: "MD, error", use: "Says what is wrong, right where it is", draw: <>{word(50, 66, "Last day", 13, GREY, 500)}{edge(50, 76, 300, 40, RED, 5)}{word(64, 101, "1 May 2026", 14.5, INK, 400)}{word(50, 136, "It has to be after the first day, 3 May", 13, RED, 500)}{grey(50, 168, 80)}{edge(50, 186, 300, 36, SOFT, 5)}</> },
      { name: "MD, textarea", use: "For answers longer than a line", draw: <>{word(50, 44, "What should Maya work on next?", 13, GREY, 500)}{edge(50, 54, 300, 118, "#A9B4C0", 6)}{word(64, 80, "Bringing the engineers in earlier, so that", 13.5, INK, 400)}{word(64, 100, "a handoff takes one round and not two.", 13.5, INK, 400)}{line("M342 160l-8 8M342 166l-2 2", "#A9B4C0", 1.4)}{box(262, 190, 88, 34, AROUND, 5)}</> },
    ],
  },
  {
    component: "Status Chip",
    name: "Status chip",
    variants: [
      { name: "Success, SM", use: "It is finished", draw: rows(4, 34, 45, (y, i) => <>{person(44, y + 22)}{grey(70, y + 18, [96, 74, 112, 84][i])}{i === 1 ? chip(290, y + 12, 58, 22, TONES[0]) : chip(290, y + 12, 58, 22, PALE)}</>) },
      { name: "Neutral, MD", use: "It hasn’t started, next to a title", draw: <>{word(28, 66, "Year-end review", 24)}{chip(230, 45, 68, 28, TONES[3])}{grey(28, 92, 230)}{edge(28, 122, 344, 34, SOFT, 5)}{edge(28, 168, 344, 34, SOFT, 5)}</> },
      { name: "Danger, SM", use: "It is late, and somebody has to do something", draw: rows(4, 34, 45, (y, i) => <>{person(44, y + 22)}{grey(70, y + 18, [96, 74, 112, 84][i])}{i === 2 ? chip(290, y + 12, 58, 22, TONES[2]) : chip(290, y + 12, 58, 22, PALE)}</>) },
      { name: "Warning, SM", use: "It could get late", draw: rows(4, 34, 45, (y, i) => <>{person(44, y + 22)}{grey(70, y + 18, [96, 74, 112, 84][i])}{i === 0 ? chip(290, y + 12, 58, 22, TONES[1]) : chip(290, y + 12, 58, 22, PALE)}</>) },
    ],
  },
  {
    component: "Tabs",
    name: "Tabs",
    variants: [
      { name: "Underline, MD", use: "The parts of a page", draw: <>{grey(28, 30, 150, 13)}{word(66, 82, "Manage", 15, BLUE, 600, "middle")}{word(152, 82, "Insights", 15, GREY, 600, "middle")}{line("M28 97H372", LINE, 1.2)}{box(28, 95, 76, 3, BLUE, 1)}{box(28, 120, 162, 96, FAINT, 8)}{box(210, 120, 162, 96, FAINT, 8)}</> },
      { name: "Pill, SM", use: "Two views of the same thing", draw: <>{grey(28, 38, 110, 11)}{box(248, 28, 124, 32, SOFT, 16)}{box(251, 31, 60, 26, "#fff", 13)}{word(281, 48.5, "Chart", 12.5, INK, 600, "middle")}{word(340, 48.5, "Table", 12.5, GREY, 500, "middle")}{[60, 96, 74, 122, 104, 134].map((h, i) => <g key={h}>{box(36 + i * 57, 220 - h, 40, h, AROUND, 4)}</g>)}</> },
      { name: "Vertical, MD", use: "Settings that have many parts", draw: <>{box(28, 28, 112, 34, TINT, 6)}{box(28, 28, 3, 34, BLUE, 1)}{word(44, 50, "Scoring", 13.5, BLUE)}{["Timeline", "Reviewers", "Access"].map((says, i) => <g key={says}>{word(44, 88 + i * 38, says, 13.5, GREY, 500)}</g>)}{[0, 1, 2, 3].map((i) => <g key={i}>{grey(176, 40 + i * 48, [120, 90, 136, 104][i])}{box(340, 34 + i * 48, 32, 19, SOFT, 10)}</g>)}</> },
    ],
  },
  {
    component: "List Item / Composed",
    name: "List item",
    variants: [
      { name: "Actionable", use: "Does something right away", draw: <>{grey(48, 34, 130, 11)}{[0, 1, 2].map((i) => <g key={i}>{box(48, 62 + i * 54, 304, 46, i === 0 ? "#fff" : FAINT, 8)}{i === 0 && edge(48, 62, 304, 46, LINE, 8)}{i === 0 ? face(74, 85, 13) : person(74, 85 + i * 54)}{i === 0 ? word(98, 90, "Tom hasn’t started", 14, INK, 500) : grey(98, 81 + i * 54, 110)}{i === 0 ? word(336, 90, "Remind", 13.5, BLUE, 600, "end") : grey(296, 81 + i * 54, 40)}</g>)}</> },
      { name: "Selectable", use: "Can be picked, one or several of them", draw: <>{[0, 1, 2, 3].map((i) => <g key={i}>{box(48, 24 + i * 52, 304, 46, i === 1 ? TINT : FAINT, 8)}{i === 1 ? tick(64, 91, 16, true) : <rect x="64" y={39 + i * 52} width="16" height="16" rx="3.5" fill="#fff" stroke={AROUND} strokeWidth="1.7" />}{i === 1 ? word(96, 104, "Design team", 14, INK, 500) : grey(96, 43 + i * 52, [120, 0, 96, 134][i])}</g>)}</> },
      { name: "Navigation, compact", use: "Leads to another page", draw: <>{box(28, 24, 168, 202, FAINT, 10)}{[0, 1, 2, 3, 4].map((i) => <g key={i}>{i === 2 && box(36, 106, 152, 34, TINT, 6)}{box(48, 40 + i * 37, 14, 14, i === 2 ? BLUE : AROUND, 4)}{i === 2 ? word(74, 128, "My company", 13.5, BLUE) : grey(74, 43 + i * 37, [70, 54, 0, 62, 48][i])}{i === 2 && line("M174 118.500l4.5 4.5-4.5 4.5", BLUE, 1.7)}</g>)}{grey(224, 40, 110, 12)}{box(224, 68, 148, 70, FAINT, 8)}{box(224, 152, 148, 70, FAINT, 8)}</> },
    ],
  },
  {
    component: "KPI Metric Card",
    name: "KPI card",
    variants: [
      { name: "MD, with a trend", use: "One number, and where it is going", draw: <>{edge(28, 34, 164, 108, LINE, 10)}{word(46, 62, "Reviews done", 13, GREY, 500)}{word(45, 104, "78%", 34)}{word(46, 126, "+4% this week", 12.5, "#1A5724")}{box(208, 34, 164, 108, FAINT, 10)}{box(28, 158, 344, 62, FAINT, 10)}</> },
      { name: "SM", use: "Several numbers next to each other", draw: <>{[["Published", "240"], ["In review", "36"], ["Late", "12"]].map(([says, n], i) => <g key={n}>{edge(28 + i * 118, 34, 108, 70, LINE, 8)}{word(42 + i * 118, 57, says, 12, GREY, 500)}{word(42 + i * 118, 87, n, 23)}</g>)}{box(28, 120, 226, 100, FAINT, 10)}{box(264, 120, 108, 100, FAINT, 10)}</> },
      { name: "LG, with a line", use: "The number a page is about", draw: <>{edge(28, 28, 344, 146, LINE, 12)}{word(50, 60, "Average score", 14, GREY, 500)}{word(48, 116, "4.6", 50)}{trend("M160 142l32-14 32 7 32-28 32 6 32-24 28-8")}{word(50, 148, "+0.3 since 2025", 13, "#1A5724")}{box(28, 190, 164, 34, FAINT, 8)}{box(208, 190, 164, 34, FAINT, 8)}</> },
    ],
  },
  {
    component: "Data Table / Row",
    name: "Table row",
    variants: [
      { name: "Default", use: "For reading, person by person", draw: rows(4, 28, 48, (y, i) => <>{tick(30, y + 16, 16, i === 1)}{face(70, y + 24, 14)}{word(96, y + 29, ["Maya Rao", "Tom Berg", "Ines Costa", "Ravi Nair"][i], 14)}{chip(230, y + 13, 60, 22, TONES[[0, 1, 3, 0][i]])}{word(366, y + 29, ["4.6", "3.9", "–", "4.2"][i], 14, INK, 500, "end")}</>) },
      { name: "Compact", use: "For comparing many people at once", draw: rows(7, 22, 29, (y, i) => <>{tick(31, y + 8, 13, i === 1 || i === 4)}{face(68, y + 14.5, 9.5)}{word(88, y + 19, ["Maya Rao", "Tom Berg", "Ines Costa", "Ravi Nair", "Lena Fox", "Sam Ito", "Ana Silva"][i], 12.5, INK, 500)}{chip(236, y + 5.5, 48, 18, TONES[[0, 1, 3, 0, 0, 2, 0][i]])}{word(366, y + 19, ["4.6", "3.9", "–", "4.2", "4.8", "3.1", "4.4"][i], 12.5, INK, 500, "end")}</>) },
    ],
  },
];
