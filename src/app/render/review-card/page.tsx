"use client";

import { useEffect, useMemo, useState } from "react";
import ReviewCardScene, { SCENE_H, SCENE_SECONDS, SCENE_W } from "@/components/review-settings/card-video/ReviewCardScene";
import { SlideClockContext, type SlideClock } from "@/components/stories/clock";

// A bare stage for the Review Settings film, like Maven's in ../maven-card. scripts/render-video.mjs goes through it picture
// by picture with window.__scene.seek(seconds); ?play plays it live:
//
//   node scripts/render-video.mjs --url http://localhost:3000/render/review-card --out public/review-settings/review-card.mp4 --poster public/review-settings/review-card-poster.webp --bitrate 8000000 --keys 14.9

declare global {
  interface Window {
    __scene?: { seconds: number; width: number; height: number; seek: (seconds: number) => void };
  }
}

function makeClock() {
  let now = 0;
  const listeners = new Set<(ms: number) => void>();
  const clock: SlideClock = {
    now: () => now,
    duration: SCENE_SECONDS * 1000,
    reduced: false,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
  const seek = (seconds: number) => {
    now = seconds * 1000;
    listeners.forEach((listener) => listener(now));
  };
  return { clock, seek };
}

// The scene measures itself when it appears, so its fonts have to be there first.
async function loadFonts() {
  const css = getComputedStyle(document.body);
  const family = (name: string) => css.getPropertyValue(name).trim();
  const [inter, serif, sans] = ["--font-inter", "--font-anthropic-serif", "--font-anthropic-sans"].map(family);
  await Promise.all([`400 14px ${inter}`, `500 14px ${inter}`, `600 14px ${inter}`, `400 56px ${serif}`, `400 16px ${sans}`].map((font) => document.fonts.load(font).catch(() => [])));
  await document.fonts.ready;
}

export default function RenderReviewCard() {
  const { clock, seek } = useMemo(() => makeClock(), []);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    loadFonts().then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    let live = true;
    Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => undefined))).then(() => {
      if (!live) return;
      window.__scene = { seconds: SCENE_SECONDS, width: SCENE_W, height: SCENE_H, seek };
      if (!new URLSearchParams(location.search).has("play")) return;
      const start = performance.now();
      const loop = (t: number) => {
        seek(((t - start) / 1000) % SCENE_SECONDS);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      delete window.__scene;
    };
  }, [ready, seek]);

  return (
    <div style={{ position: "fixed", left: 0, top: 0, width: SCENE_W, height: SCENE_H, overflow: "hidden", background: "#F2F0EB" }}>
      {/* Keep Next's dev badge out of the pictures */}
      <style>{"nextjs-portal{display:none!important}"}</style>
      {ready && (
        <SlideClockContext.Provider value={clock}>
          <ReviewCardScene />
        </SlideClockContext.Provider>
      )}
    </div>
  );
}
