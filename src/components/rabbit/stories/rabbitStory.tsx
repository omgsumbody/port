"use client";

import type { Story } from "@/components/stories/types";
import { PHOTOS, RabbitStorySlide } from "./RabbitStoryScene";
import { STORY_SECONDS, type StoryNumber } from "./story";

const STORIES: StoryNumber[] = [1, 2, 3];

/** What the Rabbit block opens on a phone: the components, the tokens, then the library and its results. */
export const RABBIT_STORY: Story = {
  id: "rabbit",
  title: "Rabbit",
  subtitle: "Mesh.ai · Design system",
  avatar: (
    <span className="flex size-full items-center justify-center bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/maven/mesh-mark.svg" alt="" className="size-[62%]" draggable={false} />
    </span>
  ),
  slides: STORIES.map((n) => ({
    id: `rabbit-${n}`,
    duration: STORY_SECONDS[n] * 1000,
    preload: n === 1 ? ["/maven/mesh-mark.svg", "/home-cube/logos/mesh.svg"] : PHOTOS,
    content: <RabbitStorySlide story={n} />,
  })),
};
