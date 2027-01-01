"use client";

import { useCallback, useRef, useState, type CSSProperties } from "react";
import { Tile } from "@/components/case-study/pieces";
import { still } from "@/components/case-study/watch";
import r from "../rabbit.module.css";
import { Person } from "../ui";
import { useOnce } from "./once";

// Whatever a token is set to, what can be pressed stays blue.
const BLUES = ["#1565BC", "#0E4A8F", "#2474D4"];
const ON_DARK = ["#6FAEF0", "#5C98DE", "#8FC0F5"]; // for words and outlines
const TOKENS = [
  { by: "brand", layer: "Primitive", name: "color/brand/600", options: ["Blue", "Darker", "Lighter"] },
  { by: "radius", layer: "Semantic", name: "radius/sm", options: ["4 px", "0", "12 px"] },
  { by: "button", layer: "Component token", name: "button/bg/primary", options: ["From the brand", "Darker"] },
  { by: "density", layer: "Mode", name: "density/compact-enabled", options: ["Off", "On"] },
  { by: "theme", layer: "Mode", name: "theme/dark-mode-surface", options: ["Off", "On"] },
];
const PEOPLE = [["Maya Rao", 84], ["Tom Berg", 46], ["Ines Costa", 65]] as const;

/** One screen made of tokens. Whatever is changed on the left shows how far it reaches on the right. */
export default function Reach() {
  const [picked, setPicked] = useState([0, 0, 0, 0, 0]);
  const [last, setLast] = useState<{ t: number; many: number }>();
  const screen = useRef<HTMLDivElement>(null);
  const set = useCallback(([t, to]: [number, number]) => {
    setPicked((was) => was.map((one, i) => (i === t ? to : one)));
    const reached = screen.current!.querySelectorAll<HTMLElement>(`[data-by~="${TOKENS[t].by}"]`);
    setLast({ t, many: reached.length });
    if (still()) return;
    for (const one of reached) one.animate([{ outlineColor: "#323846" }, { outlineColor: "transparent" }], { duration: 1100, easing: "ease-in" });
  }, []);
  const [brand, radius, button, dense, dark] = picked;
  const press = useOnce(screen, set, [0, 1]);
  const blue = BLUES[brand];
  const darker = `color-mix(in srgb, ${blue} 72%, black)`;
  const look = {
    "--brand": blue,
    "--radius": `calc(var(--k) * ${[4, 0, 12][radius]})`,
    "--button": button ? darker : blue,
    "--row": `calc(var(--k) * ${dense ? 34 : 48})`,
    "--paper": dark ? "#1C222D" : "#fff",
    "--ink": dark ? "#F2F4F7" : "#323846",
    "--soft": dark ? "#303847" : "#EBEFF3",
    "--edge": dark ? "#465064" : "#CFD7DF",
    "--link": dark ? ON_DARK[brand] : blue,
  } as CSSProperties;
  const token = last && TOKENS[last.t];

  return (
    <Tile
      say={
        token ? (
          <>
            <b>{token.name}</b> reaches {last.many === 1 ? "one thing" : `${last.many} things`} on this screen
          </>
        ) : (
          "Change a token and see how far it reaches"
        )
      }
    >
      <div className={r.reach} data-own="">
        <div>
          {TOKENS.map(({ by, layer, name, options }, t) => (
            <div key={by} role="group" aria-label={name}>
              <small>{layer}</small>
              <b>{name}</b>
              <span>
                {options.map((says, i) => (
                  <button key={says} type="button" aria-pressed={picked[t] === i} onClick={() => press([t, i])}>
                    {t === 0 && <i style={{ background: BLUES[i] }} />}
                    {t === 2 && <i style={{ background: i ? darker : blue }} />}
                    {says}
                  </button>
                ))}
              </span>
            </div>
          ))}
        </div>
        <div ref={screen} className={r.screen} style={look} data-by="theme" role="img" aria-label="A list of people whose reviews are being calibrated, with two buttons">
          <p>
            Calibration
            <span data-by="radius">3 left</span>
          </p>
          <ul>
            {PEOPLE.map(([name, share], i) => (
              <li key={name} data-by="density">
                <i data-by="brand radius" data-on={i !== 1 || undefined}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M4 8.300l2.7 2.700L12 5.3" />
                  </svg>
                </i>
                <Person size={26} />
                {name}
                <span>
                  <span data-by="brand" style={{ width: `${share}%` }} />
                </span>
              </li>
            ))}
          </ul>
          <div>
            <span data-by="brand">See everyone</span>
            <span data-by="brand radius">Cancel</span>
            <span data-by="brand radius button">Publish</span>
          </div>
        </div>
      </div>
    </Tile>
  );
}
