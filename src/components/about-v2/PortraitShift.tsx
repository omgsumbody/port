"use client";

import { useEffect, useRef, useState } from "react";
import type { PortraitGL } from "./portrait-gl";

export type PortraitStyle = { src: string; label: string };

const DURATION = { shatter: 950, smear: 1150 };

/**
 * The portrait, in several styles lined up on the eyes. Hovering moves to the next style,
 * alternating a shatter and a pixel smear. Without WebGL, or with reduced motion, the
 * styles simply cross-fade. Until they are there it stays the first one; `later` says when they may be loaded.
 */
export default function PortraitShift({ styles, className, later }: { styles: PortraitStyle[]; className?: string; later?: (work: () => Promise<void>) => Promise<void> }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [plain, setPlain] = useState(false); // true if they are to cross-fade
  const [gl, setGl] = useState(false); // true once the WebGL canvas has taken over
  const nextRef = useRef<() => void>(() => {});

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0;
    let busy = false;
    let raf = 0;
    let mode: 0 | 1 = 0;
    let renderer: PortraitGL | null = null;
    let cancelled = false;
    // a canvas of its own: a canvas keeps its WebGL context for life
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    canvas.setAttribute("aria-hidden", "true");

    const crossFade = () => {
      setPlain(true);
      nextRef.current = () => {
        current = (current + 1) % styles.length;
        setIndex(current);
      };
    };

    // Decoded and made smaller away from the page's own thread. Twice as big as they are shown is enough for the
    // transitions, and without that much to skip they stay clean.
    const side = Math.min(Math.max(Math.ceil(box.clientWidth * (window.devicePixelRatio || 1) * 2), 480), 1200);
    const load = async (src: string) =>
      createImageBitmap(await (await fetch(src)).blob(), { resizeWidth: side, resizeHeight: side, resizeQuality: "high", premultiplyAlpha: "premultiply" });

    const prepare = async () => {
      if (cancelled) return;
      if (reducedMotion) return crossFade();
      const [{ createPortraitGL }, ...images] = await Promise.all([import("./portrait-gl"), ...styles.map((s) => load(s.src))]);
      if (cancelled) return;
      box.appendChild(canvas);
      try {
        const made = await createPortraitGL(canvas, images);
        for (const image of images) image.close();
        if (cancelled) return made.dispose();
        renderer = made;
      } catch {
        canvas.remove();
        return crossFade();
      }
      renderer.draw(current, current, current, 0, 0, 0);
      setGl(true);
      // Dev-only: draw one moment of a transition, since animation frames pause in hidden tabs.
      if (process.env.NODE_ENV !== "production") {
        (window as unknown as Record<string, unknown>).__portrait = {
          at: (from: number, to: number, other: number, p: number, m: 0 | 1, seed = 7) =>
            renderer?.draw(from, to, other, p, m, seed),
        };
      }

      nextRef.current = () => {
        if (busy || !renderer) return;
        busy = true;
        const from = current;
        const to = (current + 1) % styles.length;
        const other = (current + 2) % styles.length;
        const m = mode;
        mode = mode === 0 ? 1 : 0;
        const seed = Math.random() * 100;
        const duration = m === 0 ? DURATION.shatter : DURATION.smear;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          // quick start, soft landing
          const p = 1 - Math.pow(1 - t, 2.2);
          renderer?.draw(from, to, other, p, m, seed);
          if (t < 1) raf = requestAnimationFrame(tick);
          else {
            current = to;
            setIndex(to);
            busy = false;
          }
        };
        raf = requestAnimationFrame(tick);
      };
    };
    const ready = () => {
      if (!cancelled && box.matches(":hover")) nextRef.current(); // somebody has been pointing at it for a while
    };
    (later ? later(prepare) : prepare()).then(ready, () => {});

    const ro = new ResizeObserver(() => {
      if (!renderer) return;
      renderer.resize();
      if (!busy) renderer.draw(current, current, current, 0, 0, 0);
    });
    ro.observe(box);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer?.dispose();
      canvas.remove();
    };
  }, [styles, later]);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={`Portrait of Harsha, ${styles[index].label}`}
      onPointerEnter={() => nextRef.current()}
      className={`relative overflow-hidden ${className ?? ""}`}
    >
      {/* plain images until WebGL is ready, and in place of it */}
      {(plain ? styles : styles.slice(0, 1)).map((s, i) => (
        <img
          key={s.src}
          src={s.src}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-contain transition-opacity duration-500"
          style={{ opacity: !gl && i === index ? 1 : 0 }}
        />
      ))}
    </div>
  );
}
