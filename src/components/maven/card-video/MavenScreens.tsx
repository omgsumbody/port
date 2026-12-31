"use client";

import type { CSSProperties, ReactNode } from "react";
import { blend, BLUE, type Cam, clamp, mix, PRESSED } from "@/components/film/kit";
import { Bird, CopyIcon, DoneIcon, DownIcon, Formats, InfoIcon, Mark, Rainbow, UpIcon } from "@/components/maven-case/mesh/bits";
import m from "@/components/maven-case/mesh/mesh.module.css";
import { COIN, NOTES } from "@/components/maven-case/mesh/sample";
import { MESH, SPACING } from "./words";

/*
 * The parts of Maven's screens the camera goes to, one by one, in any state between two. They are the ones of the case study
 * (maven-case/mesh), with its classes and its words, and stand here at their real size.
 */

/** A part of a page wherever the camera has it. */
export const Part = ({ at, seen = 1, children }: { at: Cam; seen?: number; children: ReactNode }) =>
  seen > 0 && (
    <g transform={`translate(${at.x} ${at.y}) scale(${at.big})`} opacity={seen}>
      {children}
    </g>
  );

/** Mesh's screens are HTML. In a film nothing in them moves by itself. */
export const Html = ({ w, h, style, children }: { w: number; h: number; style?: CSSProperties; children: ReactNode }) => (
  <foreignObject width={w} height={h} style={{ overflow: "visible" }}>
    <div className={m.mesh} data-film="" style={{ position: "relative", width: w, height: h, fontFamily: MESH, letterSpacing: SPACING, ...style }}>
      {children}
    </div>
  </foreignObject>
);
/** What is not set in 14 px has other spaces between its letters, and there is no motion but the film's. */
export const Rules = () => (
  <style>{`[data-film] *{animation:none!important;transition:none!important}
[data-film] :is(.${m.label},.${m.small},.${m.rating},.${m.pill},.${m.facts}>p){letter-spacing:0}
[data-film] .${m.bar} strong{letter-spacing:.32px}`}</style>
);

const Copy = ({ done, style }: { done: boolean; style?: CSSProperties }) => (
  <span className={m.icon} data-copied={done || undefined} style={style}>
    {done ? <DoneIcon /> : <CopyIcon />}
  </span>
);

/** Maven Suggests. Its notes come one by one, and its foot goes when the camera comes. */
export const Suggests = ({ high, foot, notes, copied }: { high: number; foot: number; notes: number[]; copied: boolean }) => (
  <div className={m.suggests} style={{ position: "relative", top: 0, left: 0, height: high }}>
    <div style={{ flex: "none" }}>
      <Mark />
      Maven Suggests
      <InfoIcon />
    </div>
    <Rainbow />
    <ul className={m.notes} style={{ flex: "none" }}>
      {NOTES.map(([where, what], i) => (
        <li key={where} style={{ position: "relative" }}>
          <p style={{ opacity: notes[i] }}>
            <strong>{where}</strong> {what}
          </p>
          <Copy done={copied && i === 0} style={{ opacity: notes[i] }} />
          {[270, 150].slice(0, i < 4 ? 2 : 1).map((width, line) => (
            <i key={line} style={{ position: "absolute", left: 0, top: 5 + line * 20, width: width - i * 12, height: 10, borderRadius: 5, background: "#e7ecf1", opacity: 1 - notes[i] }} />
          ))}
        </li>
      ))}
    </ul>
    <div style={{ position: "absolute", inset: "auto 0 0", opacity: foot }}>
      <Rainbow />
      <div className={m.useful}>
        Is this useful?
        <UpIcon size={18} />
        <DownIcon size={18} />
      </div>
    </div>
  </div>
);

/** Where the review is written. The bird wakes up when there is enough to work with. */
export const Comments = ({ high, awake }: { high: number; awake: number }) => (
  <>
    <p className={m.label} style={{ top: -20 }}>
      Comments*
    </p>
    <div className={m.box} style={{ position: "relative", top: 0, height: high }}>
      <Formats />
      <div className={m.corner}>
        <span className={m.bird} style={{ width: mix(40, 189.25, awake), overflow: "hidden", opacity: mix(0.4, 1, awake) }}>
          <Bird />
          <span style={{ opacity: awake }}>Improve with Maven</span>
        </span>
      </div>
    </div>
  </>
);

