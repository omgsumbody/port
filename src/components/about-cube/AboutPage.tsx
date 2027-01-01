"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TEXT, textSize } from "@/components/home-cube/units";
import Cookies from "@/components/track/Cookies";
import { track } from "@/components/track/track";
import { isBooted } from "@/lib/boot";
import s from "./about.module.css";
import { JOBS, LATELY, PORTRAIT } from "./content";
import { flow } from "./flow";
import Finale from "./Finale";
import Lately from "./Lately";
import { BEHIND, HEAD, PUSH, WIDE, WORD } from "./measures";
import { HOME, useStage } from "./Stage";
import { play, type ToyName } from "./toys";

/*
 * About: one column of text, and the cube stands in it and says what is beside it: CREATE for how it began, DELIVER for the
 * work, INSPIRE for what goes on lately. What comes up below the cube makes room for it. After the last of them it closes and
 * goes to the middle (Finale.tsx).
 *
 * On a phone the word is as wide as the screen, and the text comes up over it.
 */

const MEASURES: CSSProperties = {
  fontSize: TEXT,
  ["--wide" as string]: `${WIDE}em`,
  ["--word-beside" as string]: `${WORD}em`,
  ["--head-beside" as string]: `${HEAD}em`,
  ["--word-behind" as string]: `${BEHIND.word}em`,
  ["--head-behind" as string]: `${BEHIND.head}em`,
  ["--push" as string]: `${PUSH}em`,
};
const STAND_IN = "pointer-events-none in-data-drawn:invisible";
const STAYS = 700; // milliseconds on a word until it has been played with
const QUIET = 140; // milliseconds without scrolling until the text takes the pointer again

/** Lines, broken where the browser would break them at this width anyway: so a word that opens up never breaks them anew. */
const lines = (...all: ReactNode[]) =>
  all.map((line, i) => [
    <span key={i} className={s.line}>
      {line}
    </span>,
    " ",
  ]);

/** A word that does something when it is pointed at. */
function Toy({ does, children }: { does: ToyName; children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => play(ref.current!, does), [does]);
  // It counts for whoever stays, and not for a pointer on its way to something else.
  const timer = useRef(0);
  const tried = () => track(`About played with ${children}`);
  const comes = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(tried, STAYS);
  };
  const goes = () => window.clearTimeout(timer.current);
  useEffect(() => goes, []);
  return (
    <span ref={ref} className={s.toy} onPointerEnter={(e) => e.pointerType === "mouse" && comes()} onPointerLeave={goes} onClick={tried}>
      <span>{children}</span>
    </span>
  );
}

/** The time where Harsha is, shown after mount so server and client agree. The words around it come with it, or they would move aside. */
function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
    const update = () => setTime(format.format(new Date()).toLowerCase());
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);
  return <span className={`tabular-nums ${time ? "" : "invisible"}`}>{time ?? "12:00 am"} in Bengaluru</span>;
}

/** The soft path on which the text makes room, `steps` whole pixels long: how far along the way each of them comes. */
function path(steps: number) {
  const when = (way: number) => ((0.5 - Math.sin(Math.asin(1 - 2 * way) / 3)) * 100).toFixed(3);
  const stops = Array.from({ length: steps }, (_, i) => {
    const at = when((i + 0.5) / steps);
    return `${(i / steps).toFixed(5)} ${at}%, ${((i + 1) / steps).toFixed(5)} ${at}%`;
  });
  return `linear(0, ${stops.join(", ")}, 1)`;
}

