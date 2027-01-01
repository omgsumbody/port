import type { CSSProperties, ReactNode } from "react";

// Every component of the library, drawn small: 100 wide and 72 high. n is how often it was pressed, and a press does the one
// thing this component is there for.

export const BLUE = "#1565BC";
export const INK = "#323846";
export const GREY = "#666666";
export const LINE = "#CFD7DF";
export const SOFT = "#EBEFF3";
export const FAINT = "#F5F7F9";
export const TINT = "#E6F1FD";
export const RED = "#C62C02";
type Tone = [ink: string, paper: string, says: string];
export const TONES: Tone[] = [
  ["#1A5724", "#BFE8C6", "Done"],
  ["#8C6A00", "#FFEFD5", "At risk"],
  [RED, "#FFE1D9", "Late"],
  ["#333333", SOFT, "Draft"],
];

export const to = (x: number, y = 0): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` });
export const shown = (on: boolean): CSSProperties => ({ opacity: on ? 1 : 0 });
const grown = (x: number, y: number, from: string): CSSProperties => ({ transform: `scale(${x}, ${y})`, transformBox: "fill-box", transformOrigin: from });

export const box = (x: number, y: number, w: number, h: number, fill = SOFT, r = 2.5, style?: CSSProperties) => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} style={style} />;
export const edge = (x: number, y: number, w: number, h: number, stroke = LINE, r = 3, fill = "#fff") => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth="1.1" />;
export const bar = (x: number, y: number, w: number, fill = LINE, h = 3.2) => box(x, y, w, h, fill, h / 2);
export const dot = (x: number, y: number, r: number, fill = LINE, style?: CSSProperties) => <circle cx={x} cy={y} r={r} fill={fill} style={style} />;
export const line = (d: string, stroke = GREY, w = 1.5, style?: CSSProperties) => <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={style} />;
export const word = (x: number, y: number, says: string, size = 8, fill = INK, weight = 600, anchor: "start" | "middle" | "end" = "start", style?: CSSProperties) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} style={style}>
    {says}
  </text>
);
export const face = (x: number, y: number, r: number, paper = LINE, ink = "#595E6A") => (
  <>
    {dot(x, y, r, paper)}
    {dot(x, y - r * 0.2, r * 0.36, ink)}
    <path d={`M${x - r * 0.62} ${y + r * 0.78}A${r * 0.62} ${r * 0.56} 0 0 1 ${x + r * 0.62} ${y + r * 0.78}A${r} ${r} 0 0 1 ${x - r * 0.62} ${y + r * 0.78}Z`} fill={ink} />
  </>
);
export const chip = (x: number, y: number, w: number, h: number, [ink, paper, says]: Tone) => (
  <>
    {box(x, y, w, h, paper, h * 0.24)}
    {word(x + w / 2, y + h * 0.69, says, h * 0.56, ink, 600, "middle")}
  </>
);
export const tick = (x: number, y: number, side: number, on: boolean) => (
  <>
    <rect x={x} y={y} width={side} height={side} rx={side * 0.22} fill={on ? BLUE : "#fff"} stroke={on ? BLUE : "#999999"} strokeWidth={side * 0.11} />
    {line(`M${x + side * 0.26} ${y + side * 0.52}l${side * 0.17} ${side * 0.17} ${side * 0.32} ${-side * 0.36}`, "#fff", side * 0.13, shown(on))}
  </>
);
const ring = (x: number, y: number, r: number, on: boolean) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#fff" stroke={on ? BLUE : "#333333"} strokeWidth={r * 0.24} />
    {dot(x, y, r * 0.48, BLUE, shown(on))}
  </>
);
export const more = (x: number, y: number, gap = 3.6, r = 1.1, fill = GREY) => [-gap, 0, gap].map((by) => <circle key={by} cx={x} cy={y + by} r={r} fill={fill} />);
export const lens = (x: number, y: number, r: number, stroke = GREY) => line(`M${x + r} ${y}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0M${x + r * 0.72} ${y + r * 0.72}l${r * 0.85} ${r * 0.85}`, stroke, r * 0.42);
const down = (x: number, y: number, s = 3, stroke = GREY) => line(`M${x - s} ${y - s / 2}l${s} ${s} ${s} ${-s}`, stroke);
const cross = (x: number, y: number, s = 2.2, stroke = GREY) => line(`M${x - s} ${y - s}l${2 * s} ${2 * s}M${x + s} ${y - s}l${-2 * s} ${2 * s}`, stroke, 1.3);
const spark = (x: number, y: number, s: number, fill = BLUE) => <path d={`M${x} ${y - s}Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y}Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s}Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y}Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z`} fill={fill} />;
const rise = (x: number, base: number, w: number, full: number, share: number, fill: string) => box(x, base - full, w, full, fill, 1.5, grown(1, share, "bottom"));
const fills = (x: number, y: number, w: number, h: number, share: number, fill = BLUE) => (
  <>
    {box(x, y, w, h, SOFT, h / 2)}
    {box(x, y, w, h, fill, h / 2, grown(share, 1, "left"))}
  </>
);
const page = (inside: ReactNode) => (
  <>
    {edge(6, 4, 88, 64, LINE, 4)}
    {inside}
  </>
);

const BARS = [[0.45, 0.7, 0.55, 1, 0.8], [0.9, 0.5, 0.75, 0.4, 0.6], [0.3, 0.5, 0.65, 0.8, 1]];

export const MINIS: Record<string, (n: number) => ReactNode> = {
  row: (n) => (
    <>
      {box(0, 20, 100, 32, n % 2 ? TINT : "#fff", 3)}
      {line("M0 20H100M0 52H100", LINE, 0.9)}
      {tick(4, 31, 10, n % 2 === 1)}
      {face(27, 36, 7.5)}
      {bar(39, 30.5, 21, INK)}
      {bar(39, 38, 14)}
      {chip(65, 30, 24, 12, TONES[n % 2 ? 1 : 0])}
      {more(96, 36)}
    </>
  ),
  button: (n) => (
    <>
      <rect x="17" y="23" width="66" height="26" rx="3.5" fill={n % 3 ? "#fff" : BLUE} stroke={n % 3 === 2 ? "#fff" : BLUE} strokeWidth="1.4" />
      {word(50, 39.8, "Publish", 11, n % 3 ? BLUE : "#fff", 600, "middle")}
    </>
  ),
  more: (n) => (
    <>
      {edge(36, 22, 28, 28, LINE, 4, n % 2 ? TINT : "#fff")}
      {more(50, 36, 6, 1.9, n % 2 ? BLUE : GREY)}
    </>
  ),
  collapse: (n) => (
    <>
      {edge(36, 22, 28, 28, LINE, 4)}
      <g style={{ transform: `rotate(${n * 180}deg)`, transformOrigin: "50px 36px" }}>{line("M53 29.500l-6.5 6.5 6.5 6.5", GREY, 2.2)}</g>
    </>
  ),
  field: (n) => (
    <>
      {bar(8, 15, 24, GREY)}
      {edge(8, 23, 84, 25, [LINE, BLUE, RED][n % 3], 3.5)}
      {word(15, 39, "Q3 goals", 9.5, INK, 400)}
      {line("M54.5 30v11", BLUE, 1.3, shown(n % 3 === 1))}
      {box(8, 53, 36, 3.2, RED, 1.6, shown(n % 3 === 2))}
    </>
  ),
  textarea: (n) => (
    <>
      {bar(8, 7, 24, GREY)}
      {edge(8, 15, 84, 50, n % 2 ? BLUE : LINE, 3.5)}
      {bar(15, 24, 66)}
      {bar(15, 32, 58)}
      {box(15, 40, 40, 3.2, LINE, 1.6, shown(n % 2 === 1))}
      {line("M87 57l-5 5M87 61l-1 1", LINE, 1.2)}
    </>
  ),
  select: (n) => (
    <>
      <g style={to(0, n % 2 ? -18 : 0)}>
        {edge(10, 24, 80, 24, n % 2 ? BLUE : LINE, 3.5)}
        {word(17, 39.5, "This year", 9.5, INK, 400)}
        {down(81, 36.5)}
      </g>
      <g style={shown(n % 2 === 1)}>
        {edge(10, 33, 80, 35, LINE, 3.5)}
        {box(13, 36, 74, 14, TINT)}
        {bar(18, 41.5, 34, BLUE)}
        {bar(18, 57, 42)}
      </g>
    </>
  ),
  filters: (n) => (
    <>
      {["Team", "Status"].map((says, i) => (
        <g key={says}>
          {edge(2 + i * 38, 25, 35, 22, n % 3 === i ? BLUE : LINE, 11, n % 3 === i ? TINT : "#fff")}
          {word(8.5 + i * 38, 39, says, 8, n % 3 === i ? BLUE : INK, 600)}
        </g>
      ))}
      {edge(78, 25, 20, 22, LINE, 11, n % 3 === 2 ? TINT : "#fff")}
      {line("M88 32v8M84 36h8", n % 3 === 2 ? BLUE : GREY)}
    </>
  ),
  head: (n) => (
    <>
      {box(0, 23, 100, 26, SOFT, 3)}
      {tick(5, 31, 10, n % 2 === 1)}
      {word(19.6, 39.2, "Name", 8.5)}
      <g style={{ transform: `scaleY(${n % 2 ? -1 : 1})`, transformOrigin: "50.6px 36px" }}>{line("M50.6 32v8M47.6 35l3-3 3 3", GREY, 1.3)}</g>
      {word(59, 39.2, "Status", 8.5)}
      {line("M89 33h8M90.5 36.500h5M92 40h2", GREY, 1.3)}
    </>
  ),
  avatar: (n) => (
    <>
      {face(50, 36, 23, [LINE, "#F9D9C3", "#CDE3FA"][n % 3], ["#595E6A", "#8A4B2A", BLUE][n % 3])}
      {dot(67, 52, 6.5, "#fff", shown(n % 3 > 0))}
      {dot(67, 52, 4.7, "#17C553", shown(n % 3 > 0))}
    </>
  ),
  chip: (n) => chip(22, 25, 56, 22, TONES[n % 4]),
  kpi: (n) => (
    <>
      {bar(8, 10, 30, GREY)}
      {word(7, 40, ["4.6", "78%", "240"][n % 3], 24)}
      {word(92, 39, ["+12%", "+4%", "+31%"][n % 3], 8.5, "#1A5724", 600, "end")}
      {line(["M8 60l14-5 14 3 14-8 14 2 14-7 14-3", "M8 58l14 2 14-7 14 3 14-5 14 1 14-6", "M8 62l14-3 14-6 14 1 14-7 14-2 14-6"][n % 3], BLUE, 1.9)}
    </>
  ),
  item: (n) => (
    <>
      {box(2, 19, 96, 34, n % 2 ? TINT : "#fff", 4)}
      {box(8, 26, 20, 20, n % 2 ? BLUE : SOFT, 4)}
      {line("M14.5 39.500v-5a3.5 3.5 0 0 1 7 0v5M13 39.500h10M17 42h2", n % 2 ? "#fff" : GREY, 1.4)}
      {bar(35, 29, 34, INK)}
      {bar(35, 38, 46)}
      {line("M89 32l4 4-4 4", n % 2 ? BLUE : GREY)}
    </>
  ),
  check: (n) => (
    <>
      {[0, 1].map((i) => (
        <g key={i}>
          {tick(16, 17 + i * 23, 15, (n + i) % 2 === 0)}
          {bar(39, 22 + i * 23, 40 - i * 9, INK, 4)}
        </g>
      ))}
    </>
  ),
  review: (n) => (
    <>
      {face(12, 13, 8)}
      {bar(25, 11, 30, INK)}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d="M0-5.500l1.7 3.5 3.8.5-2.8 2.7.7 3.800L0 3.200l-3.4 1.8.7-3.8-2.8-2.7 3.8-.5z" fill={i <= (n + 3) % 5 ? "#FFC200" : LINE} transform={`translate(${10 + i * 14} 33)`} />
      ))}
      {bar(4, 46, 88)}
      {bar(4, 54, 62)}
      {box(72, 58, 24, 12, BLUE, 2.5)}
    </>
  ),
  tip: (n) => (
    <>
      <g style={{ ...shown(n % 2 === 0), ...to(0, n % 2 ? 5 : 0) }}>
        {box(14, 9, 72, 25, INK, 4)}
        <path d="M44 33.500h12l-6 6z" fill={INK} />
        {bar(23, 16.5, 54, "#fff")}
        {bar(23, 24, 34, "#959DAB")}
      </g>
      <circle cx="50" cy="55" r="9" fill="#fff" stroke={GREY} strokeWidth="1.6" />
      {line("M50 54v5M50 50.500v.1", GREY, 1.9)}
    </>
  ),
  form: (n) => (
    <>
      {bar(4, 5, 34, INK, 4)}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          {bar(4 + (i % 2) * 48, 17 + (i >> 1) * 28, 17, GREY, 2.6)}
          {edge(4 + (i % 2) * 48, 23 + (i >> 1) * 28, 44, 15, n > 0 && (n - 1) % 4 === i ? BLUE : LINE)}
        </g>
      ))}
    </>
  ),
  header: (n) => (
    <>
      {bar(3, 8, 16)}
      {line("M23 7.500l2 2-2 2", LINE, 1.2)}
      {bar(29, 8, 20)}
      {word(2, 34, "Reviews", 15)}
      {box(68, 20, 30, 17, BLUE, 3)}
      {bar(75, 27, 16, "#fff")}
      {[0, 1, 2].map((i) => (
        <g key={i}>{bar(5 + i * 28, 50, 16, n % 3 === i ? BLUE : GREY)}</g>
      ))}
      {line("M0 61H100", LINE, 0.9)}
      <g style={to((n % 3) * 28)}>{box(1, 59.5, 24, 2.4, BLUE, 1)}</g>
    </>
  ),
  tag: (n) => (
    <>
      <g style={to(n % 2 ? 18 : 0)}>
        {box(6, 26, 48, 20, SOFT, 4)}
        {word(12, 39, "Design", 9, INK, 500)}
        {cross(47, 36)}
      </g>
      <g style={shown(n % 2 === 0)}>
        {box(58, 26, 38, 20, SOFT, 4)}
        {word(64, 39, "Goal", 9, INK, 500)}
        {cross(89, 36)}
      </g>
    </>
  ),
  shell: (n) =>
    page(
      <>
        {line("M6 15H94", LINE, 0.9)}
        {dot(13, 9.7, 2.4, BLUE)}
        {bar(60, 8.2, 10)}
        {bar(74, 8.2, 10)}
        <g style={shown(n % 3 === 0)}>
          {box(6.6, 15.5, 20, 52, FAINT, 0)}
          {[22, 29, 36, 43].map((y) => <g key={y}>{bar(11, y, 11, y === 29 ? BLUE : LINE)}</g>)}
          {box(33, 22, 54, 11, SOFT)}
          {box(33, 37, 54, 24, SOFT)}
        </g>
        <g style={shown(n % 3 === 1)}>
          {box(12, 21, 36, 41, SOFT)}
          {box(52, 21, 36, 41, SOFT)}
        </g>
        <g style={shown(n % 3 === 2)}>
          {[12, 31.5, 51, 70.5].map((x) => <g key={x}>{box(x, 21, 17.5, 12, SOFT)}</g>)}
          {box(12, 37, 48, 25, SOFT)}
          {box(64, 37, 24, 25, SOFT)}
        </g>
      </>,
    ),
  menu: (n) => (
    <>
      {edge(16, 4, 68, 64, LINE, 5)}
      <g style={to(0, (n % 4) * 14.5)}>{box(19.5, 7.5, 61, 13.5, TINT, 3)}</g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          {box(25, 10.7 + i * 14.5, 7, 7, n % 4 === i ? BLUE : LINE, 2)}
          {bar(38, 12.6 + i * 14.5, [30, 22, 34, 26][i], n % 4 === i ? BLUE : GREY)}
        </g>
      ))}
    </>
  ),
  switch: (n) => (
    <>
      {box(26, 23, 48, 26, n % 2 ? "#B4BCC5" : BLUE, 13)}
      <g style={to(n % 2 ? 0 : 22)}>{dot(39, 36, 10, "#fff")}</g>
    </>
  ),
  people: (n) => (
    <>
      {bar(4, 13, 24, GREY)}
      {edge(4, 21, 92, 29, n % 2 ? BLUE : LINE, 4)}
      {[0, 1].map((i) => (
        <g key={i} style={shown(i === 0 || n % 2 === 1)}>
          {box(9 + i * 43, 27, 39, 17, SOFT, 8.5)}
          {face(17.5 + i * 43, 35.5, 6.2, "#fff")}
          {bar(27 + i * 43, 34, 15, INK)}
        </g>
      ))}
    </>
  ),
  search: (n) => (
    <>
      {box(4, 23, 92, 26, SOFT, 4)}
      {lens(16, 35, 4.2)}
      {word(29, 39.5, "Search", 9.5, "#8A8F98", 400, "start", shown(n % 2 === 0))}
      {word(29, 39.5, "Calibration", 9.5, INK, 400, "start", shown(n % 2 === 1))}
    </>
  ),
  rich: (n) => (
    <>
      {edge(4, 6, 92, 60, LINE, 4)}
      {line("M4 23H96", LINE, 0.9)}
      {box(8.5, 8.5, 12, 12, TINT, 2.5, shown(n % 2 === 1))}
      {word(11, 18, "B", 9, INK, 800)}
      {word(26, 18, "I", 9, GREY, 500)}
      {word(36, 18, "U", 9, GREY, 500)}
      {line("M50 12.500h9M50 16.500h6M66 12.500h9M66 16.500h9", GREY, 1.4)}
      {bar(11, 32, 60, n % 2 ? INK : LINE, n % 2 ? 4.6 : 3.2)}
      {bar(11, 41, 76)}
      {bar(11, 50, 48)}
    </>
  ),
  data: (n) =>
    page(
      <>
        {bar(12, 10, 22, INK, 4)}
        {[0, 1, 2].map((i) => <g key={i}>{edge(12 + i * 18, 19, 16, 8, n % 3 === i ? BLUE : LINE, 4)}</g>)}
        {box(74, 19, 14, 8, BLUE, 2)}
        {box(12, 32, 76, 7, SOFT, 1.5)}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            {dot(17, 45.5 + i * 8, 2.4)}
            {bar(23, 44 + i * 8, 20)}
            {bar(52, 44 + i * 8, 12, ["#91CA7D", "#FFC200", "#91CA7D"][(i + n) % 3])}
            {bar(74, 44 + i * 8, 10)}
          </g>
        ))}
      </>,
    ),
  tabs: (n) => (
    <>
      {word(24, 39, "Manage", 10.5, n % 2 ? GREY : BLUE, 600, "middle")}
      {word(74, 39, "Insights", 10.5, n % 2 ? BLUE : GREY, 600, "middle")}
      {line("M0 51H100", LINE, 0.9)}
      <g style={to(n % 2 ? 50 : 0)}>{box(2, 49, 45, 2.8, BLUE, 1)}</g>
    </>
  ),
  drawer: (n) => (
    <>
      {box(4, 4, 92, 64, n % 2 ? SOFT : "#C9CDD3", 4)}
      {bar(11, 12, 24, "#fff")}
      {bar(11, 20, 18, "#fff")}
      <g style={{ clipPath: "inset(0 0 0 0 round 4px)" }}>
        <g style={{ ...shown(n % 2 === 0), ...to(n % 2 ? 44 : 0) }}>
          <path d="M44 4H92a4 4 0 0 1 4 4V64a4 4 0 0 1-4 4H44Z" fill="#fff" />
          {bar(51, 12, 22, INK, 4)}
          {cross(88, 14)}
          {[24, 34, 44].map((y) => <g key={y}>{edge(51, y, 38, 7.5, LINE, 2)}</g>)}
          {box(69, 56, 20, 8, BLUE, 2)}
        </g>
      </g>
    </>
  ),
  chart: (n) => (
    <>
      {bar(6, 7, 32, INK, 4)}
      {[0, 1, 2, 3, 4].map((i) => <g key={i}>{rise(9 + i * 17.5, 63, 12, 44, BARS[n % 3][i], i === 3 ? BLUE : "#A9C7EA")}</g>)}
      {line("M4 65.500H96", LINE, 0.9)}
    </>
  ),
  pie: (n) => (
    <g style={{ transform: `rotate(${n * 90}deg)`, transformOrigin: "50px 36px" }}>
      <circle cx="50" cy="36" r="21" fill="none" stroke={SOFT} strokeWidth="11" />
      <circle cx="50" cy="36" r="21" fill="none" stroke={BLUE} strokeWidth="11" pathLength="100" strokeDasharray="42 58" transform="rotate(-90 50 36)" />
      <circle cx="50" cy="36" r="21" fill="none" stroke="#91CA7D" strokeWidth="11" pathLength="100" strokeDasharray="22 78" strokeDashoffset="-44" transform="rotate(-90 50 36)" />
    </g>
  ),
  toggle: (n) => (
    <>
      {box(20, 22, 60, 28, SOFT, 5)}
      <g style={to(n % 2 ? 28 : 0)}>{box(23, 25, 26, 22, "#fff", 3.5)}</g>
      {line("M31 42v-5M36 42v-11M41 42v-8", n % 2 ? GREY : BLUE, 2.4)}
      {line("M57 41l5-6 4 3 5-7", n % 2 ? BLUE : GREY, 2)}
    </>
  ),
  radio: (n) => (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {ring(23, 15 + i * 21, 6.8, (n + 1) % 3 === i)}
          {bar(38, 13.3 + i * 21, [42, 34, 46][i], INK, 3.6)}
        </g>
      ))}
    </>
  ),
  actions: (n) => (
    <>
      {box(3, 22, 94, 28, INK, 6)}
      {word(11, 39.2, "3 selected", 8.5, "#fff", 500)}
      <g style={to((n % 3) * 14)}>{box(55, 28, 13, 16, "#565D6D", 3)}</g>
      {line("M58.5 39.500l1-3 5-5 2 2-5 5z", "#fff", 1.2)}
      {line("M73.5 34h5v5.500h-5zM75.5 34v-2h5v5.500h-2", "#fff", 1.2)}
      {line("M86.5 33.500h7M88 33.500l.5 6.500h3l.5-6.500M89 31.500h2", "#fff", 1.2)}
    </>
  ),
  goal: (n) => (
    <>
      {bar(5, 5, 40, INK, 4)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {dot(9, 21 + i * 19, 4, ["#91CA7D", "#FFC200", BLUE][i])}
          {bar(18, 17 + i * 19, [38, 30, 44][i], GREY)}
          {fills(18, 24 + i * 19, 74, 4, [[0.8, 0.35, 0.6], [0.95, 0.6, 0.7], [1, 0.8, 0.9]][n % 3][i], ["#91CA7D", "#FFC200", BLUE][i])}
        </g>
      ))}
    </>
  ),
  date: (n) => (
    <>
      {word(5, 12, "March", 9)}
      {line("M83 6l-3 3 3 3M91 6l3 3-3 3", GREY, 1.3)}
      {box(31.5, 32, 39 + (n % 3) * 13, 11, TINT, 5.5)}
      {Array.from({ length: 28 }, (_, i) => {
        const [x, y] = [11 + (i % 7) * 13, 23.5 + Math.floor(i / 7) * 14];
        const ends = i === 9 || i === 11 + (n % 3);
        return (
          <g key={i}>
            {dot(x, y, 5.5, BLUE, shown(ends))}
            {dot(x, y, 1.5, ends ? "#fff" : i > 9 && i < 11 + (n % 3) ? BLUE : "#A3AAB4")}
          </g>
        );
      })}
    </>
  ),
  datepill: (n) => (
    <>
      {edge(8, 24, 84, 24, n % 2 ? BLUE : LINE, 12)}
      {line("M19 31.500h9v9h-9zM19 34.500h9M21.5 30v2.500M25.5 30v2.5", GREY, 1.2)}
      {word(36, 39.2, n % 2 ? "3 to 12 May" : "3 May", 9, INK, 500)}
    </>
  ),
  time: (n) => (
    <>
      {box(8, 24, 84, 5, SOFT, 2.5)}
      {box(8, 24, 84, 5, "#BFE8C6", 2.5, grown(((n + 1) % 4) / 3, 1, "left"))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          {dot(8 + i * 28, 26.5, 6.2, i <= (n + 1) % 4 ? "#44812F" : LINE)}
          {line(`M${5.3 + i * 28} 26.700l2 2 3.6-4`, "#fff", 1.4)}
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {bar(3 + i * 34, 43, 20, INK)}
          {bar(3 + i * 34, 51, 14)}
        </g>
      ))}
    </>
  ),
  progress: (n) => (
    <>
      {bar(6, 25, 28, INK, 3.6)}
      {word(94, 30, ["60%", "85%", "100%"][n % 3], 9, GREY, 600, "end")}
      {fills(6, 40, 88, 7, [0.6, 0.85, 1][n % 3], n % 3 === 2 ? "#44812F" : BLUE)}
    </>
  ),
  slider: (n) => (
    <>
      {fills(8, 34, 84, 4.6, [0.35, 0.6, 0.85][n % 3])}
      <g style={to([0.35, 0.6, 0.85][n % 3] * 84)}>
        <circle cx="8" cy="36.3" r="7.5" fill="#fff" stroke={BLUE} strokeWidth="1.8" />
      </g>
    </>
  ),
  sheet: (n) => (
    <g style={{ clipPath: "inset(0 0 0 0 round 7px)" }}>
      {box(30, 2, 40, 68, SOFT, 7)}
      {bar(36, 11, 18, "#fff")}
      {bar(36, 19, 24, "#fff")}
      <g style={to(0, n % 2 ? -14 : 0)}>
        <path d="M30 38a5 5 0 0 1 5-5H65a5 5 0 0 1 5 5V70.500a0 0 0 0 1 0 0H30Z" fill="#fff" stroke={LINE} strokeWidth="1" />
        {bar(45, 37, 10)}
        {bar(35, 44, 20, INK)}
        {edge(35, 50, 30, 7, LINE, 2)}
        {box(35, 60.5, 30, 7, BLUE, 2)}
      </g>
      <path d="M30 70.500H70V84.500H30Z" fill="#fff" />
    </g>
  ),
  dash: (n) =>
    page(
      <>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            {box(11 + i * 20, 10, 18, 14, FAINT)}
            {bar(14 + i * 20, 13.5, 7, INK, 3)}
            {bar(14 + i * 20, 19, 11, LINE, 2)}
          </g>
        ))}
        {box(11, 28, 38, 35, FAINT)}
        {[0, 1, 2, 3, 4].map((i) => <g key={i}>{rise(15 + i * 6.5, 59, 4.2, 25, BARS[n % 3][i], BLUE)}</g>)}
        {box(51, 28, 38, 35, FAINT)}
        {line(["M55 54l8-7 8 3 8-10 6-3", "M55 48l8 4 8-9 8 2 6-9", "M55 57l8-4 8-7 8-3 6-8"][n % 3], "#44812F", 1.8)}
      </>,
    ),
  toast: (n) => (
    <>
      {box(6, 22, 90, 32, "rgb(27 35 48 / 0.08)", 5)}
      {edge(5, 20, 90, 32, LINE, 5)}
      {dot(20, 36, 7.5, ["#44812F", RED, BLUE][n % 3])}
      {line(["M16.5 36.200l2.5 2.5 4.5-5", "M17.5 33.500l5 5M22.5 33.500l-5 5", "M20 35.500v4M20 32.700v.1"][n % 3], "#fff", 1.8)}
      {word(34, 39.5, ["Published", "Not saved", "New cycle"][n % 3], 9.5)}
      {cross(87, 36)}
    </>
  ),
  feedback: (n) =>
    page(
      <>
        <path d="M6.6 4.600H40V67.500H10a3.5 3.5 0 0 1-3.5-3.500V8Z" fill={SOFT} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            {face(50, 15 + i * 12.5, 4.2)}
            {bar(58, 13.5 + i * 12.5, 14, INK, 2.6)}
            {[0, 1, 2].map((j) => <g key={j}>{dot(77 + j * 5, 15 + i * 12.5, 1.9, j <= (n + i) % 3 ? "#FFC200" : LINE)}</g>)}
          </g>
        ))}
        {box(46, 53, 26, 9, TINT, 4.5)}
        {spark(52, 57.5, 3)}
        {bar(57, 56, 11, BLUE, 2.6)}
        {box(75, 53, 13, 9, BLUE, 2)}
      </>,
    ),
  crumbs: (n) => (
    <>
      <g style={shown(n % 2 === 0)}>
        {word(2, 39.5, "Reviews", 9, GREY, 400)}
        {line("M42.5 33l3 3-3 3", LINE, 1.4)}
        {word(51, 39.5, "2026", 9, GREY, 400)}
      </g>
      <g style={shown(n % 2 === 1)}>
        {box(50, 29, 18, 14, SOFT, 3)}
        {[55, 59, 63].map((x) => <g key={x}>{dot(x, 36, 1.3, GREY)}</g>)}
      </g>
      {line("M75.5 33l3 3-3 3", LINE, 1.4)}
      {word(84, 39.5, "Q3", 9, INK, 600)}
    </>
  ),
  accordion: (n) => (
    <>
      {[0, 1, 2].map((i) => {
        const open = n % 3;
        const y = 4 + i * 15 + (i > open ? 20 : 0);
        return (
          <g key={i} style={to(0, y)}>
            {bar(6, 5, [40, 32, 46][i], INK, 3.6)}
            <g style={{ transform: `rotate(${i === open ? 180 : 0}deg)`, transformOrigin: "91px 7px" }}>{down(91, 7)}</g>
            <g style={shown(i === open)}>
              {bar(6, 15, 78)}
              {bar(6, 22, 60)}
            </g>
            {line(`M4 ${i === open ? 32 : 13}H96`, LINE, 0.9)}
          </g>
        );
      })}
    </>
  ),
  group: (n) => (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} style={to(i * (n % 2 ? 23 : 17))}>
          {dot(22, 36, 13.5, "#fff")}
          {face(22, 36, 12, [LINE, "#F9D9C3", "#CDE3FA"][i], ["#595E6A", "#8A4B2A", BLUE][i])}
        </g>
      ))}
      <g style={{ ...shown(n % 2 === 0), ...to(n % 2 ? 20 : 0) }}>
        {dot(73, 36, 13.5, "#fff")}
        {dot(73, 36, 12, SOFT)}
        {word(73, 39.5, "+5", 9, INK, 600, "middle")}
      </g>
    </>
  ),
  copilot: (n) => (
    <>
      {box(4, 3, 92, 66, TINT, 6)}
      {spark(15, 14, 6)}
      {bar(25, 12, 36, INK, 3.8)}
      {[0, 1].map((i) => (
        <g key={i} style={shown(n % 2 === 0)}>
          {box(10, 27 + i * 15, [66, 54][i], 11, "#fff", 5.5)}
          {bar(16, 31 + i * 15, [50, 38][i], BLUE, 3)}
        </g>
      ))}
      <g style={shown(n % 2 === 1)}>
        {bar(10, 27, 78, "#8C93A1")}
        {bar(10, 34.5, 70, "#8C93A1")}
        {bar(10, 42, 52, "#8C93A1")}
        {box(10, 52, 20, 10, "#fff", 5)}
        {box(33, 52, 26, 10, "#fff", 5)}
      </g>
    </>
  ),
  nav: (n) => (
    <>
      {line("M0 22H100M0 50H100", LINE, 0.9)}
      {[["#EC3B64", 8, 32], ["#FFC200", 14, 36], ["#17C553", 8, 40], ["#008EF0", 11, 36]].map(([fill, x, y]) => (
        <circle key={fill} cx={x} cy={y} r="2.6" fill={fill as string} />
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {box(32 + i * 18, 29, 7, 7, n % 3 === i ? BLUE : LINE, 2)}
          {bar(29.5 + i * 18, 40, 12, n % 3 === i ? BLUE : GREY, 2.6)}
        </g>
      ))}
      {face(90, 36, 7)}
    </>
  ),
  empty: (n) => (
    <>
      {dot(50, 27, 22, FAINT)}
      <g style={{ transform: `rotate(${n % 2 ? 8 : -6}deg)`, transformOrigin: "50px 27px" }}>
        {edge(37, 13, 26, 28, LINE, 3)}
        {bar(42, 20, 16)}
        {bar(42, 26.5, 11)}
      </g>
      {lens(61, 34, 5.5, BLUE)}
      {bar(28, 55, 44, INK, 3.8)}
      {bar(34, 63, 32)}
    </>
  ),
  setup: (n) =>
    page(
      <>
        {line("M20 14H80", LINE, 1.4)}
        {line("M20 14H80", BLUE, 1.4, grown((n % 3) / 2, 1, "left"))}
        {[0, 1, 2].map((i) => <g key={i}>{dot(20 + i * 30, 14, 4.6, i <= n % 3 ? BLUE : LINE)}</g>)}
        {bar(14, 27, 28, INK, 3.6)}
        {[0, 1].map((i) => <g key={i}>{edge(14 + i * 37, 34, 34, 10, LINE, 2)}</g>)}
        {edge(14, 48, 34, 10, LINE, 2)}
        {box(67, 52, 18, 9, BLUE, 2)}
      </>,
    ),
  pages: (n) => (
    <>
      {line("M10 31.500l-4 4.5 4 4.500M90 31.500l4 4.5-4 4.5", GREY)}
      <g style={to((n % 3) * 22)}>{box(18.5, 27, 18, 18, TINT, 4)}</g>
      {[0, 1, 2].map((i) => (
        <g key={i}>{word(27.5 + i * 22, 39.6, String(i + 1), 10, n % 3 === i ? BLUE : GREY, 600, "middle")}</g>
      ))}
    </>
  ),
  settings: (n) =>
    page(
      <>
        {box(6.6, 4.6, 26, 63, FAINT, 3)}
        {[0, 1, 2, 3].map((i) => <g key={i}>{bar(12, 13 + i * 9, 15, i === n % 4 ? BLUE : LINE)}</g>)}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            {bar(40, 16 + i * 17, [26, 20, 30][i], INK)}
            {box(76, 13.5 + i * 17, 13, 8, (n + i) % 2 ? "#B4BCC5" : BLUE, 4)}
            <g style={to((n + i) % 2 ? 0 : 5)}>{dot(80, 17.5 + i * 17, 2.9, "#fff")}</g>
          </g>
        ))}
      </>,
    ),
  banner: () => (
    <>
      {box(0, 18, 100, 36, "#FFEFD5", 4)}
      {bar(12, 33, 60, "#8C6A00", 6)}
    </>
  ),
  node: () => box(0, 0, 100, 72, INK, 20),
  caption: (n) => (
    <>
      {bar(12, 22, 34, INK, 5)}
      {bar(12, 33, 74, n % 2 ? INK : LINE, 4)}
      {bar(12, 42, 58, n % 2 ? INK : LINE, 4)}
    </>
  ),
  card: (n) => (
    <>
      {edge(14, 4, 72, 64, n % 2 ? BLUE : LINE, 5)}
      {box(19, 9, 62, 26, SOFT, 3)}
      {bar(20, 42, 36, INK, 3.8)}
      {bar(20, 51, 56)}
      {bar(20, 58.5, 42)}
    </>
  ),
};