/** One of the four things Maven checks for: missing, or there. */
export function Check({ at, there }: { at: number; there: number }) {
  const [before, name, after] = COIN[at].says;
  const sign = (k: number, d: string, colour: string) => (
    <g opacity={k} transform={`translate(6.5 6.5) scale(${mix(0.6, 1, k)}) translate(-6.5 -6.5)`}>
      <path d={d} fill="none" stroke={colour} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <p className={m.line}>
      <svg width="13" height="13" viewBox="0 0 13 13" className={m.sign}>
        <circle cx="6.5" cy="6.5" r="6.5" fill={blend("#ffcdcd", "#cdffcd", there)} />
        {sign(1 - clamp(there * 2), "m4.6 4.6 3.8 3.8m0-3.8L4.6 8.4", "#a12626")}
        {sign(clamp(there * 2 - 1), "m3.6 7.1 1.6 1.6 4.3-4.3", "#158f24")}
      </svg>
      <span style={{ whiteSpace: "nowrap" }}>
        {before}
        <strong style={{ color: blend("#500000", "#014f14", there) }}>{name}</strong>
        {after}
      </span>
    </p>
  );
}

/** What could be written about, under what is missing. */
export const Facts = ({ of, copied }: { of: number; copied: boolean }) => (
  <div className={m.facts}>
    <p>Maven Suggests</p>
    {COIN[of].facts.map(([where, what], i) => (
      <div key={what}>
        <span>{where}</span>
        <span>{what}</span>
        <Copy done={copied && i === 0} />
      </div>
    ))}
  </div>
);

/** From direct to diplomatic. `tone` is where the slider is, `name` how far what it is called has come out. */
export const Tone = ({ tone, says, name, pressed }: { tone: number; says: string; name: number; pressed: boolean }) => (
  <div className={m.popover} style={{ position: "static" }}>
    <div className={m.ends}>
      <span>Direct</span>
      <span>Diplomatic</span>
    </div>
    <div className={m.slider}>
      <span style={{ background: "#d5e3f0" }} />
      {[0, 1, 2, 3, 4].map((stop) => (
        <i key={stop} style={{ position: "absolute", left: 8.75 + stop * 60.75, top: 9.25, width: 5.5, height: 5.5, borderRadius: "50%", background: "#fff" }} />
      ))}
      <i style={{ position: "absolute", left: tone * 60.75, top: 0.5, width: 23, height: 23, border: "1px solid #7fa9d1", borderRadius: 6, background: "#fff", boxShadow: "0 1px 3px rgb(16 24 40 / 0.12)" }} />
    </div>
    <p className={m.name} style={{ height: mix(15, 39, name), paddingTop: 8 * name }}>
      <span style={{ opacity: name }}>{says}</span>
    </p>
    <div className={m.choose}>
      <span className={m.link} style={{ lineHeight: "32px" }}>
        Cancel
      </span>
      <span className={m.outlined} style={pressed ? { color: "#fff", background: PRESSED, borderColor: PRESSED } : undefined}>
        Apply
      </span>
    </div>
  </div>
);

/** What stands over Maven's answer, and what can be done with it. */
export const Answer = ({ pill }: { pill: string }) => (
  <div className={m.heads}>
    Here is your draft
    <span className={m.pill}>{pill}</span>
  </div>
);
export const After = ({ copied }: { copied: boolean }) => (
  <div className={m.after} style={{ marginTop: 0 }}>
    <span className={m.icon}>
      <UpIcon />
    </span>
    <span className={m.icon}>
      <DownIcon />
    </span>
    <Copy done={copied} />
  </div>
);

/** The row under the draft, but for Use This. */
const TOOLS = [
  ["Change Tone", 181.4],
  ["Rephrase", 294.8],
  ["Analyze", 383.6],
] as const;
export const USE = { x: 462, w: 92, h: 32 }; // where Use This is in that row
export const Tools = ({ pressed }: { pressed?: string }) => (
  <g fontFamily={MESH} fontSize={14} fontWeight={590} letterSpacing={SPACING}>
    {TOOLS.map(([name, x]) => (
      <text key={name} x={x} y={21} fill={pressed === name ? PRESSED : BLUE}>
        {name}
      </text>
    ))}
  </g>
);
