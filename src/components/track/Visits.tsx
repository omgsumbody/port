"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { onPress, onTurn, visit, welcome } from "./track";
import { cookies, counts, onAnswer } from "./visitor";

const OURS = /^\/(render|sandbox|stories-lab)/; // pages that are only there for making things
const SHARE = 0.5; // of the visits have their speed measured, or a busy week would use up what is free for a month
const never = () => () => {};

/** Counts visits, on every page. What is counted, and by whom, is in track.ts. */
export default function Visits() {
  const path = usePathname() ?? "";
  const on = useSyncExternalStore(never, counts, () => false) && !OURS.test(path);
  const answer = useSyncExternalStore(onAnswer, cookies, () => null);

  useEffect(() => {
    if (!on) return;
    welcome();
    document.addEventListener("click", onPress, true);
    document.addEventListener("auxclick", onPress, true);
    document.addEventListener("visibilitychange", onTurn);
    return () => {
      document.removeEventListener("click", onPress, true);
      document.removeEventListener("auxclick", onPress, true);
      document.removeEventListener("visibilitychange", onTurn);
    };
  }, [on]);
  useEffect(() => (on ? visit(path) : undefined), [on, path, answer]);

  return (
    on && (
      <>
        <Analytics />
        <SpeedInsights sampleRate={SHARE} />
      </>
    )
  );
}
