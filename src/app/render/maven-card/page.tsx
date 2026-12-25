"use client";

import { useEffect, useMemo, useState } from "react";
import MavenCardScene, { SCENE_H, SCENE_SECONDS, SCENE_W } from "@/components/maven/card-video/MavenCardScene";
import MavenCardSceneV2, { SCENE_SECONDS as SCENE_SECONDS_V2 } from "@/components/maven/card-video/MavenCardSceneV2";
import { SlideClockContext, type SlideClock } from "@/components/stories/clock";

// A bare stage for the Mesh.ai work card's video. scripts/render-video.mjs scrubs it frame by
// frame through window.__scene.seek(seconds). ?v=2 shows iteration 2; ?play loops it live.

const SCENES = {
  1: { Scene: MavenCardScene, seconds: SCENE_SECONDS },
  2: { Scene: MavenCardSceneV2, seconds: SCENE_SECONDS_V2 },
};

type SceneHandle = { seconds: number; width: number; height: number; seek: (seconds: number) => void };
declare global {
  interface Window {
    __scene?: SceneHandle;
  }
}

function makeClock(duration: number) {
  let now = 0;
  const listeners = new Set<(ms: number) => void>();
  const clock: SlideClock & { seek: (ms: number) => void } = {
    now: () => now,
    duration,
    reduced: false,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    seek: (ms) => {
      now = ms;
      listeners.forEach((listener) => listener(ms));
    },
  };
  return clock;
}

// The scene measures its own layout when it mounts, so every face it uses must be loaded first.
async function loadFonts() {
  const css = getComputedStyle(document.body);
  const family = (name: string) => css.getPropertyValue(name).trim();
  const inter = family("--font-inter");
  const serif = family("--font-anthropic-serif");
  const sans = family("--font-anthropic-sans");
  await Promise.all(
    [`400 14px ${inter}`, `600 14px ${inter}`, `700 16px ${inter}`, `400 48px ${serif}`, `400 14px ${sans}`, `500 14px ${sans}`].map((font) =>
      document.fonts.load(font).catch(() => []),
    ),
  );
  await document.fonts.ready;
}

export default function RenderMavenCard() {
  const clock = useMemo(() => makeClock(Math.max(SCENE_SECONDS, SCENE_SECONDS_V2) * 1000), []);
  const [version, setVersion] = useState<1 | 2 | null>(null);

  useEffect(() => {
    let live = true;
    loadFonts().then(() => {
      if (live) setVersion(new URLSearchParams(location.search).get("v") === "2" ? 2 : 1);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!version) return;
    const { seconds } = SCENES[version];
    let raf = 0;
    let live = true;
    Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => undefined))).then(() => {
      if (!live) return;
      window.__scene = { seconds, width: SCENE_W, height: SCENE_H, seek: (s) => clock.seek(s * 1000) };
      if (new URLSearchParams(location.search).has("play")) {
        const start = performance.now();
        const loop = (t: number) => {
          clock.seek((t - start) % (seconds * 1000));
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      }
    });
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      delete window.__scene;
    };
  }, [version, clock]);

  const Scene = version ? SCENES[version].Scene : null;
  return (
    <div style={{ position: "fixed", left: 0, top: 0, width: SCENE_W, height: SCENE_H, overflow: "hidden", background: "#F2F0EB" }}>
      {/* Keep Next's dev badge out of the frames */}
      <style>{"nextjs-portal{display:none!important}"}</style>
      {Scene && (
        <SlideClockContext.Provider value={clock}>
          <Scene />
        </SlideClockContext.Provider>
      )}
    </div>
  );
}