export default function AboutPage() {
  const [arrives] = useState(isBooted); // from another page, so it comes in gently, and the cube by itself
  const [end, setEnd] = useState(false);
  const pageRef = useRef<HTMLElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const gripRef = useRef<HTMLDivElement>(null);
  const { go, hushed } = useStage();

  // Where everything is, asked once and not while it scrolls.
  useEffect(() => {
    const page = pageRef.current!;
    let tops: number[] = [];
    const measure = () => {
      tops = [...page.querySelectorAll("[data-turns]")].map((part) => part.getBoundingClientRect().top + window.scrollY);
      const [em, pixels] = [textSize(), window.devicePixelRatio || 1];
      const steps = Math.round(PUSH * em * pixels);
      page.style.setProperty("--over", `${steps / pixels}px`);
      page.style.setProperty("--path", path(steps));
      flow.kick();
    };
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(page);
    document.fonts.ready.then(measure);
    flow.sheet({
      tops: () => tops,
      end: setEnd,
      soon: () => page.setAttribute("data-soon", ""),
      drawn: () => page.setAttribute("data-drawn", ""),
      grip: gripRef.current!,
    });
    return () => {
      resized.disconnect();
      flow.sheet(null);
    };
  }, []);

  // How far down they get is counted.
  useEffect(() => {
    const parts = [...pageRef.current!.querySelectorAll("section[aria-label]")].slice(0, 3);
    const watch = new IntersectionObserver(
      (all) => {
        for (const { isIntersecting, target } of all) if (isIntersecting) track(`About got to ${parts.indexOf(target) + 1} ${target.getAttribute("aria-label")}`);
      },
      { rootMargin: "0px 0px -50% 0px" },
    );
    for (const part of parts) watch.observe(part);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (end) track("About got to 4 The cube");
  }, [end]);

  // While the page moves, a clear pane lies over the text. To switch the pointer off on the text itself would make the browser
  // look at it anew, and it would fall a frame behind the scroll. While something is selected the pane would be in the way.
  useEffect(() => {
    const pane = paneRef.current!;
    let timer = 0;
    let moved = 0;
    const rest = () => {
      const left = QUIET - (performance.now() - moved);
      timer = left > 0 ? window.setTimeout(rest, left) : 0;
      if (!timer) pane.style.pointerEvents = "";
    };
    const onScroll = () => {
      moved = performance.now();
      if (timer || window.getSelection()?.isCollapsed === false) return;
      pane.style.pointerEvents = "auto";
      timer = window.setTimeout(rest, QUIET);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  // Before anything of it is painted, or it would flash up once.
  useLayoutEffect(() => {
    if (arrives) pageRef.current!.animate({ opacity: [0, 1] }, { duration: 400, delay: 120, easing: "ease-out", fill: "backwards" });
  }, [arrives]);

  return (
    <main ref={pageRef} data-drawn={arrives ? "" : undefined} className={s.page} style={MEASURES}>
      <Cookies hushed={hushed} />
      <div className={s.top} />
      <div aria-hidden className={s.warm}>
        <img src={JOBS[0].logo} alt="" width={200} height={200} className={s.logo} />
        {LATELY.map(
          ({ cover }) =>
            cover && (
              <span key={cover} className={s.cover}>
                <span className={s.picture} style={{ background: `url(${cover}) center / cover` }} />
              </span>
            ),
        )}
        <b>Look</b>
      </div>
      <div ref={paneRef} className={s.pane} />
      <a
        href={HOME}
        onClick={(e) => go(e, HOME)}
        aria-label="Harsha Peddinti, home"
        inert={hushed}
        className={`fixed top-[calc(var(--u)*32)] left-[calc(var(--u)*105)] z-20 block rounded-[.25em] outline-offset-4 outline-[#1b2330] transition-[scale,rotate,opacity] duration-250 ease-[cubic-bezier(.3,1.7,.5,1)] hover:scale-112 hover:-rotate-8 focus-visible:outline-2 motion-reduce:transition-none max-md:top-[calc(var(--u)*23)] max-md:left-[calc(var(--u)*17)] max-md:z-30 max-md:p-[calc(var(--u)*20)] ${hushed ? "opacity-0" : ""}`}
      >
        <img src="/logo.svg" alt="" width={110} height={125} className="h-[calc(var(--u)*69)] w-auto max-w-none max-md:h-[calc(var(--u)*47)]" />
      </a>
      {/* The logo stands in for the cube until that is there: where its word will be, and at the end in the middle. */}
      <div className={`absolute top-0 bottom-[100dvh] ${STAND_IN}`} style={{ left: "var(--stand)", width: "calc(var(--word) * .985)" }}>
        <img src="/logo.svg" alt="" className="sticky mx-auto w-auto max-w-none" style={{ top: "calc(var(--head) + var(--word) * .03)", height: "calc(var(--word) * .94)" }} />
      </div>
      <div ref={gripRef} className={s.grip} />

      <section aria-label="Story" className={s.part}>
        <div className={`${s.who} ${s.stays}`}>
          <img src={PORTRAIT} alt="" width={420} height={420} />
          <h1>Harsha Peddinti</h1>
          <p>Product designer who builds</p>
          <p>
            <LocalTime />
          </p>
        </div>
        <p className={s.moves}>
          {lines(
            "I grew up on a computer with no internet,",
            <>
              so <b>the software was the toy.</b>
            </>,
          )}
        </p>
        <p className={s.moves}>
          {lines(
            <>
              <b>
                <span className={s.before}>
                  <Toy does="slides">Slideshows</Toy>, <Toy does="fonts">fonts</Toy>,
                </span>{" "}
                <Toy does="plans">floor plans</Toy>
              </b>
              <span className={s.after}>: I pushed every tool until it ran out of</span>
            </>,
            "things to show me.",
          )}
        </p>
        <p className={s.moves}>
          {lines(
            <>
              <b>
                <Toy does="copying">Copying</Toy>
              </b>{" "}
              <span className={s.after}>is how I learnt design. In Simulacra and Simulation, Jean</span>
            </>,
            "Baudrillard follows a copy as it drifts from its source: it starts as a",
            "faithful reflection and ends with no original at all, true only to itself.",
            "My work takes the same road. It begins as imitation and ships as its",
            "own thing, and I still write the code for what I design.",
          )}
        </p>
        <p className={s.moves}>
          {lines(
            <>
              <b>
                <Toy does="instinct">Instinct</Toy>
              </b>{" "}
              <span className={s.after}>is all you have in Overwatch, which I played for LXG Chennai.</span>
            </>,
            "There is no time to think. Design under pressure is the same, and it is",
            "where I do my best work.",
          )}
        </p>
        <p className={s.moves}>
          {lines(
            <>
              <b>Online</b> since before it was a good idea, which is why I know things I
            </>,
            "have no reason to know.",
          )}
        </p>
      </section>

      <section aria-label="Work" data-turns className={s.part}>
        <p className={s.moves}>
          {lines(
            "Nine years, always joining while the product was bare bones",
            <>
              and <b>staying until people relied on it.</b>
            </>,
          )}
        </p>
        <ul className={s.moves}>
          {JOBS.map(({ company, note, role, years, logo }) => (
            <li key={company} className={s.job}>
              <img src={logo} alt="" width={200} height={200} className={s.logo} />
              <span>
                <b>{company}</b> {note && `(${note}) `}
                <span className={s.role}>{role}</span>
              </span>
              <time className="tabular-nums">{years}</time>
            </li>
          ))}
        </ul>
        <p className={`${s.apart} ${s.moves}`}>
          {lines(
            <>
              <b>The hardest part</b> was never the screens. It was getting executives,
            </>,
            "product and engineering to want the same thing.",
          )}
        </p>
      </section>

      <section aria-label="Lately" data-turns className={`${s.part} ${s.last}`}>
        <Lately />
      </section>

      <div data-turns className="relative h-dvh">
        <img src="/logo.svg" alt="" className={`absolute bottom-[31dvh] left-1/2 h-[46dvh] w-auto max-w-none -translate-x-1/2 ${STAND_IN}`} />
      </div>
      <Finale on={end} />
    </main>
  );
}
