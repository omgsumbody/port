"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HOME } from "@/components/home-cube/pages";
import { onPhone } from "@/components/home-cube/units";
import { WORK } from "@/components/home-cube/work";
import { onSlide } from "@/components/track/track";
import type StoryPlayer from "./StoryPlayer";
import type { Story } from "./types";

type Told = { Player: typeof StoryPlayer; Footer: typeof import("./StoryFooter").default; stories: Story[] };

/** The case studies that don't have a phone layout yet. */
export const STORY_ROUTES = ["/mesh-ai", "/rabbit", "/rabbit/sidepanel"];

const asked: Record<string, Promise<Told>> = {};
const told = (href: string) =>
  (asked[href] ??= Promise.all([import("./StoryPlayer"), import("./StoryFooter"), WORK.find((work) => work.href && href.startsWith(work.href))!.story!()]).then(
    ([{ default: Player }, { default: Footer }, story]) => ({ Player, Footer, stories: [story] }),
  ));
// Whoever opens such a link on a phone waits for the story. So it is on its way while the page is still waking up.
if (typeof window !== "undefined" && STORY_ROUTES.includes(window.location.pathname) && onPhone()) told(window.location.pathname).catch(() => {});

/** What a case study without a phone layout shows on a phone: its story. Whoever closes it comes to the home page. */
export default function StoryInstead({ href }: { href: string }) {
  const router = useRouter();
  const [open, setOpen] = useState<Told | null>(null);

  useEffect(() => {
    if (!onPhone()) return;
    let gone = false;
    router.prefetch(HOME);
    told(href).then(
      (it) => !gone && setOpen(it),
      () => !gone && router.replace(HOME), // the connection was gone
    );
    return () => {
      gone = true;
    };
  }, [href, router]);

  return (
    <div className="md:hidden">
      <div className="flex h-dvh items-center justify-center bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="" width={44} height={50} />
      </div>
      {open && <open.Player stories={open.stories} startStory={0} footer={<open.Footer />} onSlide={onSlide} onClose={() => router.replace(HOME)} />}
    </div>
  );
}
