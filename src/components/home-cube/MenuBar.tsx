"use client";

import { useEffect, useImperativeHandle, useRef, type FocusEvent, type MouseEvent, type PointerEvent, type Ref } from "react";
import Link from "next/link";
import { createMenu, type Menu } from "./menu";
import { px, u } from "./units";

export const MENU = [
  { label: "About", href: "/about" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/harshapeddinti/", away: true },
  { label: "Twitter", href: "https://x.com/omgsumbody", away: true },
  { label: "Resume", href: "/Harsha_Peddinti.pdf", away: true, pill: true },
];
const PLAIN = "#f0dfca"; // the pill that one always has, in the cream of the signs in the blocks

const PILL = "absolute -z-10 rounded-full transition-[opacity,background-color] duration-[900ms] ease-out data-hit:bg-(--tone) data-hit:opacity-100 data-hit:duration-0";

type Props = {
  ref: Ref<Menu | null>;
  /** The item for the page we are on. At home there is none, and what they turn into is up to the cube; elsewhere they do it as they are pointed at. */
  here?: string;
  onGo: (e: MouseEvent, to: string) => void;
};

/** The menu at the top of the home page and of About. */
export default function MenuBar({ ref, here, onGo }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const menu = useRef<Menu>(null);

  // Whoever needs it finds it in place: this comes before any effect, and before those of the page around it.
  useImperativeHandle(ref, () => {
    const items = [...boxRef.current!.querySelectorAll<HTMLElement>("[data-solid]")];
    return (menu.current = createMenu(canvasRef.current!, items, MENU.map(({ pill }) => (pill ? PLAIN : undefined))));
  }, []);
  useEffect(() => {
    const [box, controls] = [boxRef.current!, menu.current!];
    const resized = new ResizeObserver(() => controls.resize());
    resized.observe(box);
    document.fonts.ready.then(() => controls.resize());
    return () => {
      resized.disconnect();
      controls.dispose();
    };
  }, []);

  const onPoint = (i: number) => (e: PointerEvent | FocusEvent) => {
    if (!here || MENU[i].href === here || ("pointerType" in e && e.pointerType === "touch")) return;
    menu.current?.change(i, Infinity, "clientX" in e ? { force: 0.5, x: e.clientX + window.scrollX, y: e.clientY + window.scrollY, nx: 0, ny: -1 } : undefined);
  };
  const onLeave = (i: number) => () => here && MENU[i].href !== here && menu.current?.release(i);

  return (
    <div ref={boxRef} className="pointer-events-none absolute top-0 left-0 z-30 w-screen text-[#1b2330]" style={{ height: px(91) }}>
      <canvas ref={canvasRef} aria-hidden className="absolute top-0 left-0" />
      {/* Far enough apart that two full pills side by side don't touch. */}
      <nav
        aria-label="Main"
        className="absolute inset-x-0 flex items-stretch justify-center leading-none whitespace-nowrap"
        style={{ top: px(42), height: px(49), gap: `max(${u(60)}, 2.4em)`, fontSize: `clamp(14px, ${u(25)}, 34px)` }}
      >
        {MENU.map(({ label, href, away, pill }, i) => {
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
            className: "group pointer-events-auto relative isolate flex items-center rounded-full outline-none",
            style: pill ? { paddingInline: u(20) } : undefined,
            onPointerEnter: onPoint(i),
            onPointerLeave: onLeave(i),
            onFocus: (e: FocusEvent) => e.currentTarget.matches(":focus-visible") && onPoint(i)(e),
            onBlur: onLeave(i),
          };
          return away ? (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" {...shared}>
              {body}
            </a>
          ) : (
            <Link key={label} href={href} aria-current={href === here ? "page" : undefined} onClick={(e) => onGo(e, href)} {...shared}>
              {body}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
