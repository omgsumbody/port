"use client";

import { createPortal } from "react-dom";
import StoryFooter from "@/components/stories/StoryFooter";
import StoryPlayer from "@/components/stories/StoryPlayer";
import type { Story } from "@/components/stories/types";
import { onSlide } from "@/components/track/track";

type Props = { stories: Story[]; block: HTMLElement; onClose: () => void };

/** What a tap on a block opens on a phone: its story, which grows out of the block until it fills the screen and shrinks back into it. */
export default function HomeStory({ stories, block, onClose }: Props) {
  return createPortal(
    <StoryPlayer
      stories={stories}
      startStory={0}
      originOf={() => block.getBoundingClientRect()}
      originRound={parseFloat(getComputedStyle(block).borderTopLeftRadius)}
      returnFocusTo={block}
      footer={<StoryFooter />}
      onSlide={onSlide}
      onClose={onClose}
    />,
    document.body,
  );
}
