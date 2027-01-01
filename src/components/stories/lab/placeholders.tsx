"use client";

import { useRef, useState } from "react";
import { useSlideTimeline } from "@/components/stories/clock";
import type { Story, StoryTone } from "@/components/stories/types";

// Stand-in stories for trying the player. Each slide animates against the player's clock, so
// pausing, holding and restarting can be checked by eye.

type SlideProps = { n: number; total: number; title: string; note: string; tone?: StoryTone; image?: string };

function Placeholder({ n, total, title, note, tone = "light", image }: SlideProps) {
  const root = useRef<HTMLDivElement>(null);
  useSlideTimeline((tl) => {
    tl.from("[data-n]", { yPercent: 30, opacity: 0, duration: 0.7, ease: "power3.out" })
      .from("[data-rule]", { scaleX: 0, transformOrigin: "left center", duration: 2.5, ease: "none" }, 0.2)
      .from("[data-note]", { y: 14, opacity: 0, duration: 0.5, ease: "power2.out" }, 0.8);
  }, root);
  const dark = tone === "dark";
  return (
    <div
      ref={root}
      className={`flex h-full flex-col justify-end gap-5 px-6 pt-28 pb-10 ${dark ? "bg-[#121212] text-[#f8f8f6]" : "bg-parchment text-ink"}`}
    >
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="mb-auto aspect-square w-full rounded-[24px] object-cover" draggable={false} />
      )}
      <p data-n className="font-editorial text-[112px] leading-none tabular-nums">
        {n}
      </p>
      <span data-rule className="block h-[2px] w-full bg-current" />
      <p data-note className="text-[17px] leading-[1.5]">
        <span className="font-medium">
          {title}, slide {n} of {total}.
        </span>{" "}
        {note}
      </p>
    </div>
  );
}

function ButtonSlide({ n, total, title }: { n: number; total: number; title: string }) {
  const [count, setCount] = useState(0);
  return (
    <div className="flex h-full flex-col justify-end gap-5 bg-[#121212] px-6 pt-28 pb-10 text-[#f8f8f6]">
      <p className="font-editorial text-[112px] leading-none tabular-nums">{n}</p>
      <button
        type="button"
        onClick={() => setCount((c) => c + 1)}
        className="h-12 self-start rounded-[10px] bg-[#f8f8f6] px-5 text-[15px] font-medium text-ink"
      >
        {count ? `Tapped ${count} ${count === 1 ? "time" : "times"}` : "Tap this button"}
      </button>
      <p className="text-[17px] leading-[1.5]">
        <span className="font-medium">
          {title}, slide {n} of {total}.
        </span>{" "}
        Buttons inside a slide work without moving the story.
      </p>
    </div>
  );
}

const avatar = (label: string, dark = false) => (
  <span
    className={`flex size-full items-center justify-center font-editorial text-[18px] ${dark ? "bg-[#121212] text-white" : "bg-stone text-ink"}`}
  >
    {label}
  </span>
);

const ONE = [
  { duration: 5000, note: "Tap the right side for the next slide, the left third to go back." },
  { duration: 4000, note: "Hold anywhere to pause. The bars and header hide while you hold." },
  { duration: 6000, note: "Swipe left to turn to the next story, right to come back." },
  { duration: 5000, note: "When this one ends, the next story starts on its own." },
];

const THREE = [
  { duration: 5000, note: "This slide waits for its photo before its clock starts.", image: "/about/styles/photo.webp" },
  { duration: 5000, note: "On your phone, Back closes the viewer." },
  { duration: 4000, note: "The last slide. When it ends, the viewer closes." },
];

export const PLACEHOLDER_STORIES: Story[] = [
  {
    id: "one",
    title: "One",
    subtitle: "Light · 4 slides",
    avatar: avatar("1"),
    slides: ONE.map((s, i) => ({
      id: `one-${i}`,
      duration: s.duration,
      content: <Placeholder n={i + 1} total={ONE.length} title="One" note={s.note} />,
    })),
  },
  {
    id: "two",
    title: "Two",
    subtitle: "Dark · 3 slides",
    tone: "dark",
    avatar: avatar("2", true),
    slides: [
      {
        id: "two-0",
        duration: 5000,
        content: <Placeholder n={1} total={3} title="Two" tone="dark" note="On dark slides the bars and header turn white." />,
      },
      { id: "two-1", duration: 6000, content: <ButtonSlide n={2} total={3} title="Two" /> },
      {
        id: "two-2",
        duration: 4000,
        content: <Placeholder n={3} total={3} title="Two" tone="dark" note="Close with the X and it shrinks back into its circle." />,
      },
    ],
  },
  {
    id: "three",
    title: "Three",
    subtitle: "With a photo · 3 slides",
    avatar: avatar("3"),
    slides: THREE.map((s, i) => ({
      id: `three-${i}`,
      duration: s.duration,
      preload: s.image ? [s.image] : undefined,
      content: <Placeholder n={i + 1} total={THREE.length} title="Three" note={s.note} image={s.image} />,
    })),
  },
];
