"use client";

import type { Ref } from "react";
import type { Story } from "./types";

const SUNRISE = "conic-gradient(from 200deg, #f6c453, #f08a3e, #d9542b, #f6c453)";
const WATCHED = "#d6d5cf";

type Props = {
  story: Story;
  /** Grey ring once the visitor has watched it all. */
  watched?: boolean;
  size?: number;
  onOpen: (button: HTMLButtonElement) => void;
  /** The round face inside the ring, which the player grows out of and shrinks back into. */
  faceRef?: Ref<HTMLSpanElement>;
};

/** A story's circle: a sunrise ring until it has been watched, grey after. */
export default function StoryRing({ story, watched = false, size = 72, onOpen, faceRef }: Props) {
  return (
    <button
      type="button"
      onClick={(e) => onOpen(e.currentTarget)}
      aria-label={`Play ${story.title}${watched ? ", watched" : ""}`}
      className="flex flex-col items-center gap-2 font-ui"
      style={{ width: size + 16 }}
    >
      <span className="block rounded-full p-[2.5px]" style={{ width: size, height: size, background: watched ? WATCHED : SUNRISE }}>
        <span ref={faceRef} className="block size-full overflow-hidden rounded-full border-[3px] border-parchment bg-paper">
          {story.avatar}
        </span>
      </span>
      <span className="max-w-full truncate text-[13px] leading-[1.3] font-medium text-ink">{story.title}</span>
    </button>
  );
}
