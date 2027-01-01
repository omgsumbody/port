"use client";

import { useEffect, useImperativeHandle, useRef, type MouseEvent, type Ref, type RefObject } from "react";
import { calm } from "./calm";
import { px, u } from "./units";
import type { Film } from "./work";

/*
 * A case study block, open. It is the block itself, that many times as big: it grows up out of its place, its foot never
 * moves, and what it shows gives way to a film. The ball comes along into the corner, where it closes the block again.
 *
 * All that moves is a transform or an opacity, so the browser can do it by itself, and everything else on the page has
 * stopped by then. The film only starts once the block is open.
 */

const BIGGER = 1027 / 291; // from the blocks' foot up to as far from the top of the window

const CORNER = 20 * BIGGER;
const FRAME = 24; // around the film
const BALL = 33; // its radius in the corner, about the same middle as the corners of the block and the film

const AMBER = "radial-gradient(circle at 38% 30%, #fdc06a, #fba531 45%, #e6801c 85%)"; // the ball, if there is no picture of it

// Fast off the mark, and a long way of coming to rest. For anyone who wants less motion it is all in place at once, and fades in.
const MOVE =
  "motion-reduce:transform-none in-data-[state=open]:transform-none in-data-[state=open]:[transition:transform_.5s_cubic-bezier(.32,.72,0,1),opacity_.25s] in-data-[state=closing]:[transition:transform_.4s_cubic-bezier(.32,.72,0,1),opacity_.25s]";

const FOCUS = "outline-offset-4 outline-[#1b2330] focus-visible:outline-2";
const BUTTON = `flex items-center rounded-full transition-colors duration-200 ${FOCUS}`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The page behind. */
export type Page = {
  /** Everything stands still. */
  stop: () => void;
  /** Hand over the block, pictures of the ball and of the block without it, and say where the ball was, in CSS pixels. */
  lift: (place: number, ball: HTMLCanvasElement, block: HTMLCanvasElement) => { x: number; y: number; r: number } | null;
  /** The ball is back, and everything goes on. */
  go: () => void;
  /** When whatever comes before a rehearsal has loaded. */
  loaded: Promise<void>;
};
export type Opens = { open: () => void; load: () => void; drop: () => void; /** At once, as the page behind goes. */ shut: () => void };

type Props = {
  ref: Ref<Opens>;
  name: string;
  film: Film;
  href: string;
  place: number; // which of the three blocks it is
  page: RefObject<Page>;
  onLeave: (e: MouseEvent) => void;
};

