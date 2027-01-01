"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ComponentType, type MouseEvent, type RefObject } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sound } from "@/components/sound/play";
import { preloadImage } from "@/components/stories/preload";
import { count } from "@/components/track/track";
import { isIntroPlaying, onIntroReveal, setHeroReady } from "@/lib/boot";
import type HomeStory from "./HomeStory";
import { MENU } from "./MenuBar";
import Popup, { type Opens, type Page } from "./Popup";
import { busy, calm } from "./calm";
import { leave } from "./leave";
import type { Menu } from "./menu";
import { WORK } from "./work";
import { createMotion, type Hit, type Motion, type Room } from "./motion";
import { LETTERING } from "./lettering";
import { letteringOutline, roundedBox } from "./outlines";
import { HOME } from "./pages";
import { BIGGEST, createSize } from "./size";
import { onPhone, u, unit, usePhone } from "./units";
import s from "./home.module.css";
import type { Blocks } from "./blocks";
import type { Cube } from "./cube";
import type { Debris } from "./debris";
import type { Skin } from "./skin";

/*
 * Home as one screen: the menu (MenuBar.tsx), the name standing behind three case study blocks, and the logo
 * cube drifting between them. The cube bounces off everything. At rest the name is only a shade
 * off the page; when the cube hits it, all of it at once springs up a size and swells into the next of
 * four materials, silver foil first, and a little later it goes back. Hit again while it is full, it
 * breaks the way that material does: what is left of it comes down on both sides of the blocks, and the
 * next material swells up in its place. A menu item that is hit turns into a pill of one of those
 * materials for a while, or as long as it is pointed at. The blocks are solid and the cube never changes them; what they show moves
 * only when one of them is pointed at. One with a film opens when it is clicked (Popup.tsx), and until
 * it is closed again nothing else on the page moves, draws or loads.
 *
 * The menu keeps to the top and the blocks to the bottom, so a taller window only gives the cube more
 * room. From here to About and back the page stays, and only stands still meanwhile (about-cube/Stage.tsx).
 *
 * On a phone one block at a time stands in the middle, and the ball goes to the one that is swiped there. A tap opens its
 * story (HomeStory.tsx) instead of the film. The name wobbles there when it is hit again, and doesn't break. Where everything
 * is, on both, stands in home.module.css.
 */

export const CUBE = 53; // half the cube, side to side
export const START = { x: 159, y: 282 }; // where it sets off from, from the right and the top
const CHANGED_FOR = 3.6; // seconds before something that was hit goes back
const SETTLED = 0.9; // seconds before a hit on the changed name can pop it; until then it only wobbles

const REST = "#efece6"; // the name at rest
const SILVER = "#aeb4bc"; // and hit, if the materials can't be drawn

/** What whoever leads from here to About and back needs to know and do (about-cube/flow.ts). */
export type Home = {
  /** Where its cube is and how it is turned. Null until there is one. */
  cube: () => { x: number; y: number; half: number; turn: Motion["turn"] } | null;
  /** Whether it shows that itself, or another one stands in for it. */
  own: (on: boolean) => void;
  /** Everything goes on from where it was. */
  run: () => void;
  rest: () => void;
};

type Props = {
  menu: RefObject<Menu | null>;
  onReady: (home: Home | null) => void;
  /** All that it shows at first is there. What is only needed later waits for what this returns. */
  onLoaded: () => Promise<unknown>;
  /** Nobody is here yet: it gets ready, and stands still. */
  asleep: boolean;
};
// Whoever comes to the home page first waits for the cube. So it is on its way while the page is still waking up.
if (typeof window !== "undefined" && window.location.pathname === HOME) import("./cube").catch(() => {});

/** What it takes to open a block's story. */
type Told = { Shown: ComponentType<ComponentProps<typeof HomeStory>>; stories: ComponentProps<typeof HomeStory>["stories"] };

