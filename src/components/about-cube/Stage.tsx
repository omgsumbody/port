"use client";

import { createContext, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import CubeHome from "@/components/home-cube/CubeHome";
import MenuBar from "@/components/home-cube/MenuBar";
import { calm, heed, inTurn, quiet } from "@/components/home-cube/calm";
import { FOIL, type Menu } from "@/components/home-cube/menu";
import { ABOUT, HOME } from "@/components/home-cube/pages";
import { UNITS } from "@/components/home-cube/units";
import { sound } from "@/components/sound/play";
import { JOBS, PORTRAIT } from "./content";
import { flow } from "./flow";

/*
 * What the home page and About have in common: the menu and the cube, which stay as one page gives way to the other. The
 * home page itself is never taken away, under About it only stands still. So nothing has to be built up again at the very
 * moment that the cube is on its way (flow.ts), whichever way it goes.
 */

export { ABOUT, HOME };
const FADES = 200; // milliseconds for About's text to go

type Shared = {
  /** What a link from one of the two pages to the other does when it is clicked. */
  go: (e: MouseEvent, to: string) => void;
  /** Whether the menu and the logo are out of sight, because something on the page wants all eyes. */
  hushed: boolean;
  hush: (on: boolean) => void;
};
const Shared = createContext<Shared>({ go: () => {}, hushed: false, hush: () => {} });
export const useStage = () => useContext(Shared);

export default function Stage({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [first] = useState(path);
  const [page, setPage] = useState(path); // the one we are on, or on our way to
  const [home, setHome] = useState(path === HOME); // whether the home page is there
  const [hushed, hush] = useState(false);

  const hostRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const menu = useRef<Menu>(null);
  const leaving = useRef(0);
  const pictures = useRef<HTMLImageElement[]>([]); // About's. As long as they are kept, the browser has them at hand

  useEffect(() => flow.mount(hostRef.current!, boxRef.current!, first === ABOUT), [first]);
  useEffect(() => {
    const end = sound.begin();
    if (first === ABOUT) flow.opened.then(sound.load); // the home page has it done after everything else there
    return end;
  }, [first]);

  const go = (e: MouseEvent, to: string) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // the browser opens it somewhere else
    e.preventDefault();
    window.clearTimeout(leaving.current);
    setPage(to);
    flow.go(to === ABOUT);
    if (to === path) return; // it was only about to go
    if (to === HOME) leaving.current = window.setTimeout(() => router.push(to), FADES);
    else router.push(to);
  };

  // With the browser's own buttons the page has changed already.
  useEffect(() => {
    setPage(path);
    flow.go(path === ABOUT);
  }, [path]);

  // On About things only load while the visitor does nothing. Otherwise it would be seen in the text as that goes by.
  useEffect(() => (page === ABOUT ? heed(700) : undefined), [page]);

  // The item for About stays changed as long as we are there.
  useEffect(() => {
    if (page !== ABOUT) return;
    const bar = menu.current!;
    let gone = false;
    const change = () => {
      if (!gone) bar.change(0, Infinity, undefined, FOIL);
    };
    if (bar.pills || window.matchMedia("(prefers-reduced-motion: reduce)").matches) change();
    else flow.opened.then(() => quiet(150)).then(() => inTurn(bar.load)).then(change);
    return () => {
      gone = true;
      bar.release(0);
    };
  }, [page]);

  // If we begin with About, the home page gets ready behind it. That holds up everything for a moment, so it is left for when
  // nobody would notice; or if they want to go there already, for when the word has closed.
  useEffect(() => {
    if (home) return;
    let gone = false;
    const ready = page === HOME ? calm() : flow.opened.then(() => quiet(1500)).then(() => inTurn(calm));
    ready.then(() => {
      if (!gone) setHome(true);
    });
    return () => {
      gone = true;
    };
  }, [home, page]);

  return (
    <Shared value={{ go, hushed, hush }}>
      <div ref={hostRef} className={`relative overflow-x-clip bg-white ${UNITS}`}>
        <MenuBar ref={menu} here={page === ABOUT ? ABOUT : undefined} hushed={hushed} onGo={go} />
        <div ref={boxRef} className="fixed top-0 left-0 h-dvh w-screen" inert={first === ABOUT} style={first === ABOUT ? { visibility: "hidden", opacity: 0 } : undefined}>
          {home && (
            <CubeHome
              menu={menu}
              asleep={page !== HOME}
              onReady={flow.home}
              onLoaded={() => {
                router.prefetch(ABOUT);
                pictures.current = [PORTRAIT, ...JOBS.map(({ logo }) => logo)].map((src) => Object.assign(new Image(), { src }));
                return flow.prepare();
              }}
            />
          )}
        </div>
        {/* On a phone About's text lies over the cube, also as it goes. */}
        <div className={page === path ? "" : "pointer-events-none opacity-0 max-md:relative max-md:z-21"} style={{ transition: `opacity ${FADES}ms ease-out` }}>
          {children}
        </div>
      </div>
    </Shared>
  );
}
