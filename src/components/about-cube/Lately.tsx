"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { preconnect } from "react-dom";
import { onPhone, textSize } from "@/components/home-cube/units";
import { track } from "@/components/track/track";
import s from "./about.module.css";
import { LATELY } from "./content";
import { PUSH, WIDE, WORD } from "./measures";

// Spotify's player for one song, in CSS pixels. It is always this tall, and gets as wide as there is room between the other two.
const TALL = 152;
const NARROW = 280;
const BROAD = 340;
const LANDS = 650; // milliseconds until it is in its place. It loads after that, because whatever moves meanwhile would stutter
const MEANT = 1500; // whoever has it open for that long wanted to see it
const WAITS = 700; // and how long it stays when the pointer leaves its line, which may be on its way to it

const mouse = (e: PointerEvent) => e.pointerType !== "touch";

/**
 * Three lines about lately. What one is about comes out of it when it is pointed at, or tapped: a cover, or for the song
 * Spotify's own player. Nothing of that is loaded for those who don't ask for it. Back in its line it goes on playing.
 */
export default function Lately() {
  const listRef = useRef<HTMLUListElement>(null);
  const songRef = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);
  const loads = useRef(0);
  const [wanted, setWanted] = useState(false);
  const [there, setThere] = useState(false); // it has loaded
  const [open, setOpen] = useState(false);

  const show = () => {
    window.clearTimeout(timer.current);
    setOpen(true);
    preconnect("https://open.spotify.com");
    loads.current ||= window.setTimeout(() => setWanted(true), LANDS);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const meant = window.setTimeout(() => track("About opened the song"), MEANT);
    return () => window.clearTimeout(meant);
  }, [open]);

  // They stand right of the column, as far from it as the cube is on the left if there is room, on a phone above the lines.
  useEffect(() => {
    const list = listRef.current!;
    const measure = () => {
      const [em, phone] = [textSize(), onPhone()];
      const all = list.getBoundingClientRect();
      const gap = (2 * PUSH - WORD) * em;
      const room = window.innerWidth / 2 - (WIDE / 2 + PUSH + 1) * em;
      for (const cover of list.querySelectorAll<HTMLElement>(`.${s.cover}`)) {
        cover.style.setProperty("--w", `${phone ? all.width : Math.max(NARROW, Math.min(room - gap, BROAD))}px`);
        const here = cover.getBoundingClientRect();
        const { offsetWidth: w, offsetHeight: h } = cover.firstElementChild as HTMLElement;
        cover.style.setProperty("--dx", `${all.right + (phone ? -w : Math.min(gap, room - w)) - here.left}px`);
        cover.style.setProperty("--dy", `${all.top + (phone ? -h - 0.4 * em : (all.height - h) / 2) - here.top}px`);
        cover.style.setProperty("--folded", `${here.height / TALL}`);
      }
    };
    const resized = new ResizeObserver(measure);
    resized.observe(document.documentElement);
    document.fonts.ready.then(measure);
    return () => resized.disconnect();
  }, []);

  useEffect(() => {
    const onTap = (e: Event) => songRef.current?.contains(e.target as Node) || setOpen(false);
    document.addEventListener("pointerdown", onTap);
    return () => {
      window.clearTimeout(timer.current);
      document.removeEventListener("pointerdown", onTap);
    };
  }, []);

  return (
    <ul ref={listRef} className={`${s.lately} ${s.moves}`}>
      {LATELY.map(({ doing, what, more, cover, shape, song }) => (
        <li key={doing}>
          <span
            ref={song ? songRef : undefined}
            className={s.row}
            onClick={song ? show : () => {} /* or an iPhone doesn't take a tap for pointing at it */}
            onPointerEnter={(e) => mouse(e) && (song ? show() : hide())}
            onPointerLeave={(e) => {
              if (song && mouse(e)) timer.current = window.setTimeout(hide, WAITS);
            }}
          >
            {doing}{" "}
            <span className={s.cover} style={{ ["--shape" as string]: shape }}>
              {song ? (
                <span className={s.player} data-open={open || undefined}>
                  <button type="button" aria-label="Open the player" aria-expanded={open}>
                    <svg viewBox="0 0 30 30" aria-hidden>
                      <circle cx="15" cy="15" r="15" fill="#fff" />
                      <path d="M11.4 8.8v12.4L21.4 15z" fill="currentColor" />
                    </svg>
                  </button>
                  {wanted && (
                    <span inert={!open} className={s.spotify}>
                      <iframe
                        src={song}
                        title={`${what} on Spotify`}
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        data-there={there || undefined}
                        onLoad={() => setThere(true)}
                      />
                    </span>
                  )}
                </span>
              ) : (
                <span aria-hidden className={s.picture} style={{ background: `url(${cover}) center / cover` }} />
              )}
            </span>
            <b>{what}</b>
            {more}
          </span>
        </li>
      ))}
    </ul>
  );
}
