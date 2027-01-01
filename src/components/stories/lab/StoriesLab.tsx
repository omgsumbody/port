"use client";

import { useEffect, useRef, useState } from "react";
import StoryFooter from "@/components/stories/StoryFooter";
import StoryPlayer from "@/components/stories/StoryPlayer";
import StoryRing from "@/components/stories/StoryRing";
import { clearSeen, useSeen } from "@/components/stories/seen";
import { MAVEN_STORY } from "@/components/maven/stories/mavenStory";
import { PLACEHOLDER_STORIES } from "./placeholders";

// A bare page for trying the story player on a phone. Not linked from the site.

const stories = [MAVEN_STORY, ...PLACEHOLDER_STORIES];

export default function StoriesLab() {
  const seen = useSeen();
  const circles = useRef(new Map<string, HTMLElement>());
  const [open, setOpen] = useState<{ story: number; from: HTMLElement | null } | null>(null);

  // A link with ?story=… opens on that story.
  useEffect(() => {
    const id = new URL(window.location.href).searchParams.get("story");
    const i = stories.findIndex((s) => s.id === id);
    if (i < 0) return;
    const frame = requestAnimationFrame(() => setOpen({ story: i, from: null }));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <main className="min-h-dvh bg-parchment px-5 pt-[max(40px,env(safe-area-inset-top))] pb-16 font-ui text-ink">
      <p className="text-[12px] leading-[1.5] font-medium tracking-[0.08em] text-[#6b6964] uppercase">Test bench</p>
      <h1 className="mt-2 font-editorial text-[34px] leading-[1.1]">Story player</h1>
      <p className="mt-3 max-w-[44ch] text-[15px] leading-[1.5] text-graphite">
        Placeholder slides for trying the controls. Tap right or left, hold to pause, swipe sideways between stories, and close
        with the X or Back.
      </p>

      <div className="mt-8 flex gap-3">
        {stories.map((s, i) => (
          <StoryRing
            key={s.id}
            story={s}
            watched={seen[s.id]?.done}
            faceRef={(el) => {
              if (!el) return;
              circles.current.set(s.id, el);
              return () => {
                circles.current.delete(s.id);
              };
            }}
            onOpen={(button) => setOpen({ story: i, from: button })}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={clearSeen}
        className="mt-8 h-10 rounded-[8px] border border-mist bg-paper px-4 text-[14px] font-medium text-graphite"
      >
        Mark all unwatched
      </button>

      {open && (
        <StoryPlayer
          stories={stories}
          startStory={open.story}
          originOf={(id) => circles.current.get(id)?.getBoundingClientRect() ?? null}
          returnFocusTo={open.from}
          footer={<StoryFooter />}
          onClose={() => setOpen(null)}
        />
      )}
    </main>
  );
}
