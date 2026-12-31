"use client";

import { Fragment, useRef, useState, type CSSProperties } from "react";
import { Tile } from "@/components/case-study/pieces";
import { BLUE, INK, LINE, RED, TONES } from "../minis";
import r from "../rabbit.module.css";
import { Icon, k, Tag } from "../ui";
import { useOnce } from "./once";

type Part = { name: string; says: string; props: { name: string; list: string[] }[]; first: number[]; tokens: (is: string[]) => [what: string, token: string][] };
// The properties and the tokens have the names they have in the library.
const PARTS: Part[] = [
  {
    name: "Button",
    says: "Publish",
    props: [{ name: "Hierarchy", list: ["Primary", "Secondary", "Ghost", "Icon"] }, { name: "Size", list: ["XS", "SM", "MD", "LG"] }],
    first: [0, 2],
    tokens: ([hierarchy]) => [hierarchy === "Primary" ? ["background", "button/bg/primary"] : ["color", "action/primary-default"], ["border-radius", "button/radius/default"]],
  },
  {
    name: "Text Field",
    says: "Mid-year review",
    props: [{ name: "Size", list: ["SM", "MD", "LG"] }, { name: "State", list: ["Default", "Error"] }],
    first: [1, 0],
    tokens: ([size, state]) => [["background", "input/bg/default"], ...(state === "Default" ? ([["border-color", "input/border/default"]] as [string, string][]) : []), ...(size === "MD" ? ([["height", "input/height/md"]] as [string, string][]) : [])],
  },
  {
    name: "Status Chip",
    says: "Done",
    props: [{ name: "Tone", list: ["Success", "Neutral", "Warning", "Danger"] }, { name: "Size", list: ["SM", "MD"] }],
    first: [0, 1],
    tokens: ([tone]) => [["background", { Success: "status/success-bg", Warning: "status/warning-bg", Danger: "status/danger-bg", Neutral: "bg/surface-subtle" }[tone]!]],
  },
];

function Shown({ part, is, says }: { part: Part; is: string[]; says: string }) {
  if (part.name === "Button") {
    const [hierarchy, size] = is;
    const high = { XS: 32, SM: 38, MD: 48, LG: 58 }[size]!;
    const full = hierarchy === "Primary";
    const look: CSSProperties = { height: k(high), padding: `0 ${k(hierarchy === "Icon" ? high * 0.28 : high * 0.5)}`, fontSize: k(high * 0.37), background: full ? BLUE : "#fff", borderColor: full || hierarchy === "Secondary" ? BLUE : hierarchy === "Icon" ? LINE : "transparent", color: full ? "#fff" : BLUE };
    return (
      <span className={r.btn} style={look}>
        {hierarchy === "Icon" ? <Icon is="send" size={high * 0.42} /> : says || " "}
      </span>
    );
  }
  if (part.name === "Text Field") {
    const [size, state] = is;
    const high = { SM: 38, MD: 48, LG: 60 }[size]!;
    return (
      <span className={r.typedIn} style={{ height: k(high), fontSize: k(high * 0.34), borderColor: state === "Error" ? RED : "#A9B4C0", color: INK }}>
        {says || " "}
      </span>
    );
  }
  const [tone, size] = is;
  const [ink, paper] = TONES[{ Success: 0, Warning: 1, Danger: 2, Neutral: 3 }[tone]!];
  const high = size === "SM" ? 30 : 42;
  return (
    <Tag ink={ink} paper={paper} style={{ height: k(high), padding: `0 ${k(high * 0.36)}`, fontSize: k(high * 0.46), borderRadius: k(high * 0.2) }}>
      {says || " "}
    </Tag>
  );
}

/** A component on the left, its code on the right, and whichever of them is changed, the other one follows. */
export default function Code() {
  const [at, setAt] = useState(0);
  const [is, setIs] = useState(PARTS.map(({ first }) => first));
  const [words, setWords] = useState(PARTS.map(({ says }) => says));
  const box = useRef<HTMLDivElement>(null);
  const part = PARTS[at];
  const now = part.props.map(({ list }, p) => list[is[at][p]]);
  const [set] = useState(() => ([where, prop, to]: [number, number, number]) => setIs((was) => was.map((one, i) => (i === where ? one.map((old, p) => (p === prop ? to : old)) : one))));
  const change = useOnce(box, set, [0, 0, 1], true, 1500);
  const tag = part.name.replace(" ", "");

  return (
    <Tile say="Change it in the design or in the code. The other one follows">
      <div ref={box} className={r.both} data-own="">
        <div>
          <div className={r.pickPart} role="group" aria-label="Component">
            {PARTS.map(({ name }, i) => (
              <button key={name} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
                {name}
              </button>
            ))}
          </div>
          <div className={r.stage} data-clarity-mask="true">
            <Shown part={part} is={now} says={words[at]} />
          </div>
          <dl className={r.choices}>
            {part.props.map(({ name, list }, p) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  {list.map((one, i) => (
                    <button key={one} type="button" aria-pressed={is[at][p] === i} onClick={() => change([at, p, i])}>
                      {one}
                    </button>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <code key={at} className={r.code}>
          <span className={r.codeLine}>{`<${tag}`}</span>
          {part.props.map(({ name, list }, p) => (
            <span key={name} className={r.codeLine}>
              {`  ${name.toLowerCase()}=`}
              <button key={is[at][p]} type="button" aria-label={`${name}: ${now[p]}. Change it`} onClick={() => change([at, p, (is[at][p] + 1) % list.length])}>
                &quot;{now[p].toLowerCase()}&quot;
              </button>
            </span>
          ))}
          <span className={r.codeLine}>{">"}</span>
          <span className={r.codeLine}>
            {"  "}
            <input value={words[at]} maxLength={18} aria-label="What it says" spellCheck={false} onChange={(e) => setWords(words.map((one, i) => (i === at ? e.target.value : one)))} />
          </span>
          <span className={r.codeLine}>{`</${tag}>`}</span>
          <span className={r.codeLine} />
          {part.tokens(now).map(([what, token]) => (
            <Fragment key={token}>
              <span className={r.codeLine}>
                {`${what}: `}
                <em>{`var(--${token.replaceAll("/", "-")})`}</em>
              </span>
              <span className={r.codeLine} data-quiet="">
                {`  ${token}`}
              </span>
            </Fragment>
          ))}
        </code>
      </div>
    </Tile>
  );
}
