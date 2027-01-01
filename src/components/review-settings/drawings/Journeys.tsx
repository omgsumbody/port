import type { CSSProperties } from "react";
import { q } from "@/components/case-study/pieces";
import d from "./drawings.module.css";

/*
 * The steps of the setup in five different orders. It is one set of boxes: a step that is in two of the flows moves from its
 * place in the one to its place in the other, and the lines are drawn once everything has arrived.
 */

type Box = [name: string, x: number, y: number];
type Flow = { boxes: Record<string, Box>; lines: string[]; /** Calibration, outside of the flow. */ outside?: string; /** The way past it. */ quick?: boolean };

const FLOWS: Flow[] = [
  {
    boxes: {
      a: ["Cycle Type", 60, 34],
      b: ["Reviewees and Reviewers", 120, 86],
      g: ["Rating and Review Settings", 262, 139],
      i: ["Deliverables", 430, 192],
      j: ["Timelines and Reminders", 506, 244],
      k: ["Validation", 660, 297],
      l: ["Summary", 752, 349],
      h: ["Calibration Settings applied externally to all concurrent review cycles", 684, 34],
    },
    lines: ["abgijkl"],
    outside: "h",
  },
  {
    boxes: {
      a: ["Cycle Type", 60, 34],
      b: ["Participants", 120, 84],
      c: ["Self", 214, 135],
      d: ["Manager", 285, 135],
      e: ["Peer", 376, 135],
      f: ["Upward", 447, 135],
      g: ["Rating Settings", 500, 186],
      h: ["Calibration Settings", 588, 237],
      k: ["Validation", 672, 287],
      l: ["Summary", 752, 338],
    },
    lines: ["abcdefghkl"],
  },
  {
    boxes: {
      a: ["Cycle Type", 130, 56],
      b: ["Participants", 241, 56],
      c: ["Reviewers", 366, 56],
      g: ["Rating Settings", 366, 103],
      h: ["Calibration Settings", 366, 150],
      f: ["Reminders", 545, 150],
      k: ["Validation", 650, 150],
      l: ["Summary", 762, 150],
      m: ["Cycle Type", 130, 255],
      n: ["Participants", 241, 255],
      o: ["Reviewers", 366, 255],
      p: ["Rating Settings", 366, 310],
      q: ["Calibration Settings", 511, 310],
      r: ["Validation", 690, 310],
      s: ["Summary", 802, 310],
    },
    lines: ["abcghfkl", "mnopqrs"],
  },
  {
    boxes: {
      a: ["Review Scope", 60, 30],
      b: ["Review Cycle Configuration", 118, 81],
      c: ["Form Assignment", 260, 131],
      d: ["Peer Nomination", 330, 182],
      e: ["Form Filling", 475, 182],
      h: ["Calibration Settings", 500, 233],
      f: ["Publish", 679, 233],
      g: ["Acknowledgement", 770, 233],
      k: ["Validation", 786, 295],
      l: ["Summary", 797, 355],
    },
    lines: ["abcdehfgkl"],
  },
  {
    boxes: {
      a: ["Quick Wizard / Review Design", 60, 24],
      b: ["Review Type & Details", 96, 69],
      c: ["Reviewees", 176, 113],
      d: ["Reviewers", 236, 156],
      e: ["Elements", 300, 199],
      f: ["Form Filling Experience", 356, 242],
      h: ["Calibration", 484, 286],
      g: ["Share Results", 560, 329],
      j: ["Timelines", 788, 24],
      k: ["Validation", 784, 86],
      l: ["Summary", 795, 148],
    },
    lines: ["abcdefhg", "jkl"],
    quick: true,
  },
];

const HIGH = 32;
const OUTSIDE = { wide: 210, high: 70 };
const SLOTS = [..."abcdefghijklmnopqrs"];
const TWIN: Record<string, string> = { m: "a", n: "b", o: "c", p: "g", q: "h", r: "k", s: "l" }; // in the other row
const wide = (name: string) => Math.round(name.length * 6.75 + 28);

/** Where a box waits, unseen, in a flow it isn't in: behind its twin, or else behind the one before it. */
const behind = ({ boxes }: Flow, slot: string) => boxes[TWIN[slot]] ?? boxes[SLOTS.slice(0, SLOTS.indexOf(slot)).findLast((one) => boxes[one])!];
/** What is written in it: while it goes away that is still the old name. */
const nameIn = (at: number, slot: string) => (FLOWS.slice(0, at + 1).findLast(({ boxes }) => boxes[slot]) ?? FLOWS.find(({ boxes }) => boxes[slot])!).boxes[slot][0];

/** From one box to the next: across, straight down, or down and round a corner. */
const link = ([name, x, y]: Box, [, x2, y2]: Box) => {
  if (y === y2) return `M${x + wide(name) + 4} ${y + HIGH / 2}H${x2 - 4}`;
  if (x2 < x + 28) return `M${x + wide(name) / 2} ${y + HIGH + 4}V${y2 - 4}`;
  return `M${x + 20} ${y + HIGH + 4}V${y2 + HIGH / 2 - 8}q0 8 8 8H${x2 - 4}`;
};

function Lines({ flow: { boxes, lines, outside, quick } }: { flow: Flow }) {
  const solid = lines.flatMap((line) => [...line].slice(1).map((slot, i) => link(boxes[line[i]], boxes[slot])));
  const { a, g, j, l } = boxes;
  return (
    <>
      {solid.map((way) => (
        <path key={way} d={way} />
      ))}
      {outside && <path strokeDasharray="3 5" d={`M${boxes[outside][1] + OUTSIDE.wide / 2} ${boxes[outside][2] + OUTSIDE.high + 4}V${l[2] - 5}`} />}
      {quick && (
        <>
          <path d={`M${g[1] + wide(g[0]) + 4} ${g[2] + 16}H736q8 0 8-8V${j[2] + 24}q0-8 8-8H${j[1] - 4}`} />
          <path strokeDasharray="3 5" d={`M${a[1] + wide(a[0]) + 4} ${a[2] + 16}H736`} />
        </>
      )}
    </>
  );
}

export default function Journeys({ at }: { at: number }) {
  const flow = FLOWS[at];
  return (
    <div className={`${d.journeys} ${d.board}`}>
      {FLOWS.map((one, i) => (
        <svg key={i} viewBox="0 0 940 424" className={d.with} data-on={i === at || undefined} fill="none" stroke="rgb(0 0 0 / .3)" strokeWidth={1.5} strokeLinecap="round">
          <Lines flow={one} />
        </svg>
      ))}
      {SLOTS.map((slot, i) => {
        const [name, x, y] = flow.boxes[slot] ?? behind(flow, slot);
        const outside = slot === flow.outside;
        const style: CSSProperties = {
          width: q(outside ? OUTSIDE.wide : wide(name)),
          height: q(outside ? OUTSIDE.high : HIGH),
          transform: `translate(${q(x)}, ${q(y)})`,
          opacity: flow.boxes[slot] ? 1 : 0,
          transitionDelay: `${i * 12}ms`,
        };
        return (
          <p key={slot} className={d.step} data-outside={outside || undefined} style={style}>
            {nameIn(at, slot)}
          </p>
        );
      })}
    </div>
  );
}
