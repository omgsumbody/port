"use client";

import { useEffect, useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { FILM_H, FILM_W } from "./kit";

declare global {
  interface Window {
    __scene?: { seconds: number; width: number; height: number; seek: (seconds: number) => void };
  }
}

/**
 * A bare stage for a film. scripts/render-video.mjs goes through it picture by picture with window.__scene.seek(seconds);
 * ?play plays it live, ?at=9.5 shows one moment of it.
 */
export default function Stage({ film: Film, seconds, ready }: { film: ComponentType<{ t: number }>; seconds: number; ready?: () => Promise<unknown> }) {
  const [t, setT] = useState<number | null>(null); // nothing before its letters are there, it measures them

  useEffect(() => {
    let raf = 0;
    let live = true;
    const ask = new URLSearchParams(location.search);
    const seek = (to: number) => flushSync(() => setT(to));
    const inter = getComputedStyle(document.body).getPropertyValue("--font-inter");
    Promise.all([document.fonts.load(`500 124px ${inter}`), document.fonts.load(`400 23px ${inter}`), ready?.()])
      .then(() => document.fonts.ready)
      .then(() => {
        if (!live) return;
        seek(Number(ask.get("at") ?? 0));
        window.__scene = { seconds, width: FILM_W, height: FILM_H, seek };
        if (!ask.has("play")) return;
        const start = performance.now();
        const loop = (now: number) => {
          seek(((now - start) / 1000) % seconds);
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      });
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      delete window.__scene;
    };
  }, [seconds, ready]);

  return (
    <div style={{ position: "fixed", left: 0, top: 0, width: FILM_W, height: FILM_H, overflow: "hidden", background: "#fff" }}>
      {/* Keep Next's dev badge out of the pictures */}
      <style>{"nextjs-portal{display:none!important}"}</style>
      {t !== null && <Film t={t} />}
    </div>
  );
}
