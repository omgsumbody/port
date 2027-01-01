"use client";

import type { Story } from "@/components/stories/types";
import { MavenStorySlide, STORY_SECONDS, type StoryNumber } from "./MavenStoryScene";

const STORIES: StoryNumber[] = [1, 2, 3];

/** Maven's circle on the phone version: Rephrase, Change tone, then Analyze and DANA's results. */
export const MAVEN_STORY: Story = {
  id: "maven",
  title: "Maven",
  subtitle: "Mesh.ai · AI co-pilot for reviews",
  avatar: (
    <span className="flex size-full items-center justify-center bg-paper">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/maven/bird-header.svg" alt="" className="size-[62%]" draggable={false} />
    </span>
  ),
  slides: STORIES.map((n) => ({
    id: `maven-${n}`,
    duration: STORY_SECONDS[n] * 1000,
    preload: n === 1 ? ["/maven/bird-button.svg", "/maven/bird-header.svg", "/maven/story-grain.webp"] : undefined,
    content: <MavenStorySlide story={n} />,
  })),
};
