"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import CubeHome from "@/components/home-cube/CubeHome";
import MenuBar from "@/components/home-cube/MenuBar";
import { calm, inTurn, quiet } from "@/components/home-cube/calm";
import type { Menu } from "@/components/home-cube/menu";
import { UNIT } from "@/components/home-cube/units";
import { flow } from "./flow";

/*
 * What the home page and About have in common: the menu and the cube, which stay as one page gives way to the other. The
 * home page itself is never taken away, under About it only stands still. So nothing has to be built up again at the very
 * moment that the cube is on its way (flow.ts), whichever way it goes.
 */

export const HOME = "/home-lab";
export const ABOUT = "/about";
const FADES = 200; // milliseconds for About's text to go
const FOIL = 0; // what the item of the page we are on is made of (home-cube/skin.ts)

const Go = createContext<(e: MouseEvent, to: string) => void>(() => {});
/** What a link from one of the two pages to the other does when it is clicked. */
export const useGo = () => useContext(Go);

export default function Stage({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [first] = useState(path);
  const [page, setPage] = useState(path); // the one we are on, or on our way to
  const [home, setHome] = useState(path === HOME); // whether the home page is there

  const hostRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const menu = useRef<Menu>(null);
  const leaving = useRef(0);
  const scrolled = useRef(false); // About was, so the menu is out of sight

  useEffect(() => flow.mount(hostRef.current!, boxRef.current!, first === ABOUT), [first]);

  const go = (e: MouseEvent, to: string) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // the browser opens it somewhere else
    e.preventDefault();
    window.clearTimeout(leaving.current);
    setPage(to);
    flow.go(to === ABOUT);
    if (to === path) return; // it was only about to go
    scrolled.current = window.scrollY > 0;
    if (to === HOME) leaving.current = window.setTimeout(() => router.push(to), FADES);
    else router.push(to);
  };

  // With the browser's own buttons the page has changed already.
  useEffect(() => {
    setPage(path);
    flow.go(path === ABOUT);
  }, [path]);
  useEffect(() => {
    const onBack = () => (scrolled.current = window.scrollY > 0);
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);
  useLayoutEffect(() => {
    if (scrolled.current && path === HOME) menu.current?.appear();
    scrolled.current = false;
  }, [path]);

  // The item for About stays changed as long as we are there.
  useEffect(() => {
    if (page !== ABOUT) return;
    const bar = menu.current!;
    let gone = false;
    const change = () => {
      if (!gone) bar.change(0, Infinity, undefined, { as: FOIL });
    };
    if (bar.pills || window.matchMedia("(prefers-reduced-motion: reduce)").matches) change();
    else flow.opened.then(() => quiet(150)).then(() => inTurn(bar.load)).then(change); // before the portrait (AboutPage.tsx), which nobody sees get ready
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
    const ready = page === HOME ? calm() : flow.opened.then(() => inTurn(() => quiet(1500)));
    ready.then(() => {
      if (!gone) setHome(true);
    });
    return () => {
      gone = true;
    };
  }, [home, page]);

  return (
    <Go value={go}>
      <div ref={hostRef} className="relative overflow-x-clip bg-white" style={{ ["--u" as string]: UNIT }}>
        <MenuBar ref={menu} here={page === ABOUT ? ABOUT : undefined} onGo={go} />
        <div ref={boxRef} className="fixed top-0 left-0 h-dvh w-screen" inert={first === ABOUT} style={first === ABOUT ? { visibility: "hidden", opacity: 0 } : undefined}>
          {home && (
            <CubeHome
              menu={menu}
              asleep={page !== HOME}
              onReady={flow.home}
              onLoaded={() => {
                router.prefetch(ABOUT);
                return flow.prepare();
              }}
            />
          )}
        </div>
        <div className={page === path ? "" : "pointer-events-none opacity-0"} style={{ transition: `opacity ${FADES}ms ease-out` }}>
          {children}
        </div>
      </div>
    </Go>
  );
}
