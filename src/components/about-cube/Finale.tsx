"use client";

import { useEffect, useRef, useState } from "react";
import { MENU } from "@/components/home-cube/MenuBar";
import { flow } from "./flow";
import { HOME, useGo } from "./Stage";

/*
 * The end of About. The cube has closed in the middle, and in it blinks a play button. Whoever presses that looks at the
 * logo in its opposite colours for half a minute, held in place by one word after the other, and then at a grey one, which
 * their eyes colour in. Leaving the end of the page starts it all over.
 */

const WORDS =
  "Keep your eyes right here. One word at a time. So far you have read what I did and where I did it. All of that was on the screen. The good part never is. It happens behind your eyes. I can create a cube. I can deliver it to your screen. But it takes you to light it up. Don't look away now. Almost. Three. Two. One.".split(" ");
const STARTS = 600; // milliseconds before the first word
const GLOWS = 6500; // and for the grey cube, before anything is said about it

type State = "idle" | "stare" | "grey" | "end";

const LINK = "underline-offset-6 outline-offset-4 outline-[#1b2330] hover:underline focus-visible:outline-2";
const k = (n: number) => `calc(var(--k) * ${n})`;
/** Something of the logo's size, in the middle, where the cube has come to rest (flow.ts). */
const THERE = "absolute top-[46%] left-1/2 h-[46dvh] -translate-x-1/2 -translate-y-1/2";

export default function Finale({ on }: { on: boolean }) {
  const [state, setState] = useState<State>("idle");
  const [word, setWord] = useState("");
  const timer = useRef(0);
  const signRef = useRef<SVGSVGElement>(null);
  const go = useGo();
  const watching = state === "stare" || state === "grey";
  if (!on && state !== "idle") {
    setState("idle");
    setWord("");
  }

  useEffect(() => () => window.clearTimeout(timer.current), [on]);
  useEffect(() => flow.veil(state !== "idle"), [state]);

  const play = () => {
    if (!on || watching) return;
    window.clearTimeout(timer.current);
    setWord("");
    setState("stare");
    let i = 0;
    const next = () => {
      const word = WORDS[i++];
      setWord(word ?? "");
      if (word) {
        timer.current = window.setTimeout(next, 270 + word.length * 13 + (word.endsWith(".") ? 280 : 0));
        return;
      }
      setState("grey");
      timer.current = window.setTimeout(() => setState("end"), GLOWS);
    };
    timer.current = window.setTimeout(next, STARTS);
  };

  // It blinks like an eye: once, and then twice.
  useEffect(() => {
    if (!on || state !== "idle" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [open, shut] = ["scaleY(1)", "scaleY(.05)"];
    const blink = signRef.current!.animate(
      { transform: [open, open, shut, open, open, shut, open, shut, open, open], offset: [0, 0.4, 0.42, 0.445, 0.76, 0.78, 0.805, 0.825, 0.85, 1] },
      { duration: 3600, iterations: Infinity, easing: "ease" },
    );
    return () => blink.cancel();
  }, [on, state]);

  return (
    <section
      aria-label="One more thing"
      // It lies over the whole page, so only what is in it takes clicks.
      className={`pointer-events-none fixed top-0 left-0 z-25 h-dvh w-screen text-center font-sans text-[#1b2330] transition-opacity duration-250 ease-out ${on ? "" : "opacity-0"}`}
      // Whoever gets here with the keyboard has to see it.
      onFocus={() => on || window.scrollTo(0, document.documentElement.scrollHeight)}
    >
      <img
        src="/logo.svg"
        alt=""
        className={`${THERE} w-auto max-w-none`}
        style={{
          filter: state === "grey" || state === "end" ? "grayscale(1) brightness(1.06)" : "invert(1) saturate(1.3)",
          clipPath: state === "idle" ? "circle(0)" : "circle(75%)",
          transition: state === "stare" ? "clip-path .5s cubic-bezier(.4, 0, .2, 1)" : "none",
        }}
      />
      <b
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[46%] -translate-y-1/2 leading-[1.4] tracking-[-.01em] text-white"
        style={{ fontSize: k(26), textShadow: "0 0 8px #003a6b" }}
      >
        {word || (state !== "idle" && <i className={`inline-block size-[9px] rounded-full ${state === "stare" ? "bg-white" : "bg-[#1b2330]"}`} />)}
      </b>
      <button
        type="button"
        aria-label="Play, about half a minute"
        onClick={play}
        className={`group ${THERE} ${on ? "pointer-events-auto" : ""} grid w-[40dvh] cursor-pointer place-items-center rounded-full outline-offset-4 outline-[#1b2330] focus-visible:outline-2`}
      >
        <svg
          ref={signRef}
          aria-hidden
          viewBox="0 0 40 46"
          className={`overflow-visible transition-[opacity,scale] duration-150 group-hover:scale-114 ${state === "idle" ? "" : "opacity-0"}`}
          style={{ width: k(46), marginLeft: k(9) }}
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={7}
          strokeLinejoin="round"
        >
          <path d="M5 5L36 23L5 41Z" />
        </svg>
      </button>
      <p className={`absolute inset-x-0 top-[76%] font-medium tracking-[-.02em] transition-opacity duration-400 ${state === "idle" ? "" : "opacity-0"}`} style={{ fontSize: k(30) }}>
        Got half a minute? Look into the cube.
      </p>
      <p
        role="status"
        className={`absolute inset-x-0 top-[76%] font-medium tracking-[-.02em] transition-opacity duration-400 ${state === "end" ? "" : "opacity-0"}`}
        style={{ fontSize: k(30) }}
      >
        {state === "end" && "That cube is grey. The colour was you."}
      </p>
      <nav
        aria-label="More"
        inert={watching}
        className={`absolute top-[87%] left-1/2 flex -translate-x-1/2 transition-opacity duration-400 ${on ? "pointer-events-auto" : ""} ${watching ? "opacity-0" : ""}`}
        style={{ gap: k(44), fontSize: k(20) }}
      >
        <a href={HOME} onClick={(e) => go(e, HOME)} className={LINK}>
          Work
        </a>
        {MENU.filter(({ away }) => away).map(({ label, href }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
            {label}
          </a>
        ))}
      </nav>
    </section>
  );
}
