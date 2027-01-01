"use client";

import { useEffect, useMemo, useState } from "react";
import { loadStoryFonts } from "@/components/maven/stories/MavenStoryScene";
import RabbitStoryScene from "@/components/rabbit/stories/RabbitStoryScene";
import { STORY_H, STORY_SECONDS, STORY_W, type StoryNumber } from "@/components/rabbit/stories/story";
import { SlideClockContext, type SlideClock } from "@/components/stories/clock";

// A bare stage for Rabbit's story for phones. scripts/render-video.mjs scrubs it frame by frame
// through window.__scene.seek(seconds). ?s=1, 2 or 3 picks the story; ?play loops it live.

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

export default function RenderRabbitStory() {
  const clock = useMemo(() => makeClock(10000), []);
  const [story, setStory] = useState<StoryNumber | null>(null);

  useEffect(() => {
    let live = true;
    void loadStoryFonts().then(() => {
      const s = Number(new URLSearchParams(location.search).get("s"));
      if (live) setStory(s === 2 || s === 3 ? s : 1);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!story) return;
    const seconds = STORY_SECONDS[story];
    let raf = 0;
    let live = true;
    Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => undefined))).then(() => {
      if (!live) return;
      window.__scene = { seconds, width: STORY_W, height: STORY_H, seek: (s) => clock.seek(s * 1000) };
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
  }, [story, clock]);

  return (
    <div style={{ position: "fixed", left: 0, top: 0, width: STORY_W, height: STORY_H, overflow: "hidden", background: "#e9e8e4" }}>
      {/* Keep Next's dev badge out of the frames */}
      <style>{"nextjs-portal{display:none!important}"}</style>
      {story && (
        <SlideClockContext.Provider value={clock}>
          <RabbitStoryScene key={story} story={story} />
        </SlideClockContext.Provider>
      )}
    </div>
  );
}
