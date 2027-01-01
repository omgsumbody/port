import type { ReactNode } from "react";
import { BLUE, box, edge, GREY, INK, lens, LINE, line, more, SOFT, tick, word } from "../minis";

// The table of the film, 400 wide and 288 high. It is the one from the page (play/Race.tsx), drawn closer: 28 small components
// in 2025, 6 big ones in 2026.

export const [TABLE_W, TABLE_H] = [400, 288];
export const PALE = "#F1F7FE"; // a chosen row
const GREEN = ["#1A5724", "#BFE8C6"] as const;
type Someone = { name: string; role: string; short: string; paper: string; ink: string; chosen?: boolean; says: string; tone: readonly [ink: string, paper: string]; wide: number };
export const PEOPLE: Someone[] = [
  { name: "Maya Rao", role: "Product design", short: "MR", paper: "#F9D9C3", ink: "#7A3E20", chosen: true, says: "Done", tone: GREEN, wide: 44 },
  { name: "Tom Berg", role: "Engineering", short: "TB", paper: "#DCE8D2", ink: "#2F5320", says: "In progress", tone: ["#7A5C00", "#FFEFD5"], wide: 76 },
  { name: "Ines Costa", role: "Marketing", short: "IC", paper: "#FBE5A8", ink: "#6B4E00", chosen: true, says: "Draft", tone: ["#333333", "#E3E8ED"], wide: 44 },
  { name: "Ravi Nair", role: "Sales", short: "RN", paper: "#D9DEE5", ink: "#2F3743", says: "Done", tone: GREEN, wide: 44 },
];

export const top = (i: number) => 72 + i * 45;
export const middle = (i: number) => top(i) + 22.5;

// The parts of a row, each of them a component of its own in 2025.
export const Box = ({ i }: { i: number }) => tick(10, middle(i) - 7, 14, !!PEOPLE[i].chosen);
export const Face = ({ i }: { i: number }) => (
  <>
    <circle cx="51" cy={middle(i)} r="13" fill={PEOPLE[i].paper} />
    {word(51, middle(i) + 3.7, PEOPLE[i].short, 10.2, PEOPLE[i].ink, 600, "middle")}
  </>
);
export const Name = ({ i }: { i: number }) => word(78, middle(i) - 2.6, PEOPLE[i].name, 12.5);
export const Role = ({ i }: { i: number }) => word(78, middle(i) + 11.2, PEOPLE[i].role, 10.6, GREY, 400);
export const Says = ({ i }: { i: number }) => {
  const { says, tone, wide } = PEOPLE[i];
  return (
    <>
      {box(206, middle(i) - 11, wide, 22, tone[1], 5.28)}
      {word(206 + wide / 2, middle(i) + 4.18, says, 12.32, tone[0], 600, "middle")}
    </>
  );
};
export const Press = ({ i }: { i: number }) => (
  <>
    {edge(290, middle(i) - 12, 66, 24, BLUE, 4)}
    {word(323, middle(i) + 4.3, "Review", 12, BLUE, 600, "middle")}
  </>
);
export const More = ({ i }: { i: number }) => <>{more(384, middle(i), 5, 1.528)}</>;
const Pale = ({ i }: { i: number }) => (PEOPLE[i].chosen ? box(0, top(i), 400, 45, PALE, 0) : null);
const Under = ({ i }: { i: number }) => line(`M0 ${top(i) + 45}H400`, LINE, 0.9);

const search = (
  <>
    {box(0, 0, 190, 30, SOFT, 5)}
    {lens(17, 14, 4.6)}
    {word(33, 19.5, "Search", 12.5, "#666666", 400)}
  </>
);
const status = (
  <>
    {edge(296, 0.5, 103.5, 29, LINE, 5)}
    {word(310, 19.5, "Status", 12.5, INK, 500)}
    {line("M380 13.5l4 4 4-4")}
  </>
);
const head = (
  <>
    {box(0, 42, 400, 28, SOFT, 4)}
    {box(10, 49, 14, 14, BLUE, 3)}
    {line("M13.6 56h6.800", "#fff", 1.9)}
    {word(78, 60.3, "Name", 12)}
    {word(206, 60.3, "Status", 12)}
  </>
);
const pages = (
  <>
    {line("M152 271l-4 4.5 4 4.5M248 271l4 4.5-4 4.5")}
    {box(166, 264.5, 22, 22, "#E6F1FD", 5)}
    {["1", "2", "3"].map((n, i) => (
      <g key={n}>{word(177 + i * 23, 279.8, n, 12, i ? GREY : BLUE, 600, "middle")}</g>
    ))}
  </>
);

export type Piece = { at: [x: number, y: number, w: number, h: number]; draw: ReactNode };
const parts = (i: number): Piece[] => {
  const y = top(i);
  return [
    { at: [5, y + 10, 24, 25], draw: <><Pale i={i} /><Box i={i} /></> },
    { at: [35, y + 6, 32, 33], draw: <Face i={i} /> },
    { at: [73, y + 5, 112, 35], draw: <><Name i={i} /><Role i={i} /><Under i={i} /></> },
    { at: [202, y + 7.5, PEOPLE[i].wide + 8, 30], draw: <Says i={i} /> },
    { at: [286, y + 6.5, 74, 32], draw: <Press i={i} /> },
    { at: [374, y + 8, 20, 29], draw: <More i={i} /> },
  ];
};
const whole = (i: number): Piece => ({ at: [0, top(i) + 1, 400, 43], draw: <><Pale i={i} /><Box i={i} /><Face i={i} /><Name i={i} /><Role i={i} /><Says i={i} /><Press i={i} /><More i={i} /><Under i={i} /></> });
const last: Piece = { at: [140, 262, 120, 26], draw: pages };

/** One piece is one insertion. Both begin with the first row, which the film has just flown into. */
export const IN_2025: Piece[] = [
  ...parts(0),
  { at: [0, 0, 190, 30], draw: search },
  { at: [296, 0, 104, 30], draw: status },
  { at: [0, 42, 400, 28], draw: head },
  ...[1, 2, 3].flatMap(parts),
  last,
];
/** Without its first row, which the film draws itself. */
export const IN_2026: Piece[] = [{ at: [0, 0, 400, 70], draw: <>{search}{status}{head}</> }, ...[1, 2, 3].map(whole), last];
/** All of it at once. */
export const FINISHED = (
  <>
    {IN_2026[0].draw}
    {whole(0).draw}
    {IN_2026.slice(1).map(({ at, draw }) => (
      <g key={at[1]}>{draw}</g>
    ))}
  </>
);
