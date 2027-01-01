import type { ReactNode } from "react";
import { BLUE, box, dot, edge, GREY, INK, LINE, line, SOFT, TINT, word } from "../minis";
import { DEFS, HEADER, NAV, RECOMMEND, SIDE, TIMELINE } from "./shell";

// Four pages of the product, 1280 wide and 640 high. Navigation, menu, header and two cards of the first one are the real ones
// (shell.ts). The other three stand in the same shell, and what is on them is drawn from Rabbit's components.

export const [PAGE_W, PAGE_H] = [1280, 640];
const LIGHT = "#A9C7EA";

const raw = (inside: string) => <g dangerouslySetInnerHTML={{ __html: inside }} />;
// The export has some grey words that are too pale to read in a film.
const real = (inside: string, words: [string, string][] = []) => words.reduce((all, [from, to]) => all.replaceAll(`>${from}<`, `>${to}<`), inside.replaceAll('<text fill="#999999"', '<text fill="#666666"').replace(/letter-spacing="[^"]*"/g, 'letter-spacing="-0.005em"'));
const card = (x: number, y: number, w: number, h: number) => <rect x={x} y={y} width={w} height={h} rx="8" fill="#fff" filter="url(#rb-card)" />;
const title = (x: number, y: number, says: string) => word(x, y, says, 16, INK, 600);
const press = (x: number, y: number, w: number, says: string, h = 34) => (
  <>
    {box(x, y, w, h, BLUE, 4)}
    {word(x + w / 2, y + h / 2 + 5, says, 14, "#fff", 600, "middle")}
  </>
);
const check = (x: number, y: number, s: number) => line(`M${x - s} ${y}l${s * 0.7} ${s * 0.7} ${s * 1.3} ${-s * 1.4}`, "#fff", s * 0.42);
const share = (x: number, y: number, w: number, part: number, h = 7) => (
  <>
    {box(x, y, w, h, SOFT, h / 2)}
    {box(x, y, w * part, h, BLUE, h / 2)}
  </>
);
const someone = (x: number, y: number, r: number, short: string, paper: string, ink: string) => (
  <>
    <circle cx={x} cy={y} r={r} fill={paper} />
    {word(x, y + r * 0.3, short, r * 0.8, ink, 600, "middle")}
  </>
);
const chip = (x: number, y: number, w: number, says: string, ink: string, paper: string) => (
  <>
    {box(x, y, w, 26, paper, 6)}
    {word(x + w / 2, y + 17.6, says, 13, ink, 600, "middle")}
  </>
);

const Goals = () => (
  <>
    {card(256, 162, 640, 462)}
    {title(280, 200, "Company goals")}
    {press(768, 178, 104, "Add goal")}
    {(
      [
        ["Launch self-serve onboarding", "Maya Rao, due 30 September", 0.84],
        ["Halve the time a review takes", "Tom Berg, due 31 October", 0.62],
        ["Raise customer satisfaction to 60", "Ines Costa, due 30 November", 0.38],
        ["Hire four engineers", "Ravi Nair, due 31 December", 0.75],
        ["Open the second office", "Maya Rao, due 31 December", 0.25],
      ] as const
    ).map(([name, by, part], i) => {
      const y = 226 + i * 80;
      return (
        <g key={name}>
          {line(`M280 ${y}H872`, LINE, 1)}
          {box(280, y + 20, 40, 40, TINT, 8)}
          <circle cx="300" cy={y + 40} r="10" fill="none" stroke={BLUE} strokeWidth="2.2" />
          {dot(300, y + 40, 4, BLUE)}
          {word(336, y + 37, name, 14, INK, 600)}
          {word(336, y + 57, by, 12.5, GREY, 400)}
          {share(592, y + 37, 132, part)}
          {word(738, y + 45, `${Math.round(part * 100)}%`, 14, INK, 600)}
          {i === 2 || i === 4 ? chip(796, y + 27, 76, "At risk", "#7A5C00", "#FFEFD5") : chip(796, y + 27, 76, "On track", "#1A5724", "#BFE8C6")}
        </g>
      );
    })}
    {card(912, 162, 352, 223)}
    {title(936, 200, "Where they stand")}
    <circle cx="1010" cy="298" r="50" fill="none" stroke={SOFT} strokeWidth="22" />
    <circle cx="1010" cy="298" r="50" fill="none" stroke={BLUE} strokeWidth="22" pathLength="100" strokeDasharray="72 28" transform="rotate(-90 1010 298)" />
    {word(1010, 306, "72%", 20, INK, 600, "middle")}
    {(
      [
        ["On track", BLUE],
        ["At risk", "#FFC200"],
        ["Not started", "#C9D1D9"],
      ] as const
    ).map(([says, fill], i) => (
      <g key={says}>
        {box(1110, 256 + i * 34, 12, 12, fill, 3)}
        {word(1132, 267 + i * 34, says, 14, INK, 400)}
      </g>
    ))}
    {card(912, 401, 352, 223)}
    {title(936, 439, "Check-ins this month")}
    {[62, 88, 74, 110, 96, 128, 118].map((h, i) => (
      <g key={i}>{box(938 + i * 45, 604 - h, 30, h, i === 5 ? BLUE : LIGHT, 4)}</g>
    ))}
  </>
);

const at = (r: number, i: number, x = 404, y = 500) => `${x + r * Math.sin((i * Math.PI) / 3)} ${y - r * Math.cos((i * Math.PI) / 3)}`;
const web = (r: number[]) => `M${r.map((one, i) => at(one, i)).join("L")}Z`;
const Develop = () => (
  <>
    {card(256, 162, 1008, 176)}
    {title(280, 200, "Career path")}
    {press(1108, 178, 132, "Plan next step")}
    {box(346, 256, 822, 6, SOFT, 3)}
    {box(346, 256, 548, 6, BLUE, 3)}
    {["Designer", "Senior designer", "Lead designer", "Design manager"].map((name, i) => {
      const x = 346 + i * 274;
      return (
        <g key={name}>
          {i < 2 ? dot(x, 259, 15, BLUE) : <circle cx={x} cy="259" r="13" fill="#fff" stroke={i === 2 ? BLUE : "#8A949F"} strokeWidth="4" />}
          {i < 2 ? check(x, 260, 6) : i === 2 && dot(x, 259, 5.5, BLUE)}
          {word(x, 300, name, 14, INK, 600, "middle")}
          {word(x, 319, ["Done", "Done", "You are here", "Next"][i], 12.5, GREY, 400, "middle")}
        </g>
      );
    })}
    {card(256, 354, 496, 270)}
    {title(280, 392, "Skills")}
    {[96, 64, 32].map((r) => (
      <path key={r} d={web(Array(6).fill(r))} fill="none" stroke={LINE} strokeWidth="1.2" />
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${at(96, i)}L${at(96, i + 3)}`} stroke={LINE} strokeWidth="1.2" />
    ))}
    <path d={web([88, 62, 84, 56, 70, 90])} fill={BLUE} fillOpacity="0.2" />
    <path d={web([88, 62, 84, 56, 70, 90])} fill="none" stroke={BLUE} strokeWidth="3" strokeLinejoin="round" />
    {["Craft", "Research", "Systems", "Writing", "Mentoring"].map((name, i) => (
      <g key={name}>
        {word(540, 430 + i * 40, name, 14, INK, 500)}
        {[0, 1, 2, 3, 4].map((n) => (
          <g key={n}>{dot(646 + n * 19, 425 + i * 40, 6, n < [5, 3, 4, 3, 4][i] ? BLUE : "#C9D1D9")}</g>
        ))}
      </g>
    ))}
    {card(768, 354, 496, 270)}
    {title(792, 392, "Learning")}
    {(
      [
        ["Giving feedback that helps", 0.8],
        ["Design tokens in practice", 0.55],
        ["Leading a small team", 0.3],
      ] as const
    ).map(([name, part], i) => {
      const y = 414 + i * 68;
      return (
        <g key={name}>
          {box(792, y, 76, 50, TINT, 6)}
          <path d={`M824 ${y + 16}l15 9-15 9z`} fill={BLUE} stroke={BLUE} strokeWidth="2" strokeLinejoin="round" />
          {word(886, y + 20, name, 14, INK, 600)}
          {share(886, y + 34, 296, part)}
          {word(1240, y + 41, `${Math.round(part * 100)}%`, 14, INK, 600, "end")}
        </g>
      );
    })}
  </>
);

const NOTES = [
  ["Maya Rao", "Product design", "MR", "#F9D9C3", "#7A3E20", "Ownership", 92, "Took the launch from a rough idea", "to a plan everyone could follow."],
  ["Tom Berg", "Engineering", "TB", "#DCE8D2", "#2F5320", "Teamwork", 88, "Stayed late to unblock support and", "wrote down how to fix it next time."],
  ["Ines Costa", "Marketing", "IC", "#FBE5A8", "#6B4E00", "Clarity", 70, "Her brief was one page long and", "answered every question we had."],
  ["Ravi Nair", "Sales", "RN", "#D9DEE5", "#2F3743", "Customer first", 122, "Brought three customers into the", "review, and we changed the plan."],
  ["Lena Vogt", "People", "LV", "#F9D9C3", "#7A3E20", "Coaching", 86, "Makes time for new colleagues,", "even in the busiest weeks."],
  ["Omar Diaz", "Engineering", "OD", "#DCE8D2", "#2F5320", "Craft", 60, "Found the slow query nobody else", "had seen, and fixed it for good."],
] as const;
const Feedback = () => (
  <>
    {card(256, 162, 1008, 112)}
    {someone(302, 218, 22, "MR", "#F9D9C3", "#7A3E20")}
    {edge(340, 194, 712, 48, LINE, 6)}
    {word(360, 223, "Tell a colleague what they did well", 14, GREY, 400)}
    {press(1068, 194, 172, "Give feedback", 48)}
    {NOTES.map(([name, role, short, paper, ink, tag, wide, one, two], i) => {
      const [x, y] = [256 + (i % 3) * 341.4, 290 + (i > 2 ? 190 : 0)];
      return (
        <g key={name}>
          {card(x, y, 325.2, 174)}
          {someone(x + 40, y + 40, 18, short, paper, ink)}
          {word(x + 70, y + 37, name, 14, INK, 600)}
          {word(x + 70, y + 54, role, 12.5, GREY, 400)}
          {word(x + 22, y + 88, one, 14, "#333", 400)}
          {word(x + 22, y + 108, two, 14, "#333", 400)}
          {chip(x + 22, y + 128, wide, tag, BLUE, TINT)}
          <path d={`M${x + 294} ${y + 48}l-8.600-8.300a5.400 5.400 0 0 1 8.600-6.300 5.400 5.400 0 0 1 8.600 6.300z`} fill={i % 3 === 2 ? "none" : BLUE} stroke={BLUE} strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    })}
  </>
);

const ABOUT = (what: string, short: string, cycle: string): [string, string][] => [
  ["REVIEWS", what.toUpperCase()],
  ["My Reviews", `My ${what}`],
  ["My Company Reviews", `My Company ${what}`],
  ["Review cycle", short],
  ["Annual Review Cycle 2021", cycle],
];
export const PAGES: { name: string; words: [string, string][]; draw: ReactNode }[] = [
  { name: "Reviews", words: [], draw: <>{raw(real(RECOMMEND).replaceAll('x="947.483"', 'x="941"'))}{raw(real(TIMELINE))}{card(256, 162, 498, 362)}</> },
  { name: "Goals", words: ABOUT("Goals", "Goal cycle", "Annual Goal Cycle 2021"), draw: <Goals /> },
  { name: "Develop", words: ABOUT("Development", "Growth cycle", "Annual Growth Cycle 2021"), draw: <Develop /> },
  { name: "Feedback", words: ABOUT("Feedback", "Review cycle", "Annual Review Cycle 2021"), draw: <Feedback /> },
];

/** What all pages need once: the shadows and the picture of the person who is signed in. */
export const Shared = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      <filter id="rb-card" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
        <feDropShadow dx="0" dy="0" stdDeviation="1" floodOpacity="0.25" />
      </filter>
    </defs>
    <defs dangerouslySetInnerHTML={{ __html: DEFS }} />
  </svg>
);

export const Page = ({ words, draw }: (typeof PAGES)[number]) => (
  <svg viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} width={PAGE_W} height={PAGE_H} style={{ display: "block" }}>
    <rect width={PAGE_W} height={PAGE_H} fill="#EBEFF3" data-ground="" />
    {draw}
    {raw(real(HEADER, words))}
    {raw(real(SIDE, words))}
    {raw(real(NAV))}
  </svg>
);
