"use client";

import { useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { flushSync } from "react-dom";
import b from "./big-view.module.css";
import s from "./case.module.css";
import { glide } from "./glide";
import { CloseIcon, DragIcon, LeftIcon, RightIcon } from "./icons";
import { cx } from "./pieces";
import { still } from "./watch";

/*
 * Where a picture on the page comes from. Pressed, it grows out of its place on the page into its place on the board it was
 * made on, and then the board is there around it, to be dragged about. Closed, it goes back into the page.
 */

type Size = readonly [w: number, h: number];
export type Board = {
  name: string;
  src: string;
  small: string;
  size: Size;
  /** The picture on the page, and its place on the board. */
  picture: string;
  place: readonly [x: number, y: number, w: number, h: number];
};
export type Opens = { open: (i: number) => void; load: (i: number) => void };
type Props = {
  ref: Ref<Opens>;
  boards: Board[];
  /** What is on the page for a board: a picture, and a button that opens it. */
  onPage: (i: number) => HTMLElement;
};

/** Where the board is in the window, and how big. */
type View = { x: number; y: number; k: number };

const ROOM = { top: 64, side: 40, bottom: 88 }; // around the picture when it has just been opened
const [LEAST, MOST, READABLE] = [0.08, 2, 0.8];
const MAP: Size = [210, 110];
const STEP = 90; // what an arrow key moves it by

const put = ({ x, y, k }: View) => `translate(${x}px, ${y}px) scale(${k})`;
const between = (least: number, n: number, most: number) => Math.min(most, Math.max(least, n));
const inMap = ([w, h]: Size) => Math.min(MAP[0] / w, MAP[1] / h);

/** The picture in the middle of the window, as big as it is on the board if there is room for that. */
const middle = ({ place: [x, y, w, h] }: Board): View => {
  const [wide, high] = [window.innerWidth, window.innerHeight - ROOM.top - ROOM.bottom];
  const k = between(READABLE, Math.min((wide - ROOM.side * 2) / w, high / h), 1);
  return { k, x: wide / 2 - (x + w / 2) * k, y: ROOM.top + Math.max(0, (high - h * k) / 2) - y * k };
};
/** The picture exactly where it is on the page. */
const asOnPage = ({ place: [x, y, w] }: Board, picture: Element): View => {
  const { left, top, width } = picture.getBoundingClientRect();
  const k = width / w;
  return { k, x: left - x * k, y: top - y * k };
};

export default function BigView({ ref, boards, onPage }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const [arrived, setArrived] = useState(false); // the picture is in its place, so the board may come
  const [loaded, setLoaded] = useState("");
  const now = useRef({ board: boards[0], view: { x: 0, y: 0, k: 1 } });
  const hidden = useRef<HTMLElement>(null); // the picture on the page, while it is here
  const hands = useRef(new Map<number, { x: number; y: number }>());
  const speed = useRef({ x: 0, y: 0, at: 0 });
  const stop = useRef(() => {});

  const show = ({ x, y, k }: View) => {
    const { size } = now.current.board;
    const [wide, high] = [window.innerWidth, window.innerHeight];
    // The middle of the window is always somewhere on the board.
    const view = { k, x: between(wide / 2 - size[0] * k, x, wide / 2), y: between(high / 2 - size[1] * k, y, high / 2) };
    now.current.view = view;
    boardRef.current!.style.transform = put(view);
    const m = inMap(size) / k;
    Object.assign(windowRef.current!.style, { transform: `translate(${-view.x * m}px, ${-view.y * m}px)`, width: `${wide * m}px`, height: `${high * m}px` });
  };
  const move = (x: number, y: number) => show({ ...now.current.view, x: now.current.view.x + x, y: now.current.view.y + y });
  const zoom = (by: number, x = window.innerWidth / 2, y = window.innerHeight / 2) => {
    const { view } = now.current;
    const k = between(LEAST, view.k * by, MOST);
    show({ k, x: x - ((x - view.x) * k) / view.k, y: y - ((y - view.y) * k) / view.k });
  };

  const hide = (picture: HTMLElement | null) => {
    hidden.current?.style.removeProperty("visibility");
    hidden.current = picture;
    if (picture) picture.style.visibility = "hidden";
  };
  const fly = (from: View, to: View, duration: number) =>
    still() ? null : boardRef.current!.animate([{ transform: put(from) }, { transform: put(to) }], { duration, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" }).finished.catch(() => {});

  const load = (i: number) => {
    new Image().src = boards[i].src;
  };
  const open = async (i: number) => {
    const [dialog, picture] = [dialogRef.current!, onPage(i).querySelector("img")!];
    if (dialog.open) return;
    const from = asOnPage(boards[i], picture);
    now.current.board = boards[i];
    flushSync(() => {
      setAt(i);
      setArrived(false);
    });
    dialog.showModal();
    dialog.focus({ preventScroll: true });
    boardRef.current!.style.setProperty("--round", `${parseFloat(getComputedStyle(picture).borderRadius) / from.k}px`);
    const to = middle(boards[i]);
    show(to);
    hide(picture);
    dialog.dataset.state = "open";
    await fly(from, to, 520);
    boardRef.current?.getAnimations().forEach((flight) => flight.cancel()); // it is there now, and can be moved
    if (dialog.dataset.state === "open") setArrived(true);
  };
  const close = async () => {
    const dialog = dialogRef.current!;
    if (dialog.dataset.state !== "open") return;
    const page = onPage(at!);
    const picture = page.querySelector("img")!;
    stop.current();
    dialog.dataset.state = "closing";
    setArrived(false);
    if (picture !== hidden.current) picture.scrollIntoView({ block: "center", behavior: "instant" }); // unseen, behind all this
    hide(picture);
    await fly(now.current.view, asOnPage(boards[at!], picture), 440);
    hide(null);
    delete dialog.dataset.state;
    dialog.close();
    setAt(null);
    page.querySelector("button")!.focus({ preventScroll: true });
  };
  const go = async (to: number) => {
    if (at === null || !boards[to] || dialogRef.current!.dataset.state !== "open") return;
    stop.current();
    if (!still()) await boardRef.current!.animate({ opacity: [1, 0] }, { duration: 130, fill: "forwards" }).finished;
    now.current.board = boards[to];
    flushSync(() => {
      setAt(to);
      setArrived(true);
    });
    show(middle(boards[to]));
  };
  useImperativeHandle(ref, () => ({ open, load }));

  // The wheel moves the board and not the page, and with ctrl, or two fingers on a trackpad, it zooms.
  const wheel = useRef<(e: WheelEvent) => void>(() => {});
  useEffect(() => {
    wheel.current = (e) => {
      e.preventDefault();
      if (dialogRef.current!.dataset.state !== "open") return;
      stop.current();
      const line = e.deltaMode ? 30 : 1;
      if (e.ctrlKey) zoom(Math.exp(-between(-60, e.deltaY * line, 60) / 160), e.clientX, e.clientY);
      else if (e.shiftKey && !e.deltaX) move(-e.deltaY * line, 0);
      else move(-e.deltaX * line, -e.deltaY * line);
    };
  });
  useEffect(() => {
    const dialog = dialogRef.current!;
    const turned = (e: WheelEvent) => wheel.current(e);
    const resized = () => dialog.dataset.state === "open" && move(0, 0);
    dialog.addEventListener("wheel", turned, { passive: false });
    window.addEventListener("resize", resized);
    return () => {
      dialog.removeEventListener("wheel", turned);
      window.removeEventListener("resize", resized);
      hide(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- they only use refs
  }, []);

  const key = (e: KeyboardEvent) => {
    const does: Record<string, () => void> = {
      ArrowLeft: () => (e.shiftKey ? move(STEP, 0) : go(at! - 1)),
      ArrowRight: () => (e.shiftKey ? move(-STEP, 0) : go(at! + 1)),
      ArrowUp: () => move(0, STEP),
      ArrowDown: () => move(0, -STEP),
      "+": () => zoom(1.25),
      "=": () => zoom(1.25),
      "-": () => zoom(0.8),
      0: () => show(middle(boards[at!])),
    };
    if (!does[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    stop.current();
    does[e.key]();
  };

  const take = (e: PointerEvent) => {
    if (e.button) return;
    stop.current();
    e.currentTarget.setPointerCapture(e.pointerId);
    hands.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    speed.current = { x: 0, y: 0, at: e.timeStamp };
  };
  const drag = (e: PointerEvent) => {
    const before = hands.current.get(e.pointerId);
    if (!before) return;
    const is = { x: e.clientX, y: e.clientY };
    const by = { x: is.x - before.x, y: is.y - before.y };
    hands.current.set(e.pointerId, is);
    const other = [...hands.current].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const apart = (one: { x: number; y: number }) => Math.max(1, Math.hypot(one.x - other.x, one.y - other.y));
      move(by.x / 2, by.y / 2);
      zoom(apart(is) / apart(before), (is.x + other.x) / 2, (is.y + other.y) / 2);
      return;
    }
    move(by.x, by.y);
    const passed = Math.max(1, e.timeStamp - speed.current.at);
    speed.current = { x: by.x / passed, y: by.y / passed, at: e.timeStamp };
  };
  const drop = (e: PointerEvent) => {
    if (!hands.current.delete(e.pointerId) || hands.current.size) return;
    if (e.timeStamp - speed.current.at < 60 && !still()) stop.current = glide(speed.current.x, speed.current.y, move);
  };
  /** In the little map: the window goes there. */
  const jump = (e: PointerEvent) => {
    if (!e.buttons) return;
    stop.current();
    e.currentTarget.setPointerCapture(e.pointerId);
    const { left, top } = e.currentTarget.getBoundingClientRect();
    const { board, view } = now.current;
    const k = view.k / inMap(board.size);
    show({ ...view, x: window.innerWidth / 2 - (e.clientX - left) * k, y: window.innerHeight / 2 - (e.clientY - top) * k });
  };

  const board = at === null ? null : boards[at];
  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      className={b.view}
      aria-label={board ? `${board.name}, and the board it comes from` : undefined}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={key}
    >
      {board && (
        <>
          <div className={b.ground} />
          <div className={b.stage} onPointerDown={take} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop}>
            <div key={at} ref={boardRef} className={b.board} style={{ width: board.size[0], height: board.size[1] }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={board.src}
                alt=""
                draggable={false}
                className={b.all}
                data-on={(arrived && loaded === board.src) || undefined}
                onLoad={({ currentTarget: all }) => all.decode().then(() => setLoaded(board.src), () => {})}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={board.picture} alt="" draggable={false} style={{ left: board.place[0], top: board.place[1], width: board.place[2], height: board.place[3] }} />
            </div>
          </div>
          <div className={cx(b.bar, b.top)}>
            <p className={s.small}>
              <DragIcon />
              Drag to look around
            </p>
            <button type="button" className={s.tool} onClick={close}>
              <CloseIcon />
              Close
            </button>
          </div>
          <div className={cx(b.bar, b.foot)}>
            <div>
              <div
                className={b.map}
                aria-hidden="true"
                style={{ width: board.size[0] * inMap(board.size), height: board.size[1] * inMap(board.size) }}
                onPointerDown={jump}
                onPointerMove={jump}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={at} src={board.small} alt="" draggable={false} />
                <i ref={windowRef} />
              </div>
              <b>{board.name}</b>
            </div>
            <div className={s.small}>
              <button type="button" className={s.tool} data-does="back" aria-label="The step before" aria-disabled={at === 0} onClick={() => go(at! - 1)}>
                <LeftIcon />
              </button>
              <span aria-live="polite">
                {at! + 1} of {boards.length}
              </span>
              <button type="button" className={s.tool} data-does="on" aria-label="The next step" aria-disabled={at === boards.length - 1} onClick={() => go(at! + 1)}>
                <RightIcon />
              </button>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