export default function Popup({ ref, name, film, href, place, page, onLeave }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const blockRef = useRef<HTMLCanvasElement>(null);
  const ballRef = useRef<HTMLButtonElement>(null);
  const ballPictureRef = useRef<HTMLCanvasElement>(null);
  const rehearsal = useRef<Promise<void>>(null);
  const { logo, by, words, story } = film.about;

  /** When nothing in it moves any more. */
  const settled = () => Promise.allSettled(dialogRef.current!.getAnimations({ subtree: true }).map((a) => a.finished));

  /** The film sets out. */
  const load = () => {
    const video = videoRef.current;
    if (!video || !film.src || video.src) return;
    video.src = film.src;
    video.preload = "auto";
  };
  /**
   * And it comes no further, unless it is being watched. A browser goes on loading a film that is only paused, and then the one
   * that somebody wants to see has to share the connection with it. What is there already stays in the browser's cache.
   */
  const drop = () => {
    const video = videoRef.current;
    if (!video?.src || dialogRef.current!.open) return;
    video.removeAttribute("src");
    video.load();
  };

  const open = async () => {
    const [dialog, ball, video] = [dialogRef.current!, ballRef.current!, videoRef.current!];
    await rehearsal.current;
    if (dialog.open) return;
    load();
    page.current.stop();
    const from = page.current.lift(place, ballPictureRef.current!, blockRef.current!);
    dialog.showModal();
    sheetRef.current!.focus({ preventScroll: true });
    // Where the ball has to come from to end up in its corner. Without a picture of it, it only appears there.
    ball.style.setProperty("--from", "none");
    const to = ball.getBoundingClientRect();
    if (from) ball.style.setProperty("--from", `translate(${from.x - to.left - to.width / 2}px, ${from.y - to.top - to.height / 2}px) scale(${(from.r * 2) / to.width})`);
    ball.style.setProperty("--seen", from ? "1" : "0");
    ball.style.background = from ? "" : AMBER;
    ball.getBoundingClientRect(); // it is there now, and can set off
    dialog.dataset.state = "open";
    video.controls = !!film.src && window.matchMedia("(prefers-reduced-motion: reduce)").matches; // then it only plays if it is asked to
    await settled();
    if (film.src && dialog.dataset.state === "open" && !video.controls) video.play().catch(() => {});
  };

  const done = () => {
    const dialog = dialogRef.current!;
    if (!dialog.dataset.state) return;
    delete dialog.dataset.state;
    page.current.go();
    dialog.close();
    drop();
  };
  const close = async () => {
    const dialog = dialogRef.current!;
    if (dialog.dataset.state !== "open") return;
    videoRef.current!.pause();
    dialog.dataset.state = "closing";
    await settled();
    done();
  };

  useImperativeHandle(ref, () => ({ open, load, drop, shut: done }));

  // Away from the page it would still go on loading for a while, next to whatever comes after this page.
  useEffect(() => {
    const video = videoRef.current!;
    return () => {
      video.removeAttribute("src");
      video.load();
    };
  }, []);

  // The first time a browser draws something like this it has to get ready for it, which can take it a third of a second.
  // So it opens once as soon as its pictures are there, usually under the page loader or behind About, far too faint to be seen.
  useEffect(() => {
    const dialog = dialogRef.current!;
    if (!dialog.showPopover) return;
    let gone = false;
    const rehearse = async () => {
      const canvases = [ballPictureRef.current!, blockRef.current!];
      for (const canvas of canvases) canvas.getContext("2d")?.fillRect(0, 0, 1, 1);
      dialog.popover = "manual";
      dialog.inert = true;
      dialog.style.opacity = "0.01";
      dialog.style.visibility = "visible"; // behind About the page around it isn't
      dialog.showPopover();
      dialog.getBoundingClientRect();
      dialog.dataset.state = "open";
      await wait(120);
      dialog.dataset.state = "closing";
      await wait(120);
      delete dialog.dataset.state;
      dialog.hidePopover();
      dialog.popover = null;
      dialog.inert = false;
      dialog.style.opacity = dialog.style.visibility = "";
      for (const canvas of canvases) canvas.width = 1; // which empties it
    };
    const pictures = [film.still, film.about.logo.src, "/home-cube/blocks.webp"].map((src) => {
      const picture = new Image();
      picture.src = src;
      return picture.decode();
    });
    Promise.all(pictures)
      .then(() => page.current.loaded)
      .then(calm)
      .then(() => {
        if (!gone && !dialog.open) rehearsal.current = rehearse();
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [film, page]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={name}
      className="group fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-[#1b2330] backdrop:hidden"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={done} // if the browser has closed it by itself
    >
      <div
        className="absolute inset-0 bg-white opacity-0 will-change-[opacity] in-data-[state=open]:opacity-100 in-data-[state=open]:[transition:opacity_.35s_ease-out] in-data-[state=closing]:[transition:opacity_.35s_ease-in-out]"
        onClick={close}
      />
      <div
        className="absolute left-1/2 motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-200 motion-reduce:in-data-[state=open]:opacity-100"
        style={{
          width: `calc(var(--block) * ${BIGGER})`,
          height: `calc(${px(291)} * ${BIGGER})`,
          bottom: px(49),
          marginLeft: `calc(var(--block) * ${-BIGGER / 2})`,
        }}
      >
        <div
          ref={sheetRef}
          tabIndex={-1}
          className={`absolute inset-0 origin-bottom transform-(--closed) outline-none will-change-transform ${MOVE}`}
          style={{
            ["--closed" as string]: `translateX(calc((var(--block) + var(--gap)) * ${place - 1})) scale(${1 / BIGGER})`,
            background: "linear-gradient(to top right, #f8f5ef, #fbecda)",
            borderRadius: u(CORNER),
          }}
        >
          <video
            ref={videoRef}
            aria-label={film.shows}
            className="absolute block object-cover"
            style={{
              left: u(FRAME),
              top: u(FRAME),
              width: `calc(100% - ${u(FRAME * 2)})`,
              aspectRatio: 2,
              borderRadius: u(CORNER - FRAME),
              background: `#eceae5 url(${film.still}) center / cover`, // whenever the browser has no picture of the film at hand
            }}
            poster={film.still}
            preload="none"
            muted
            loop
            playsInline
            disablePictureInPicture
          />
          <div className="absolute inset-x-0 bottom-0 flex flex-col" style={{ top: u(FRAME + 592 + 30), paddingInline: u(50), paddingBottom: u(42) }}>
            <p className="flex items-center leading-none text-[#6a655d]" style={{ gap: u(16), fontSize: `max(11px, ${u(19)})` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo.src} alt={logo.name} width={logo.width} height={logo.height} style={{ width: "auto", height: u(32) }} />
              {by}
            </p>
            <p className="leading-[1.5] text-[#6a655d]" style={{ marginTop: u(20), fontSize: `max(12px, ${u(25)})` }}>
              {words.map((some, i) =>
                i % 2 ? (
                  <strong key={i} className="font-medium text-[#1b2330]">
                    {some}
                  </strong>
                ) : (
                  some
                ),
              )}
            </p>
            <div className="mt-auto flex leading-none font-medium whitespace-nowrap" style={{ gap: u(14), fontSize: `max(12px, ${u(23)})` }}>
              <a href={href} onClick={onLeave} className={`${BUTTON} bg-[#1b2330] text-white hover:bg-[#323c4c]`} style={{ height: u(64), paddingInline: u(30) }}>
                Read full case study
              </a>
              {story && (
                <a href={story} target="_blank" rel="noopener noreferrer" className={`${BUTTON} bg-[#f0dfca] hover:bg-[#e8d2b6]`} style={{ height: u(64), paddingInline: u(30) }}>
                  Read featured story
                </a>
              )}
            </div>
          </div>

          {/* Over all that the bare block, and over that what it showed, without the ball: first the one gives way and then the other. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 will-change-[opacity] motion-reduce:hidden in-data-[state=open]:opacity-0 in-data-[state=open]:[transition:opacity_.24s_.08s_ease-in-out] in-data-[state=closing]:[transition:opacity_.11s_ease-out]"
            style={{ background: "inherit", borderRadius: "inherit" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[url(/home-cube/blocks.webp)] will-change-[opacity] motion-reduce:hidden in-data-[state=open]:opacity-0 in-data-[state=open]:[transition:opacity_.13s_ease-out] in-data-[state=closing]:[transition:opacity_.18s_.09s_ease-out]"
            style={{
              borderRadius: "inherit",
              backgroundSize: `calc(var(--row) * ${BIGGER}) 100%`,
              backgroundPositionX: `calc((var(--block) + var(--gap)) * ${-place * BIGGER})`,
            }}
          >
            <canvas ref={blockRef} className="absolute inset-0 size-full" style={{ borderRadius: "inherit" }} />
            <span className="absolute leading-[1.2] whitespace-nowrap text-[#6a655d]" style={{ left: u(20 * BIGGER), bottom: u(15 * BIGGER), fontSize: `calc(clamp(12px, ${u(19)}, 24px) * ${BIGGER})` }}>
              {name}
            </span>
          </div>
        </div>

        <button
          ref={ballRef}
          type="button"
          aria-label="Close"
          onClick={close}
          className={`group/ball absolute cursor-pointer rounded-full transform-(--from) opacity-(--seen) will-change-transform in-data-[state=open]:opacity-100 ${MOVE} ${FOCUS}`}
          style={{ right: u(CORNER - BALL), top: u(CORNER - BALL), width: u(BALL * 2), height: u(BALL * 2) }}
        >
          <canvas ref={ballPictureRef} aria-hidden className="absolute -inset-[4%] size-[108%] transition-transform duration-200 ease-out group-hover/ball:scale-[1.07]" />
          <svg aria-hidden viewBox="-33 -33 66 66" className="absolute inset-0 size-full opacity-0 in-data-[state=open]:opacity-100 in-data-[state=open]:[transition:opacity_.2s_.22s] in-data-[state=closing]:[transition:opacity_.1s]">
            <path d="M-8.5-8.5L8.5 8.5M8.5-8.5L-8.5 8.5" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
