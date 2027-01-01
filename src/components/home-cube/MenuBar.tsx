"use client";

import { useEffect, useImperativeHandle, useRef, useState, type FocusEvent, type MouseEvent, type PointerEvent, type Ref } from "react";
import Link from "next/link";
import SoundSwitch from "@/components/sound/SoundSwitch";
import { createMenu, FOIL, type Menu } from "./menu";
import { onPhone, px, TEXT, u, unit } from "./units";

/** On a phone those that are `tucked` are behind a burger. */
export const MENU = [
  { label: "About", href: "/about" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/harshapeddinti/", away: true, tucked: true },
  { label: "Twitter", href: "https://x.com/surelyharsha", away: true, tucked: true },
  { label: "Resume", href: "/Harsha_Peddinti.pdf", away: true, pill: true },
];
const PLAIN = "#f0dfca"; // the pill that one always has, in the cream of the signs in the blocks
// The item for the page we are on is the first, and as a pill it sticks out on the left. By half of that all of them move to
// the right, so the menu as a whole stays in the middle.
const ASIDE = 13.5;

const PILL = "absolute -z-10 rounded-full transition-[opacity,background-color] duration-[900ms] ease-out data-hit:bg-(--tone) data-hit:opacity-100 data-hit:duration-0";

// Its ends can be pointed at too, also while the pill itself is a picture on the canvas.
const ENDS = "before:absolute before:inset-y-0 before:-inset-x-[calc(var(--u)*17)]";

// Under the burger, one below the other, and only there while it is open. For a finger each is as high as the way to the next.
const TUCKED =
  "max-md:absolute max-md:top-[calc(var(--nth)*var(--u)*78)] max-md:right-[calc(var(--u)*62+var(--moved))] max-md:h-full max-md:transition-[opacity,visibility] max-md:duration-150 max-md:before:absolute max-md:before:-inset-x-[1.3em] max-md:before:-inset-y-[.6em]";
const LINE = "absolute left-[calc(var(--u)*9)] h-[calc(var(--u)*2.8)] w-[calc(var(--u)*31)] rounded-full bg-current transition-[rotate,translate,scale] duration-300 ease-[cubic-bezier(.3,1.4,.5,1)]";

type Props = {
  ref: Ref<Menu | null>;
  /** The item for the page we are on, which stays changed. At home there is none. */
  here?: string;
  /** Out of sight for a while, because something on the page wants all eyes. */
  hushed?: boolean;
  onGo: (e: MouseEvent, to: string) => void;
};

/** The menu at the top of the home page and of About, where it stays as the text goes by. */
export default function MenuBar({ ref, here, hushed, onGo }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const switchRef = useRef<HTMLButtonElement>(null);
  const menu = useRef<Menu>(null);
  const [open, setOpen] = useState(false); // the burger

  // Whoever needs it finds it in place: this comes before any effect, and before those of the page around it.
  useImperativeHandle(ref, () => {
    const items = [...boxRef.current!.querySelectorAll<HTMLElement>("[data-solid]")];
    return (menu.current = createMenu(canvasRef.current!, items, MENU.map(({ pill }) => (pill ? PLAIN : undefined)), burgerRef.current!, switchRef.current!));
  }, []);
  useEffect(() => {
    const [box, controls] = [boxRef.current!, menu.current!];
    const fit = () => {
      const pixels = window.devicePixelRatio || 1;
      box.style.setProperty("--aside", `${Math.round(ASIDE * unit() * pixels) / pixels}px`); // whole ones, or the canvas would blur
      controls.resize();
    };
    const resized = new ResizeObserver(fit);
    resized.observe(box);
    document.fonts.ready.then(fit);
    return () => {
      resized.disconnect();
      controls.dispose();
    };
  }, []);

  // The burger works like a hit on what is behind it: out it comes, as pills, one right after the other.
  useEffect(() => {
    if (!open) return;
    const bar = menu.current!;
    const tucked = MENU.flatMap(({ tucked }, i) => (tucked ? [i] : []));
    const timers = tucked.map((i, nth) => window.setTimeout(() => bar.change(i, Infinity), nth * 70));
    const shut = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && shut();
    window.addEventListener("resize", shut);
    window.addEventListener("popstate", shut);
    window.addEventListener("keydown", onKey);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      tucked.forEach((i) => bar.release(i));
      window.removeEventListener("resize", shut);
      window.removeEventListener("popstate", shut);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The one for another page of ours turns into what it is there, so it can just stay that when it is clicked.
  const onPoint = (i: number) => (e: PointerEvent | FocusEvent) => {
    if (onPhone() || ("pointerType" in e && e.pointerType === "touch")) return;
    menu.current?.point(i, MENU[i].away ? undefined : FOIL);
  };
  const onLeave = (i: number) => () => menu.current?.leave(i);

  return (
    <>
      {/* Behind what comes out of the burger the page steps back. */}
      <div aria-hidden onClick={() => setOpen(false)} className={`fixed inset-0 z-29 touch-none bg-white/85 transition-opacity duration-200 md:hidden ${open ? "" : "pointer-events-none opacity-0"}`} />
      <button
        ref={burgerRef}
        type="button"
        aria-label="LinkedIn, Twitter and sound"
        aria-expanded={open}
        inert={hushed}
        onClick={() => setOpen(!open)}
        className={`fixed right-[calc(var(--u)*28)] z-30 flex cursor-pointer items-center rounded-full text-[#1b2330] outline-offset-4 outline-current transition-opacity duration-400 before:absolute before:-inset-3 focus-visible:outline-2 md:hidden ${hushed ? "opacity-0" : ""}`}
        style={{ top: px(42), width: px(49), height: px(49) }}
      >
        <span className={`${LINE} ${open ? "rotate-45" : "-translate-y-[calc(var(--u)*9.5)]"}`} />
        <span className={`${LINE} ${open ? "scale-x-0" : ""}`} />
        <span className={`${LINE} ${open ? "-rotate-45" : "translate-y-[calc(var(--u)*9.5)]"}`} />
      </button>
      <div
        ref={boxRef}
        inert={hushed}
        className={`pointer-events-none fixed top-0 left-0 z-30 w-screen text-[#1b2330] transition-[opacity,translate] duration-400 ease-out ${hushed ? "opacity-0" : ""}`}
        style={{ height: px(91), translate: here ? `var(--aside, ${u(ASIDE)})` : undefined }}
      >
        <canvas ref={canvasRef} aria-hidden className="absolute top-0 left-0" />
        {/* Far enough apart that two full pills side by side don't touch. */}
        <nav
          aria-label="Main"
          className="absolute inset-x-0 flex items-stretch justify-center leading-none whitespace-nowrap"
          style={{ top: px(42), height: px(49), gap: `max(${u(60)}, 2.4em)`, fontSize: TEXT, ["--moved" as string]: here ? "var(--aside)" : "0px" }}
        >
          {MENU.map(({ label, href, away, pill, tucked }, i) => {
            const body = (
              <>
                <span
                  aria-hidden
                  data-solid={`menu-${i}`}
                  className={`${PILL} inset-y-0 ${pill ? "bg-(--plain)" : "bg-(--tone) opacity-0"}`}
                  style={pill ? { left: 0, right: 0, ["--plain" as string]: PLAIN } : { left: u(-17), right: u(-17) }}
                />
                <span className="block">{label}</span>
                {/* For the keyboard: around the pill that it turns into. */}
                <span aria-hidden className="absolute -inset-y-1.5 hidden rounded-full border-2 border-current group-focus-visible:block" style={{ insetInline: pill ? -6 : `calc(${u(-17)} - 6px)` }} />
              </>
            );
            const shared = {
              className: `group pointer-events-auto relative isolate flex items-center rounded-full outline-none ${pill ? "" : ENDS} ${tucked ? `${TUCKED} ${open ? "" : "max-md:invisible max-md:opacity-0"}` : ""}`,
              style: pill ? { paddingInline: u(20) } : tucked ? { ["--nth" as string]: i } : undefined,
              onPointerEnter: onPoint(i),
              onPointerLeave: onLeave(i),
              onFocus: (e: FocusEvent) => e.currentTarget.matches(":focus-visible") && onPoint(i)(e),
              onBlur: onLeave(i),
            };
            return away ? (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} {...shared}>
                {body}
              </a>
            ) : (
              <Link
                key={label}
                href={href}
                aria-current={href === here ? "page" : undefined}
                onClick={(e) => {
                  setOpen(false);
                  onGo(e, href);
                }}
                {...shared}
              >
                {body}
              </Link>
            );
          })}
          <SoundSwitch ref={switchRef} open={open} />
        </nav>
      </div>
    </>
  );
}
