"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import MobileSplash from "@/components/MobileSplash";
import StoryInstead from "@/components/stories/StoryInstead";
import { markBooted } from "@/lib/boot";

// Pages that ship their own phone layout skip the "desktop recommended" splash. /render holds the
// bare stages scripts/render-video.mjs films, some of them phone-sized.
const RESPONSIVE_ROUTES = ["/home-lab", "/about", "/review-settings", "/stories-lab", "/render"];
// These don't have one yet, but they have a story, which is what a phone gets.
const STORY_ROUTES = ["/mesh-ai", "/rabbit"];

export default function ViewportGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  // After the first hydration every page mount is an in-site navigation (no page loader).
  useEffect(markBooted, []);
  const responsive = RESPONSIVE_ROUTES.some((route) => pathname.startsWith(route));

  if (responsive) {
    return <>{children}</>;
  }

  return (
    <>
      {STORY_ROUTES.includes(pathname) ? <StoryInstead key={pathname} href={pathname} /> : <MobileSplash />}
      <div className="hidden md:block">
        {children}
      </div>
    </>
  );
}
