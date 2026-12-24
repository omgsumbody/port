"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import AboutIntro from "@/components/about-v2/AboutIntro";
import { AboutExperience, AboutLately } from "@/components/about-v2/AboutSections";
import { inTurn, quiet } from "@/components/home-cube/calm";
import { isBooted } from "@/lib/boot";
import { flow } from "./flow";
import Finale from "./Finale";
import { HOME, useGo } from "./Stage";

/*
 * About: the text goes by on the left, and on the right the cube stands still and says what is there: CREATE for how it
 * began, DELIVER for the work, INSPIRE for what goes on lately. After the last of them it closes and goes to the middle
 * (Finale.tsx).
 */

// The cube stands in the middle of what the column leaves free. flow.ts has the same numbers.
const SHEET: CSSProperties = {
  ["--k" as string]: "min(100vw / 1440, 100dvh / 684)",
  ["--type" as string]: "clamp(15px, var(--k) * 15, 24px)",
  ["--left" as string]: "calc(var(--k) * 64)",
  ["--column" as string]: "min(var(--type) * 40.8, 54vw)",
  ["--free" as string]: "calc(100vw - var(--left) - var(--column))",
  ["--cube" as string]: "min(64dvh, var(--free) * .8)",
};
const PART = "flex min-h-dvh flex-col justify-center";
const STAND_IN = "pointer-events-none in-data-drawn:invisible";

/** What nobody waits for comes after the cube, and not while they scroll. */
const later = (work: () => Promise<void>) => flow.opened.then(() => quiet(300)).then(() => inTurn(work));

export default function AboutPage({ change }: { change?: { what: string; when: string } }) {
  const [arrives] = useState(isBooted); // from another page, so it comes in gently, and the cube by itself
  const [end, setEnd] = useState(false);
  const pageRef = useRef<HTMLElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const go = useGo();

  useEffect(() => {
    const column = columnRef.current!;
    let tops: number[] = [];
    const measure = () => {
      tops = [...column.querySelectorAll("[data-turns]")].map((part) => part.getBoundingClientRect().top + window.scrollY);
      flow.kick();
    };
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(column);
    flow.sheet({ tops: () => tops, end: setEnd, drawn: () => pageRef.current?.setAttribute("data-drawn", "") });
    return () => {
      resized.disconnect();
      flow.sheet(null);
    };
  }, []);
  // Before anything of it is painted, or it would flash up once.
  useLayoutEffect(() => {
    if (arrives) pageRef.current!.animate({ opacity: [0, 1] }, { duration: 400, delay: 120, easing: "ease-out", fill: "backwards" });
  }, [arrives]);

  return (
    <main ref={pageRef} data-drawn={arrives ? "" : undefined} className="relative font-ui leading-[1.6] text-[#2e3a4a]" style={{ ...SHEET, fontSize: "var(--type)" }}>
      <a
        href={HOME}
        onClick={(e) => go(e, HOME)}
        aria-label="Harsha Peddinti, home"
        className="absolute z-10 block rounded-[.25em] outline-offset-4 outline-[#1b2330] transition-transform duration-250 ease-[cubic-bezier(.3,1.7,.5,1)] hover:scale-112 hover:-rotate-8 focus-visible:outline-2 motion-reduce:transition-none"
        style={{ left: "var(--left)", top: "calc(var(--u) * 32)" }}
      >
        <img src="/logo.svg" alt="" width={110} height={125} className="w-auto max-w-none" style={{ height: "calc(var(--u) * 69)" }} />
      </a>
      {/* The logo stands in for the cube until that is there: beside the text, and at the end in the middle. */}
      <div className={`absolute top-0 right-0 bottom-[140dvh] flex w-(--free) items-start justify-center ${STAND_IN}`}>
        <img src="/logo.svg" alt="" className="sticky w-auto max-w-none" style={{ top: "calc(52dvh - var(--cube) * .43365)", height: "calc(var(--cube) * .8673)" }} />
      </div>

      <div ref={columnRef} style={{ width: "var(--column)", marginLeft: "var(--left)" }}>
        <section className={PART} style={{ paddingBlock: "calc(var(--u) * 150) calc(var(--k) * 40)" }}>
          <AboutIntro later={later} />
        </section>
        <section data-turns className={PART}>
          <AboutExperience />
        </section>
        <section data-turns className={PART}>
          <AboutLately change={change} />
        </section>
        <div data-turns className="h-[140dvh]">
          <img src="/logo.svg" alt="" className={`absolute bottom-[31dvh] left-1/2 h-[46dvh] w-auto max-w-none -translate-x-1/2 ${STAND_IN}`} />
        </div>
      </div>
      <Finale on={end} />
    </main>
  );
}