export default function CubeHome({ menu, onReady, onLoaded, asleep }: Props) {
  const stageRef = useRef<HTMLElement>(null);
  const nameRef = useRef<SVGSVGElement>(null);
  const skinRef = useRef<HTMLCanvasElement>(null);
  const debrisRef = useRef<HTMLCanvasElement>(null);
  const blocksRef = useRef<HTMLCanvasElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const pointAt = useRef<(i: number) => void>(() => {});
  const popups = useRef<(Opens | null)[]>([]);
  const page = useRef<Page>({ stop: () => {}, lift: () => null, go: () => {}, loaded: Promise.resolve() });
  const started = useRef({ asleep, onReady, onLoaded }); // as it was when the page came up
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false); // no WebGL: the drawn logo stands in, still
  const phone = usePhone();
  const told = useRef<Promise<Told>[]>([]);
  const [open, setOpen] = useState<(Told & { block: HTMLElement }) | null>(null); // the story that is

  const load = (i: number) =>
    (told.current[i] ??= Promise.all([import("./HomeStory"), WORK[i].story!()]).then(([{ default: Shown }, story]) => {
      story.slides[0].preload?.forEach(preloadImage);
      return { Shown, stories: [story] };
    }));

  // On a phone the second block is in the middle from the start.
  useLayoutEffect(() => {
    const row = rowRef.current!;
    row.scrollLeft = (row.scrollWidth - row.clientWidth) / 2;
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const name = nameRef.current;
    const skinCanvas = skinRef.current;
    const debrisCanvas = debrisRef.current;
    const blocksCanvas = blocksRef.current;
    const canvas = canvasRef.current;
    const row = rowRef.current;
    const bar = menu.current;
    if (!stage || !name || !skinCanvas || !debrisCanvas || !blocksCanvas || !canvas || !row || !bar) return;
    const { asleep, onReady, onLoaded } = started.current;

    const things = new Map<string, HTMLElement | SVGElement>();
    stage.querySelectorAll<HTMLElement | SVGElement>("[data-solid]").forEach((el) => things.set(el.dataset.solid!, el));

    const tucked = (i: number) => onPhone() && MENU[i].tucked; // behind the burger, where the cube can't hit it
    let nameBox = { left: 0, top: 0, width: 1, height: 1 }; // at its own size
    let blockBoxes = [nameBox]; // where they are among each other: on a phone the canvas is swiped along with them
    let corner = 0; // how round they are
    const measure = (): Room => {
      const frame = stage.getBoundingClientRect();
      const boxOf = (el: Element) => {
        const b = el.getBoundingClientRect();
        return { left: b.left - frame.left, top: b.top - frame.top, width: b.width, height: b.height };
      };
      nameBox = boxOf(name);
      const from = boxOf(row);
      const boxes = WORK.map((_, i) => boxOf(things.get(`block-${i}`)!));
      blockBoxes = boxes.map((b) => ({ ...b, left: b.left - from.left + row.scrollLeft, top: b.top - from.top }));
      corner = parseFloat(getComputedStyle(things.get("block-0")!).borderTopLeftRadius);
      // On a phone they are one long floor to the cube, wherever they have been swiped to.
      const floor = onPhone() ? [{ ...boxes[0], left: -frame.width, width: frame.width * 3 }] : boxes;
      const blocks = floor.map((box, i) => roundedBox(`block-${i}`, false, box, corner));
      const letters = letteringOutline("name", nameBox, Math.min(...blocks.map((o) => o.top)) + 1);
      const items = bar.measure().flatMap((box, i) => (tucked(i) ? [] : roundedBox(`menu-${i}`, true, box, Infinity)));
      items.push(roundedBox("button", false, bar.button(), Infinity));
      return { width: frame.width, height: frame.height, unit: unit(), half: CUBE * unit(), obstacles: [...items, ...letters, ...blocks] };
    };

    // ─── What a hit does ───
    let clock = 0;
    let skin: Skin | null = null; // what the name turns into
    let debris: Debris | null = null; // and what is left of it when that bursts
    let blocks: Blocks | null = null; // what the case study blocks show
    let pointed = onPhone() ? 1 : -1; // the one of them that is pointed at, or that is in the middle
    const itemOf = (id: string) => Number(id.slice(5));
    const size = createSize();
    // A place on the stage as one on the lettering, in its own units, and how many of those go to a
    // pixel, with the name as big as it is right now.
    const onName = (x: number, y: number) => {
      const units = LETTERING.width / (nameBox.width * size.at(clock));
      return {
        x: LETTERING.width / 2 + (x - nameBox.left - nameBox.width / 2) * units,
        y: LETTERING.height / 2 + (y - nameBox.top - nameBox.height / 2) * units,
        units,
      };
    };
    let goesBack = Infinity; // when the name does, if it has changed
    let breaking: { hit: Hit; when: number } | null = null; // the name is about to burst from this hit
    const burst = (hit: Hit) => {
      breaking = null;
      const middle = { x: nameBox.left + nameBox.width / 2, y: nameBox.top + nameBox.height / 2, pixels: 1 / onName(0, 0).units };
      if (!skin?.falls || !debris?.pop(skin.falls, hit, middle, clock)) return;
      sound.breaks(skin.on, hit.force);
      skin.burst(hit.x, hit.y, clock, size.at(clock));
      size.burst(clock);
    };
    const onHit = (id: string, hit: Hit) => {
      if (id.startsWith("menu")) return bar.change(itemOf(id), CHANGED_FOR, hit);
      const el = things.get(id);
      if (!el || id.startsWith("block")) return; // the walls, the blocks and the round button just take it
      goesBack = clock + CHANGED_FOR; // counted from the last time it was hit
      const caught = size.air(clock) > 0; // on its way back: then it swells up again as what it was
      const full = !size.hit(clock);
      if (skin && (full || caught || skin.next())) {
        const { x, y } = onName(hit.x, hit.y);
        const there = { ...hit, x, y };
        const ripe = full && skin.falls && size.since(clock) > SETTLED && debris?.has(skin.falls);
        if (ripe && !skin.holds) return burst(there);
        sound.touch(skin.on, hit.force);
        if (ripe) {
          if (!breaking) skin.shake(clock);
          breaking ??= { hit: there, when: clock + skin.holds };
        } else if (full) skin.knock(there, clock);
      } else {
        el.style.setProperty("--tone", SILVER);
        el.dataset.hit = "";
      }
    };
    const goBack = () => {
      if (goesBack > clock) return;
      goesBack = Infinity;
      delete things.get("name")!.dataset.hit;
      size.release(clock);
    };

    // ─── The cube ───
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let motion: Motion | null = null;
    let cube: Cube | null = null;
    let raf = 0;
    let last = 0;
    let pace = 1; // of time, which sets in gently after a stop
    let gone = false;
    let unsubscribe = () => {};
    let stopped = asleep; // a block is open, or we are on About
    // Under the page loader everything loads at once. Behind About it has to be done bit by bit, or it would be noticed.
    let loaded = () => {};
    page.current.loaded = asleep ? new Promise((resolve) => (loaded = resolve)) : Promise.resolve();
    let own = !asleep; // it shows its cube itself
    const cubeBox = canvas.parentElement!;
    if (asleep) cubeBox.style.visibility = "hidden";

    let shownAt = 0; // the size the lettering underneath was last drawn at
    let hiding = false;
    const draw = () => {
      if (!motion) return;
      if (own) cube?.draw(motion.x, motion.y, motion.turn);
      const big = size.at(clock);
      if (big !== shownAt) {
        const [x, y] = [(LETTERING.width / 2) * (1 - big), (LETTERING.height / 2) * (1 - big)];
        things.get("name")!.setAttribute("transform", `matrix(${big} 0 0 ${big} ${x} ${y})`);
        shownAt = big;
      }
      // Under a full name the lettering itself would only show when that is shaken.
      const covered = skin !== null && !skin.leaving && size.air(clock) > 0.995;
      if (covered !== hiding) things.get("name")!.style.visibility = (hiding = covered) ? "hidden" : "";
      const { x, y, units } = onName(motion.x, motion.y);
      skin?.draw(clock, size.air(clock), big, { x, y, half: CUBE * motion.unit * units, turn: motion.turn });
      const seen = { x: motion.x, y: motion.y, half: CUBE * motion.unit, turn: motion.turn };
      debris?.draw(seen);
      bar.draw(seen);
      blocks?.draw();
    };
    const advance = (dt: number) => {
      if (!motion) return;
      clock += dt;
      if (breaking && clock >= breaking.when) burst(breaking.hit);
      goBack();
      bar.step(dt);
      // The cube meets everything where it is about to be drawn, as big and as full as it is.
      motion.grow("name", size.at(clock), ((skin?.swell ?? 0) * size.air(clock)) / onName(0, 0).units);
      for (let i = 0; i < bar.boxes.length; i++) {
        const { size, swell } = bar.grown(i);
        motion.grow(`menu-${i}`, size, swell);
      }
      motion.step(dt);
      debris?.step(clock, dt, { x: motion.x, y: motion.y, half: CUBE * motion.unit });
      blocks?.step(dt);
      draw();
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 1 / 20);
      last = now;
      pace = Math.min(pace + dt / 0.6, 1);
      if (dt > 0) advance(dt * pace * pace);
    };
    const setOff = () => {
      if (stopped || still || !motion) return;
      last = performance.now();
      bar.lead(true, () => (skin && size.air(clock) > 0 ? skin.on : -1));
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };
    const rest = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      motion?.pointer(null);
    };
    const run = () => {
      stopped = false;
      pace = 0;
      setOff();
    };
    page.current = {
      loaded: page.current.loaded,
      stop() {
        if (stopped) return;
        rest();
        busy("a film", true);
      },
      lift: (i, ball, block) => blocks?.lift(i, ball, block) ?? null,
      go() {
        blocks?.putBack();
        run();
        busy("a film", false);
      },
    };
    const home: Home = {
      cube: () => motion && { x: motion.x, y: motion.y, half: CUBE * motion.unit, turn: motion.turn },
      own(on) {
        own = on;
        if (on) draw();
        cubeBox.style.visibility = on ? "" : "hidden";
      },
      run,
      rest() {
        for (const popup of popups.current) popup?.shut();
        rest();
        bar.lead(false);
      },
    };

    const fitDebris = (room: Room) => debris?.resize({ ...room, blocks: room.obstacles.filter((o) => o.id.startsWith("block")) });
    const fit = () => {
      if (!motion || !cube) return;
      const room = measure();
      fitDebris(room);
      motion.resize(room);
      cube.resize(room.half);
      skin?.resize(nameBox, BIGGEST);
      blocks?.resize(blockBoxes, corner);
      onSwipe(); // a phone that is turned may have another one in the middle
      draw();
    };
    const resized = new ResizeObserver(fit);

    const at = (e: PointerEvent) => {
      const frame = stage.getBoundingClientRect();
      return { x: e.clientX - frame.left, y: e.clientY - frame.top };
    };
    const onMove = (e: PointerEvent) => !stopped && motion?.pointer(at(e));
    const onDown = (e: PointerEvent) => {
      if (stopped || e.pointerType === "mouse") return;
      motion?.lift();
      motion?.pointer(at(e));
    };
    const onSwipe = () => {
      if (!onPhone() || !blockBoxes[1]) return;
      const i = Math.round(row.scrollLeft / (blockBoxes[1].left - blockBoxes[0].left));
      if (i !== pointed) pointAt.current(i);
    };
    const onLeave = () => motion?.pointer(null);
    const onUp = (e: PointerEvent) => e.pointerType !== "mouse" && onLeave();
    let item = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === "h") {
        const x = nameBox.left + nameBox.width * (0.05 + 0.9 * Math.random());
        onHit("name", { force: 0.8, x, y: nameBox.top + nameBox.height * 0.4, nx: 0, ny: -1 });
      } else if (key === "m") {
        const { left, top, width, height } = bar.boxes[item];
        onHit(`menu-${item}`, { force: 0.8, x: left + width / 2, y: top + height, nx: 0, ny: 1 });
        do item = (item + 1) % bar.boxes.length;
        while (tucked(item));
      }
    };

    // three.js loads after the page has painted; the menu's widths need its font.
    Promise.all([import("./cube"), document.fonts.ready]).then(async ([{ createCube }]) => {
      if (gone) return;
      const made = await createCube(canvas).catch(() => null);
      if (gone) return made?.dispose();
      if (!made) {
        setFlat(true);
        setHeroReady(true);
        onReady(home);
        onLoaded();
        return;
      }
      cube = made;
      const room = measure();
      // It sets off for the far end of the name, so the first hit comes within a few seconds in any window.
      const x = room.width - START.x * room.unit;
      const y = START.y * room.unit;
      const angle = Math.atan2(nameBox.top + nameBox.height * 0.24 - y, nameBox.left + nameBox.width * 0.985 - x);
      motion = createMotion(room, { x, y, angle }, onHit);
      cube.resize(room.half);
      cube.draw(x, y, motion.turn); // even if nobody is here yet, because the first time takes longest
      draw();
      setHeroReady(true);
      resized.observe(stage);
      onReady(home);

      // The blocks show a picture of themselves until this is there, or if it can't be.
      import("./blocks")
        .then(async ({ createBlocks }) => {
          if (gone) return;
          blocks = createBlocks(blocksCanvas);
          await blocks.ready;
          if (gone || !blocks) return;
          blocks.point(pointed);
          if (still || onPhone()) blocks.skip();
          blocks.resize(blockBoxes, corner);
          blocks.draw();
          stage.dataset.live = "";
        })
        .catch(lostBlocks);

      // The materials come after the cube is up. Until they do, or if they can't, a hit just turns the name plain silver.
      import("./skin")
        .then(async ({ createSkin }) => {
          if (gone) return;
          skin = createSkin(skinCanvas, REST);
          skin.resize(nameBox, BIGGEST);
          await (still ? skin.all : skin.first); // standing still it is always the first of them, the foil
        })
        .catch(() => {
          skin?.dispose();
          skin = null;
        })
        .then(() => {
          if (gone) return;
          if (still) {
            // Nothing will ever hit it, so it stands changed.
            onHit("name", { force: 1, x: nameBox.left + nameBox.width / 2, y: nameBox.top + nameBox.height / 2, nx: 0, ny: -1 });
            clock += CHANGED_FOR;
          }
          draw();
          return skin?.all;
        })
        .then(calm)
        // The menu has a canvas of its own, behind its labels.
        .then(() => (gone || still || !skin ? undefined : bar.load()))
        .then(calm)
        .then(() => (gone ? undefined : onLoaded()))
        .then(async () => {
          if (gone) return;
          if (onPhone()) return void WORK.forEach(({ story }, i) => story && load(i).catch(() => {}));
          // Bursting needs a canvas of its own, over the whole stage. Without it the name only wobbles.
          const { createDebris } = await import("./debris");
          if (gone || still || !skin) return;
          debris = createDebris(debrisCanvas, calm);
          fitDebris(measure());
          await debris.ready;
        })
        .catch(() => {
          debris?.dispose();
          debris = null;
        })
        .then(loaded)
        .then(() => (gone ? undefined : sound.load()));
      if (still) return;

      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      // While the page loader is up the cube waits, or its first hits would go unseen.
      if (isIntroPlaying()) unsubscribe = onIntroReveal(setOff);
      else setOff();

      // Dev-only: H hits the name and M the next item of the menu, without waiting for the cube, and the page
      // can be held still and stepped through by hand, to check exact moments.
      if (process.env.NODE_ENV !== "production") {
        window.addEventListener("keydown", onKey);
        (window as unknown as Record<string, unknown>).__cube = {
          hold: () => cancelAnimationFrame(raf),
          step: advance,
          hit: onHit,
          motion,
          room: measure,
          get skin() {
            return skin;
          },
          get debris() {
            return debris;
          },
          get pills() {
            return bar.pills;
          },
          get blocks() {
            return blocks;
          },
          get size() {
            return size.at(clock);
          },
          get clock() {
            return clock;
          },
        };
      }
    });

    pointAt.current = (i) => {
      pointed = i;
      blocks?.point(i);
      if (!still) return;
      blocks?.skip();
      blocks?.draw();
    };

    const lost = () => (skin = null);
    const lostBlocks = () => {
      delete stage.dataset.live;
      blocks?.dispose();
      blocks = null;
    };
    const lostDebris = () => {
      debris = null;
      debrisCanvas.style.display = "none";
    };
    blocksCanvas.addEventListener("webglcontextlost", lostBlocks);
    skinCanvas.addEventListener("webglcontextlost", lost);
    debrisCanvas.addEventListener("webglcontextlost", lostDebris);
    row.addEventListener("scroll", onSwipe, { passive: true });

    return () => {
      gone = true;
      onReady(null);
      bar.lead(false);
      busy("a film", false);
      unsubscribe();
      setHeroReady(false);
      cancelAnimationFrame(raf);
      resized.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", onKey);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      blocksCanvas.removeEventListener("webglcontextlost", lostBlocks);
      skinCanvas.removeEventListener("webglcontextlost", lost);
      debrisCanvas.removeEventListener("webglcontextlost", lostDebris);
      row.removeEventListener("scroll", onSwipe);
      cube?.dispose();
      skin?.dispose();
      debris?.dispose();
      blocks?.dispose();
    };
  }, [menu]);

  /** On to another page of the site. With ctrl and the like it is left to the browser, which opens it somewhere else. */
  const plain = (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return false;
    e.preventDefault();
    return true;
  };
  const onLeave = (to: string) => (e: MouseEvent) => {
    if (!plain(e)) return;
    page.current.stop();
    leave(to, router.push, () => stageRef.current?.querySelector("dialog[open]") || page.current.go());
  };
  /** A block opens: into its story or its film, or it leads to its page. */
  const onOpen = (i: number, href: string) => async (e: MouseEvent<HTMLElement>) => {
    const block = e.currentTarget;
    count(`/home/pressed/${WORK[i].name}`);
    if (onPhone() && WORK[i].story) {
      if (!plain(e)) return;
      const it = await load(i).catch(() => null);
      if (!it) return window.location.reload(); // the connection was gone, and a page doesn't ask for the same file twice
      page.current.stop();
      setOpen({ ...it, block });
    } else if (WORK[i].film && !onPhone()) {
      if (plain(e)) popups.current[i]?.open();
    } else onLeave(href)(e);
  };
  /** On a phone only the one in the middle opens. Any other comes there first. */
  const toMiddle = (e: MouseEvent) => {
    const block = (e.target as Element).closest("[data-solid]");
    if (!block || !onPhone()) return;
    const { left, width } = block.getBoundingClientRect();
    const off = left + width / 2 - window.innerWidth / 2;
    if (Math.abs(off) < width / 2) return;
    e.preventDefault();
    e.stopPropagation();
    rowRef.current!.scrollBy({ left: off, behavior: "smooth" });
  };

  return (
    <main ref={stageRef} className={`relative isolate h-dvh w-full overflow-hidden bg-white text-[#1b2330] ${s.stage}`}>
      <h1 aria-label={LETTERING.name} className={s.name}>
        <svg ref={nameRef} aria-hidden viewBox={`0 0 ${LETTERING.width} ${LETTERING.height}`} className="block h-auto w-full overflow-visible">
          <path
            d={LETTERING.d}
            fillRule="evenodd"
            data-solid="name"
            data-hit={flat ? "" : undefined}
            className="fill-(--rest) transition-[fill] duration-300 ease-out data-hit:fill-(--tone)"
            style={{ ["--rest" as string]: REST, ["--tone" as string]: SILVER }}
          />
        </svg>
      </h1>
      <canvas ref={skinRef} aria-hidden className="pointer-events-none absolute top-0 left-0" />
      <canvas ref={debrisRef} aria-hidden className="pointer-events-none absolute top-0 left-0" style={{ display: "none" }} />

      <div ref={rowRef} className={s.row} onClickCapture={toMiddle}>
        {WORK.map(({ name, href, film, story }, i) => {
          const onPoint = () => {
            if (onPhone()) return;
            pointAt.current(i);
            popups.current.forEach((popup, n) => (n === i ? popup?.load() : popup?.drop())); // the film is there by the time it is wanted
          };
          const onPass = () => {
            pointAt.current(-1);
            popups.current[i]?.drop(); // unless it has been opened
          };
          const shared = {
            "data-solid": `block-${i}`,
            className: `${s.block} outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#1b2330]`,
            style: { ["--place" as string]: i },
            onPointerEnter: onPoint,
            onPointerLeave: (e: { pointerType: string }) => e.pointerType === "mouse" && onPass(),
            onFocus: onPoint,
            onBlur: () => onPhone() || onPass(),
          };
          const label = <span className={s.label}>{name}</span>;
          return href ? (
            <Link key={name} href={href} aria-haspopup={(phone ? story : film) && "dialog"} onClick={onOpen(i, href)} {...shared}>
              {label}
            </Link>
          ) : (
            <div key={name} {...shared}>
              {label}
            </div>
          );
        })}
        <canvas ref={blocksRef} aria-hidden className="pointer-events-none absolute top-0 left-0" />
      </div>

      <div className="pointer-events-none absolute inset-0 z-20">
        <canvas ref={canvasRef} aria-hidden className={`absolute top-0 left-0 ${flat ? "hidden" : ""}`} />
        {flat && <img src="/logo.svg" alt="" className="absolute max-w-none" style={{ right: u(START.x - CUBE * 1.371), top: u(START.y - CUBE * 1.558), height: u(CUBE * 3.116) }} />}
      </div>

      <p className={s.note}>Best viewed on desktop.</p>

      {WORK.map(
        ({ name, href, film }, i) =>
          phone === false &&
          href &&
          film && (
            <Popup
              key={name}
              ref={(popup) => {
                popups.current[i] = popup;
              }}
              {...{ name, href, film, page }}
              place={i}
              onLeave={(e) => {
                count(`/home/read-full-case-study/${name}`);
                onLeave(href)(e);
              }}
            />
          ),
      )}
      {open && (
        <open.Shown
          stories={open.stories}
          block={open.block}
          onClose={() => {
            setOpen(null);
            page.current.go();
          }}
        />
      )}
    </main>
  );
}
