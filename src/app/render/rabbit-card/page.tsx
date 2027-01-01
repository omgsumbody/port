"use client";

import { useCallback, useEffect, useState } from "react";
import { SECONDS, VIEW_H, VIEW_W } from "@/components/rabbit/card-video/film";
import RabbitCardScene from "@/components/rabbit/card-video/RabbitCardScene";

// A bare stage for the Rabbit film on the home page. scripts/render-video.mjs asks for one moment after the other through
// window.__scene.seek(seconds). ?play plays it here, ?at=7.5 stops at a moment.
//   node scripts/render-video.mjs --url http://localhost:3000/render/rabbit-card --out public/rabbit/rabbit-card.mp4
//     --poster public/rabbit/rabbit-card-poster.webp --quality 24 --keys 14.9
export default function RenderRabbitCard() {
  const [fonts, setFonts] = useState(false);
  useEffect(() => {
    const inter = getComputedStyle(document.body).getPropertyValue("--font-inter").trim();
    Promise.all([400, 500, 600, 700].map((weight) => document.fonts.load(`${weight} 14px ${inter}`).catch(() => []))).then(() => document.fonts.ready.then(() => setFonts(true)));
  }, []);

  const ready = useCallback((draw: (seconds: number) => void) => {
    // The stage of the Maven film has declared what this looks like.
    window.__scene = { seconds: SECONDS, width: VIEW_W, height: VIEW_H, seek: draw };
    const ask = new URLSearchParams(location.search);
    if (ask.has("at")) draw(Number(ask.get("at")));
    if (!ask.has("play")) return;
    const start = performance.now();
    const next = (now: number) => {
      draw(((now - start) / 1000) % SECONDS);
      requestAnimationFrame(next);
    };
    requestAnimationFrame(next);
  }, []);

  return (
    <div style={{ position: "fixed", left: 0, top: 0, width: VIEW_W, height: VIEW_H, overflow: "hidden", background: "#e9e8e4" }}>
      {/* Keep Next's dev badge out of the picture */}
      <style>{"nextjs-portal{display:none!important}"}</style>
      {fonts && <RabbitCardScene ready={ready} />}
    </div>
  );
}
