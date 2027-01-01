"use client";

import type { Story } from "@/components/stories/types";
import { BLUE, Icon } from "../card-video/ReviewCardScene";
import { ReviewStorySlide, STORY_SECONDS, type StoryNumber } from "./ReviewStoryScene";

const STORIES: StoryNumber[] = [1, 2, 3];

/** What the Review Settings block opens on a phone: the teams, the templates, then the finished setup and its results. */
export const REVIEW_STORY: Story = {
  id: "review-settings",
  title: "Review Settings",
  subtitle: "Mesh.ai · Performance review setup",
  avatar: (
    <span className="flex size-full items-center justify-center text-white" style={{ background: BLUE }}>
      <Icon size={19} width={2}>
        <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
        <circle cx="16" cy="7" r="3" />
        <circle cx="8" cy="17" r="3" />
      </Icon>
    </span>
  ),
  slides: STORIES.map((n) => ({
    id: `review-settings-${n}`,
    duration: STORY_SECONDS[n] * 1000,
    preload: n === 1 ? ["/maven/mesh-mark.svg", "/maven/story-grain.webp", "/home-cube/logos/groww.webp"] : undefined,
    content: <ReviewStorySlide story={n} />,
  })),
};
