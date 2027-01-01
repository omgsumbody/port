import type { ReactNode } from "react";

/** Colour of the player's chrome over a slide: ink on light slides, white on dark ones. */
export type StoryTone = "light" | "dark";

export type StorySlide = {
  id: string;
  /** How long the slide plays before moving on, in milliseconds. */
  duration: number;
  /** Overrides the story's tone for this slide. */
  tone?: StoryTone;
  /** Images the slide needs. Its clock waits for them (a few seconds at most) before it starts. */
  preload?: string[];
  /** The slide itself. Animations inside it follow the player's clock through useSlideTimeline. */
  content: ReactNode;
};

export type Story = {
  id: string;
  title: string;
  subtitle?: string;
  /** What sits in the small circle in the story's header, usually an image. */
  avatar: ReactNode;
  tone?: StoryTone;
  slides: StorySlide[];
};
