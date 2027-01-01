"use client";

import { useEffect, useRef } from "react";
import { goDark } from "@/components/rabbit/card-video/motion";
import { Shared } from "@/components/rabbit/card-video/pages";
import { Table, Windows } from "@/components/rabbit/stories/pages";
import { FINISHED } from "@/components/rabbit/card-video/table";
import { ACROSS, DOWN, WINDOW } from "@/components/rabbit/stories/story";

// The four pages of the story for phones, light and dark, as they are photographed for public/rabbit/story. They are pictures there,
// since a phone needs a second to build them. After a change of the pages, scripts/render-rabbit-pages.mjs takes them again.

export default function RenderRabbitPages() {
  const night = useRef<HTMLDivElement>(null);
  useEffect(() => {
    goDark(night.current!);
    void document.fonts.ready.then(() => (document.body.dataset.ready = "yes"));
  }, []);
  const high = DOWN + WINDOW.h;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 2 * ACROSS, height: 2 * high, fontFamily: "var(--font-inter), sans-serif", letterSpacing: "-0.01em", textRendering: "geometricPrecision" }}>
      <style>{"nextjs-portal{display:none!important}"}</style>
      <Shared />
      {[0, 1].map((dark) => (
        <div key={dark} ref={dark ? night : undefined} style={{ position: "absolute", left: -WINDOW.x, top: dark * high }}>
          <Windows />
          <Table>{FINISHED}</Table>
        </div>
      ))}
    </div>
  );
}
