import d from "./drawings.module.css";
import { DARK } from "@/components/case-study/Drawing";

const INK = "rgb(0 0 0 / .85)";
const GREY = "rgb(0 0 0 / .6)";

/** The steps of the setup, and the event each of them sends. */
const CHAIN: [step: string, event?: string][] = [
  ["Start", "cycle_creation_started"],
  ["Basic settings", "cycle_basic_settings"],
  ["Reviewees", "reviewees_configured"],
  ["Templates", "templates_selected"],
  ["Calibration", "calibration_configured"],
  ["Timelines", "timeline_reviewed"],
  ["Results"],
  ["Summary"],
  ["Launch", "cycle_launched"],
];
const WIDGETS = ["Back navigation frequency", "Median creation time", "Drop-off by each step"];

const TOP = 62;
const wide = (step: string) => Math.round(step.length * 7 + 22);
const GAP = 17;
const LEFT = (940 - CHAIN.reduce((sum, [step]) => sum + wide(step), 8 * GAP)) / 2;
const sends = CHAIN.filter(([, event]) => event).map(([step]) => step);

export default function Mixpanel() {
  return (
    <svg viewBox="0 0 940 330" className={`${d.board} ${d.art}`}>
      <text x={LEFT} y={42} fill={INK} fontWeight={500}>
        Journey funnel
      </text>
      {CHAIN.map(([step, event], i) => {
        const [x, w] = [LEFT + CHAIN.slice(0, i).reduce((sum, [one]) => sum + wide(one) + GAP, 0), wide(step)];
        const last = i === CHAIN.length - 1;
        const [line, foot] = [last ? x + w - 16 : x + 16, TOP + 32 + (sends.length - sends.indexOf(step)) * 25];
        return (
          <g key={step}>
            <rect x={x} y={TOP} width={w} height={36} rx={9} fill={last ? DARK : "#fff"} />
            <text x={x + w / 2} y={TOP + 22.5} textAnchor="middle" fontWeight={500} fill={last ? "#fff" : INK}>
              {step}
            </text>
            <g stroke="rgb(0 0 0 / .3)" strokeWidth={1.5} strokeLinecap="round">
              {!last && <path d={`M${x + w + 4} ${TOP + 18}h9`} />}
              {event && <path d={`M${line} ${TOP + 42}V${foot}`} />}
            </g>
            {event && (
              <text x={last ? line - 9 : line + 9} y={foot + 4} textAnchor={last ? "end" : undefined} fill={GREY}>
                {event}
              </text>
            )}
          </g>
        );
      })}
      <text x={LEFT} y={305} fill={GREY}>
        Instrumentation_events
      </text>
      {WIDGETS.map((widget, i) => (
        <g key={widget} transform={`translate(${940 - LEFT - 270} ${TOP + 118 + i * 42})`}>
          <rect width={270} height={34} rx={9} fill="rgb(255 255 255 / .75)" />
          <text x={14} y={21.5} fill={INK} fontWeight={500}>
            {widget}
          </text>
        </g>
      ))}
    </svg>
  );
}
