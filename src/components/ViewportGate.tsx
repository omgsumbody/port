"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import StoryInstead, { STORY_ROUTES } from "@/components/stories/StoryInstead";
import { markBooted } from "@/lib/boot";

export default function ViewportGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  // After the first hydration every page mount is an in-site navigation (no page loader).
  useEffect(markBooted, []);

  if (!STORY_ROUTES.includes(pathname)) return <>{children}</>;

  // These have no phone layout yet, but they have a story, which is what a phone gets.
  return (
    <>
      <StoryInstead key={pathname} href={pathname} />
      <div className="hidden md:block">{children}</div>
    </>
  );
}
