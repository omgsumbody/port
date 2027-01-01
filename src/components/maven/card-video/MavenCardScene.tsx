"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useSlideTimeline } from "@/components/stories/clock";

/*
 * The Mesh.ai work card's video: nine seconds of Maven, rebuilt from the prototype's own
 * screens (same colours, icons, copy and states), staged the way the ElevenLabs reel stages
 * product: one component at a time, large, on warm paper, with Maven's gradient only while
 * Maven is working.
 *
 *   0.0  A manager types a short review. The bird wakes at 15 characters and is pressed.
 *   1.4  Maven's gradient blooms from the bird; the box becomes Maven's draft.
 *   2.0  The analysis: two of four. The manager adds what only they know, presses Analyze,
 *        and the new analysis comes back four of four.
 *   4.1  Change Tone: one stop toward diplomatic, Apply, and the reworded review with the
 *        changed words marked.
 *   6.2  The gradient folds into DANA's mark; the results Mesh published for DANA.
 *   8.0  The Maven lockup; the bird drops back into the empty box, which is the first frame.
 *
 * It is one paused timeline scrubbed by a slide clock (see stories/clock.ts), so it renders
 * frame-exact offline (scripts/render-video.mjs) and can also play as a story slide.
 */

export const SCENE_W = 960;
export const SCENE_H = 480;
export const SCENE_SECONDS = 9;

// Mesh's product type and colours, as in the prototype.
const FONT = '"SF Pro Text","SF Pro",-apple-system,BlinkMacSystemFont,var(--font-inter),"Segoe UI",sans-serif';
const BLUE = "#1565BC";
const BLUE_DARK = "#104F95";
const PALE = "#99D2F9";
const RAINBOW_EDGE = "linear-gradient(90deg,#008EF0 1.84%,#EC3B64 34.86%,#FFC200 65.54%,#5CC461 100%)";
const MARK = "rgba(255,194,0,0.28)";

// The portfolio's paper and type for everything around the product.
const PAPER = "#F2F0EB";
const INK = "#121212";
const MUTED = "#77746D";
const SERIF = "var(--font-anthropic-serif), Georgia, serif";
const SANS = "var(--font-anthropic-sans), var(--font-inter), sans-serif";

const DRAFT = "Harshal led onboarding this quarter and kept the team moving. Good work overall.";
const ADDED = " As a result, activation rose from 32% to 41%. Next quarter, I’d like him to bring sales in earlier.";
const PLACEHOLDER =
  "Write at least 15 characters about what they did, then let Maven help shape it. You can also copy from the Mesh generated summary.";
// Maven's more diplomatic version of the finished draft; true marks the words it changed.
const TONE: [string, boolean][] = [
  ["Harshal ", false],
  ["did a great job leading", true],
  [" onboarding this quarter and kept the team moving. As a result, activation rose from 32% to 41%. Next quarter, ", false],
  ["it would be great to see him", true],
  [" bring sales in ", false],
  ["a little", true],
  [" earlier.", false],
];
const RESULTS: [string, string][] = [
  ["60%", "less time per review form"],
  ["215%", "better feedback quality"],
  ["$5,000", "saved per manager, up to"],
];

// Shadows written with the same shape so they can tween into each other.
const SHADOW_REST = "0px 1px 2px 0px rgba(16,24,40,0.06), 0px 0px 0px 0px rgba(16,24,40,0)";
const SHADOW_FLOAT = "0px 2px 6px 0px rgba(16,24,40,0.07), 0px 26px 50px -14px rgba(16,24,40,0.3)";

// The aura's mask opens and closes as a soft-edged circle.
const AURA_MASK = "radial-gradient(circle at var(--ax) var(--ay), #000 calc(var(--ar) - 110px), transparent var(--ar))";
const BLOBS = [
  { x: -170, y: -230, size: 640, color: "rgba(0,142,240,0.55)", to: { x: 70, y: 40, scale: 1.08 } },
  { x: 560, y: -220, size: 600, color: "rgba(236,59,100,0.42)", to: { x: -60, y: 50, scale: 1.05 } },
  { x: 470, y: 210, size: 560, color: "rgba(255,194,0,0.42)", to: { x: -80, y: -30, scale: 1.1 } },
  { x: -120, y: 220, size: 520, color: "rgba(92,196,97,0.34)", to: { x: 60, y: -40, scale: 1.04 } },
  { x: 250, y: -290, size: 460, color: "rgba(16,70,160,0.22)", to: { x: 40, y: 30, scale: 1 } },
  { x: 700, y: 250, size: 420, color: "rgba(150,30,90,0.16)", to: { x: -40, y: -20, scale: 1.06 } },
];

// Paper grain: a static noise tile, which also keeps the gradients from banding once encoded.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const TILE = 96;
const TILES = Array.from({ length: (SCENE_W / TILE) * (SCENE_H / TILE) }, (_, i) => [i % (SCENE_W / TILE), Math.floor(i / (SCENE_W / TILE))]);

// DANA's logo, from their SVG: the mark and the wordmark, kept apart so they can arrive apart.
const DANA_H = 38;
const DANA_K = DANA_H / 109.22;
const DANA_MARK_W = DANA_H;
const DANA_WORD_W = 254 * DANA_K;
const DANA_GAP = (128 - 109.22) * DANA_K;
const DANA_W = DANA_MARK_W + DANA_GAP + DANA_WORD_W;
const DANA_LEFT = (SCENE_W - DANA_W) / 2;
const DANA_TOP = 140;

export default function MavenCardScene() {
  const root = useRef<HTMLDivElement>(null);
  useSlideTimeline((tl) => {
    if (root.current) build(tl, root.current);
  }, root);

  return (
    <div
      ref={root}
      aria-hidden="true"
      style={{ position: "relative", width: SCENE_W, height: SCENE_H, overflow: "hidden", background: PAPER, color: "#333333", fontFamily: FONT, fontSize: 14, lineHeight: "20px" }}
    >
      {/* Paper tiles */}
      <div style={{ position: "absolute", inset: 0 }}>
        {TILES.map(([c, r]) => (
          <div
            key={`${c}-${r}`}
            className="mv-tile"
            style={{
              position: "absolute",
              left: c * TILE + 5,
              top: r * TILE + 5,
              width: TILE - 10,
              height: TILE - 10,
              borderRadius: 22,
              background: "linear-gradient(180deg, rgba(255,255,255,0.5), rgba(255,255,255,0.16))",
              boxShadow: "inset 0 0 0 1px rgba(60,52,36,0.045)",
            }}
          />
        ))}
      </div>

      {/* Maven's aura: only while Maven is working */}
      <div
        className="mv-aura"
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(120deg, #E6EEF9 0%, #F1E9F1 52%, #FAF0E1 100%)",
          maskImage: AURA_MASK,
          WebkitMaskImage: AURA_MASK,
          ...({ "--ax": "0px", "--ay": "0px", "--ar": "0px" } as React.CSSProperties),
        }}
      >
        {BLOBS.map((b) => (
          <div
            key={b.color}
            className="mv-blob"
            style={{ position: "absolute", left: b.x, top: b.y, width: b.size, height: b.size, borderRadius: "50%", background: `radial-gradient(closest-side, ${b.color}, rgba(255,255,255,0))` }}
          />
        ))}
        <div
          className="mv-streak"
          style={{
            position: "absolute",
            left: -420,
            top: 150,
            width: 1700,
            height: 120,
            background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.5) 42%, rgba(255,255,255,0.5) 58%, rgba(255,255,255,0))",
            transform: "rotate(-14deg)",
            filter: "blur(30px)",
          }}
        />
      </div>

      {/* Grain on the paper and the aura only, so the product's whites stay white */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: GRAIN, backgroundSize: "200px 200px", opacity: 0.055, mixBlendMode: "multiply", pointerEvents: "none" }} />

      {/* The product, under one camera */}
      <div className="mv-cam" style={{ position: "absolute", inset: 0 }}>
        <Draft />
        <Panel />
        <div className="mv-ripple" style={{ position: "absolute", left: 0, top: 0, width: 36, height: 36, borderRadius: "50%", background: "rgba(21,101,188,0.3)", opacity: 0 }} />
        <div className="mv-cursor" style={{ position: "absolute", left: 0, top: 0, opacity: 0 }}>
          <svg width="22" height="22" viewBox="0 0 22 22" style={{ display: "block", transform: "translate(-3px,-2px)", filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.28))" }}>
            <path d="M3 2.2 18 11l-6.6 1.4L8.2 19z" fill="#121212" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* The results Mesh published for DANA */}
      <div
        className="mv-orb"
        style={{
          position: "absolute",
          left: DANA_LEFT,
          top: DANA_TOP,
          width: DANA_MARK_W,
          height: DANA_MARK_W,
          borderRadius: "50%",
          background: "radial-gradient(circle at 38% 34%, #47AEF7 0%, #0C8EEC 62%, #0A84E0 100%)",
          opacity: 0,
        }}
      />
      <div className="mv-dana" style={{ position: "absolute", left: DANA_LEFT, top: DANA_TOP, width: DANA_W, height: DANA_H, display: "flex", gap: DANA_GAP }}>
        <svg className="mv-dana-mark" width={DANA_MARK_W} height={DANA_H} viewBox="0 0 109.22 109.22" style={{ display: "block", flex: "none", opacity: 0 }}>
          <circle cx="54.61" cy="54.61" r="54.61" fill="#008ceb" />
          <path
            fill="#fefefe"
            d="M86.43,54.84V70.21c0,1-.43,1.21-1.27.72a28.08,28.08,0,0,0-3.5-1.78,23.73,23.73,0,0,0-11.49-1.53,55.06,55.06,0,0,0-12.44,3.12c-4,1.35-7.92,2.81-12,3.94a33.41,33.41,0,0,1-10.42,1.37,22.12,22.12,0,0,1-11-3.43A2.71,2.71,0,0,1,23,70.2Q23,55.1,23,40c0-.49,0-1.07.44-1.32s.89.16,1.27.41a21,21,0,0,0,12.15,3.6A32.4,32.4,0,0,0,45.94,41c4.16-1.29,8.18-3,12.27-4.45a74.14,74.14,0,0,1,9.77-3,21.21,21.21,0,0,1,16.73,3.09,3.67,3.67,0,0,1,1.75,3.27c0,5,0,10,0,15Z"
          />
        </svg>
        <div className="mv-dana-word" style={{ flex: "none", width: DANA_WORD_W, height: DANA_H, clipPath: "inset(0% 100% 0% 0%)" }}>
          <svg width={DANA_WORD_W} height={DANA_H} viewBox="128 0 254 109.22" style={{ display: "block" }}>
            <g fill="#008ceb" fillRule="evenodd">
              <path d="M151,82.84c7.26.52,15.72-5.12,18.7-8.34,10.36-11.21,10.61-27.42.18-39.16-3.88-4.37-13-9.2-18.77-8.52H130.22V82.77l20.83.07ZM142,70.72V38.87a75,75,0,0,1,9.82,0,15.22,15.22,0,0,1,7.13,2.76c12,8.2,7,27.75-7.33,29.06A71.77,71.77,0,0,1,142,70.72Z" />
              <path d="M334.39,82.94H346.3V70.88h23.63l.07,12h11.91V63c0-6,.5-13.48-1-18.91a23.62,23.62,0,0,0-45.49-.25c-1.6,5.36-1.06,13.05-1.06,19,0,6.72-.07,13.48,0,20.2Zm11.92-24.19c-.07-5-.6-10.35,1.75-14.2a11.61,11.61,0,0,1,10.15-5.77,11.79,11.79,0,0,1,10.08,5.82c2.32,4,1.77,9,1.71,14.16Z" />
              <path d="M198.19,82.93h11.87c0-2.52-.32-10.23.11-12.06h23.54l.08,12.05h11.89c-.06-6.68,0-13.35,0-20,0-5.7.53-13.86-1-18.92a23.63,23.63,0,0,0-45.49-.23c-1.59,5.2-1.05,13.15-1.05,18.94,0,6.68-.15,13.53,0,20.19Zm11.88-24.18c-.08-5-.59-10.42,1.76-14.19a11.71,11.71,0,0,1,20.23,0c2.33,4,1.77,9.08,1.73,14.17Z" />
              <path d="M266.57,48.67,266.4,57c0,7-.34,20.07,0,25.76h11.64c.27-4-.42-32.41.31-33.32,0-5.52,5.77-10.66,11.59-10.68A11.62,11.62,0,0,1,298.06,42c1.48,1.35,3.75,4.43,3.71,7.54.54.31.11,30,.28,33.29H313.7l-.09-33.95c.29-2.66-1.31-6.77-2.34-8.85A23.56,23.56,0,0,0,269,39.67C268,41.72,266.32,45.94,266.57,48.67Z" />
            </g>
          </svg>
        </div>
      </div>
      <p
        className="mv-pub"
        style={{ position: "absolute", left: 0, right: 0, top: DANA_TOP + DANA_H + 14, margin: 0, textAlign: "center", fontFamily: SANS, fontSize: 13, lineHeight: "18px", color: MUTED, letterSpacing: "0.01em", opacity: 0 }}
      >
        Published by Mesh
      </p>
      <div className="mv-stats" style={{ position: "absolute", left: 0, right: 0, top: 244, display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
        {RESULTS.map(([value, label], i) => (
          <div key={value} style={{ display: "flex", alignItems: "stretch" }}>
            {i > 0 && <div className="mv-rule" style={{ width: 1, height: 74, marginTop: 6, background: "#DEDAD1", opacity: 0 }} />}
            <div className="mv-stat" style={{ width: 210, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: 0 }}>
              <span style={{ fontFamily: SERIF, fontSize: 56, lineHeight: "56px", color: INK, letterSpacing: "-0.01em" }}>{value}</span>
              <span style={{ fontFamily: SANS, fontSize: 14.5, lineHeight: "19px", color: MUTED, textAlign: "center" }}>{label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Lockup */}
      <div className="mv-lock" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        {/* The mark, which lands as the box's own Maven button to close the loop */}
        <div className="mv-lock-bird" style={{ position: "relative", flex: "none", width: 42, height: 42, opacity: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mv-lock-icon" src="/maven/bird-header.svg" alt="" width={42} height={42} style={{ display: "block" }} />
          <div
            className="mv-lock-btn"
            style={{ position: "absolute", inset: 0, borderRadius: 4.2, background: "#FFFFFF", boxShadow: "0 4.2px 4.2px rgba(0,0,0,0.08)", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/maven/bird-button.svg" alt="" width={25.2} height={25.2} style={{ display: "block" }} />
          </div>
        </div>
        <span style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span className="mv-lock-name" style={{ fontFamily: SERIF, fontSize: 48, lineHeight: "52px", color: INK, letterSpacing: "-0.01em", opacity: 0 }}>
            Maven
          </span>
          <span className="mv-lock-by" style={{ fontFamily: SANS, fontSize: 18, lineHeight: "24px", color: MUTED, opacity: 0 }}>
            by Mesh.ai
          </span>
        </span>
      </div>
    </div>
  );
}

/** The comments box, which becomes Maven's draft. Built at Mesh's own size; the scene scales it. */
function Draft() {
  return (
    <div className="mv-draft" style={{ position: "absolute", left: 0, top: 0, width: 460 }}>
      <div style={{ position: "relative", height: 22 }}>
        <span className="mv-label-c" style={{ position: "absolute", left: 0, top: 0, fontSize: 12, lineHeight: "16px", fontWeight: 590, color: "#666666" }}>
          Comments*
        </span>
        <span className="mv-label-d" style={{ position: "absolute", left: 0, top: 0, fontSize: 12, lineHeight: "16px", fontWeight: 590, color: "#333333", opacity: 0 }}>
          Your final draft
        </span>
      </div>
      <div className="mv-card" style={{ position: "relative", width: 460, borderRadius: 4, background: "#FFFFFF", border: "1px solid #999999", boxShadow: SHADOW_REST }}>
        {/* While Maven works: the rotating gradient around the draft */}
        <div
          className="mv-spinwrap"
          style={{
            position: "absolute",
            inset: -2.5,
            borderRadius: 10,
            padding: 2.5,
            overflow: "hidden",
            // Only a 2.5px ring shows: the content box is cut out of the mask.
            mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            maskComposite: "exclude",
            WebkitMaskComposite: "xor",
            opacity: 0,
          }}
        >
          <div
            className="mv-spin"
            style={{ position: "absolute", left: "50%", top: "50%", width: 1000, height: 1000, margin: "-500px 0 0 -500px", background: "conic-gradient(from 0deg, #008ef0, #ec3b64, #ffc200, #5cc461, #008ef0)" }}
          />
        </div>
        <div
          className="mv-ring"
          style={{
            position: "absolute",
            inset: -1,
            borderRadius: 8,
            padding: 1,
            background: RAINBOW_EDGE,
            mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            maskComposite: "exclude",
            WebkitMaskComposite: "xor",
            opacity: 0,
          }}
        />
        <div className="mv-head" style={{ height: 0, overflow: "hidden", opacity: 0 }}>
          <div style={{ height: 36, display: "flex", alignItems: "center", gap: 8, padding: "0 12px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/maven/bird-header.svg" alt="" width={20} height={20} style={{ display: "block" }} />
            <span style={{ fontSize: 15, fontWeight: 590, color: "#333333" }}>Maven</span>
            <span style={{ color: "#666666" }}>· How did you complete this goal?</span>
          </div>
          <div style={{ height: 1, background: RAINBOW_EDGE, opacity: 0.14 }} />
        </div>
        <div className="mv-body" style={{ position: "relative", padding: "9px 11px 0", minHeight: 86 }}>
          <p className="mv-ph" style={{ position: "absolute", left: 11, top: 9, right: 11, margin: 0, color: "#999999" }}>
            {PLACEHOLDER}
          </p>
          <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>
            {DRAFT.split("").map((ch, i) => (
              <span key={`d${i}`} className="mv-ch" style={{ opacity: 0 }}>
                {ch}
              </span>
            ))}
            {ADDED.split("").map((ch, i) => (
              <span key={`a${i}`} className="mv-add" style={{ opacity: 0 }}>
                {ch}
              </span>
            ))}
          </p>
        </div>
        <div style={{ position: "relative", height: 46 }}>
          <div style={{ position: "absolute", left: 12, bottom: 8, height: 24, display: "flex", alignItems: "center", gap: 12, color: "#666666" }}>
            <span style={{ width: 16, textAlign: "center", fontWeight: 700, fontSize: 16 }}>B</span>
            <span style={{ width: 16, textAlign: "center", fontStyle: "italic", fontSize: 16, fontFamily: "Georgia, serif" }}>I</span>
            <span style={{ width: 16, textAlign: "center", textDecoration: "underline", fontSize: 15 }}>U</span>
            <span style={{ width: 1, height: 16, background: "#D9D9D9" }} />
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#666666" strokeWidth="1.3" strokeLinecap="round">
              <path d="M7 4.5h9M7 9h9M7 13.5h9" />
              <circle cx="3" cy="4.5" r=".9" fill="#666666" />
              <circle cx="3" cy="9" r=".9" fill="#666666" />
              <circle cx="3" cy="13.5" r=".9" fill="#666666" />
            </svg>
          </div>
          <div
            className="mv-bird"
            style={{ position: "absolute", right: 8, bottom: 6, width: 40, height: 40, borderRadius: 4, background: "#FFFFFF", boxShadow: "0 4px 4px rgba(0,0,0,0.08)", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.4 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/maven/bird-button.svg" alt="" width={24} height={24} style={{ display: "block" }} />
          </div>
        </div>
      </div>

      {/* Maven's actions, under the draft */}
      <div className="mv-actions" style={{ position: "absolute", right: 0, top: 0, height: 32, display: "flex", alignItems: "center", gap: 24, fontWeight: 590, opacity: 0 }}>
        <span className="mv-a-tone" style={{ display: "block", color: BLUE }}>
          Change Tone
        </span>
        <span className="mv-a-reph" style={{ display: "block", color: BLUE }}>
          Rephrase
        </span>
        <span className="mv-a-anal" style={{ display: "block", color: PALE }}>
          Analyze
        </span>
        <span className="mv-a-use" style={{ position: "relative", width: 92, height: 32, borderRadius: 4, background: PALE, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="mv-use-t">Use This</span>
          <span className="mv-use-s" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: 0 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: "#FFFFFF" }} />
            Stop
          </span>
        </span>
      </div>

      {/* Change Tone */}
      <div
        className="mv-pop"
        style={{ position: "absolute", left: 0, top: 0, width: 290, height: 130, borderRadius: 8, background: "#FFFFFF", border: "1px solid #E8F0F7", boxShadow: "0 8px 24px rgba(16,24,40,0.12)", opacity: 0 }}
      >
        <div style={{ position: "absolute", left: 11, top: 9, right: 11, display: "flex", justifyContent: "space-between" }}>
          <span>Direct</span>
          <span>Diplomatic</span>
        </div>
        <div style={{ position: "absolute", left: 11, top: 40, width: 266, height: 24 }}>
          <div style={{ position: "absolute", left: 0, top: 6, width: 266, height: 12, borderRadius: 6, background: "#E8F0F7" }} />
          {[8.5, 69.25, 130, 190.75, 251.5].map((left) => (
            <span key={left} style={{ position: "absolute", left, top: 9, width: 6, height: 6, borderRadius: 3, background: "#FFFFFF" }} />
          ))}
          <span
            className="mv-thumb"
            style={{ position: "absolute", left: 121.5, top: 0.5, width: 23, height: 23, borderRadius: 6, background: "#FFFFFF", border: "1px solid #9FC3E3", boxShadow: "0 1px 3px rgba(16,24,40,0.12)" }}
          />
        </div>
        <div style={{ position: "absolute", left: 0, top: 80, width: 288, height: 1, background: "#E8F0F7" }} />
        <span style={{ position: "absolute", left: 11, top: 89, height: 32, display: "flex", alignItems: "center", color: BLUE, fontWeight: 590 }}>Cancel</span>
        <span
          className="mv-apply"
          style={{ position: "absolute", left: 226, top: 90, width: 56, height: 32, borderRadius: 4, border: `1px solid ${PALE}`, color: PALE, fontWeight: 590, display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          Apply
        </span>
      </div>
    </div>
  );
}

/** Maven's left panel as a card: loading states, the two analyses and the tone response. */
function Panel() {
  const block = { position: "absolute" as const, left: 16, top: 14, right: 16, opacity: 0 };
  return (
    <div
      className="mv-panel"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 320,
        borderRadius: 8,
        background: "linear-gradient(103deg,rgba(0,142,240,.03) 0%,rgba(236,59,100,.03) 34%,rgba(255,194,0,.03) 65%,rgba(92,196,97,.03) 100%), #FFFFFF",
        border: "1px solid #E3E8EE",
        boxShadow: SHADOW_FLOAT,
        overflow: "hidden",
        opacity: 0,
      }}
    >
      <div className="mv-p-l1" style={block}>
        <Loading label="Analyzing your draft..." />
      </div>
      <div className="mv-p-c2" style={block}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="mv-r">
            <p style={{ margin: 0, fontWeight: 590 }}>Points to make the draft better</p>
            <div style={{ position: "relative", height: 16, marginTop: 2, fontSize: 12, lineHeight: "16px" }}>
              <span className="mv-stamp" style={{ position: "absolute", left: 0, top: 0, color: "#666666", whiteSpace: "nowrap" }}>
                Last analyzed · just now
              </span>
              <span className="mv-stale" style={{ position: "absolute", left: 0, top: 0, color: "#8A5A00", whiteSpace: "nowrap", opacity: 0 }}>
                Your draft changed since this analysis
              </span>
            </div>
          </div>
          <p className="mv-r" style={{ margin: 0 }}>
            Well done, Priya! Our analysis shows that your feedback includes:
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
            <Check ok>
              the <b style={{ fontWeight: 590, color: "#014F14" }}>context</b> of what Harshal worked on
            </Check>
            <Check ok>
              what you <b style={{ fontWeight: 590, color: "#014F14" }}>observed</b> about his actions
            </Check>
          </ul>
          <p className="mv-r" style={{ margin: 0 }}>
            To make the most of this feedback, you can add:
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
            <Check>
              the <b style={{ fontWeight: 590, color: "#500000" }}>impact</b> of his work
            </Check>
            <Check>
              suggestions for <b style={{ fontWeight: 590, color: "#500000" }}>next steps</b>
            </Check>
          </ul>
        </div>
      </div>
      <div className="mv-p-l2" style={block}>
        <Loading label="Analyzing your draft..." />
      </div>
      <div className="mv-p-c4" style={block}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="mv-r">
            <p style={{ margin: 0, fontWeight: 590 }}>Well done, your draft is perfect!</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, lineHeight: "16px", color: "#666666" }}>Last analyzed · just now</p>
          </div>
          <p className="mv-r" style={{ margin: 0 }}>
            Your feedback covers all four parts:
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
            <Check ok>
              the <b style={{ fontWeight: 590, color: "#014F14" }}>context</b> of what Harshal worked on
            </Check>
            <Check ok>
              what you <b style={{ fontWeight: 590, color: "#014F14" }}>observed</b> about his actions
            </Check>
            <Check ok>
              the <b style={{ fontWeight: 590, color: "#014F14" }}>impact</b> of his work
            </Check>
            <Check ok>
              suggestions for <b style={{ fontWeight: 590, color: "#014F14" }}>next steps</b>
            </Check>
          </ul>
        </div>
      </div>
      <div className="mv-p-l3" style={block}>
        <Loading label="Being more diplomatic..." />
      </div>
      <div className="mv-p-tone" style={block}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="mv-r" style={{ alignSelf: "flex-start", height: 20, padding: "0 8px", borderRadius: 10, background: "#EEF2F6", color: BLUE_DARK, fontSize: 12, lineHeight: "20px", fontWeight: 590 }}>
            More diplomatic
          </span>
          <p className="mv-r" style={{ margin: 0, fontWeight: 590 }}>
            Tonality has been changed
          </p>
          <p className="mv-r" style={{ margin: 0 }}>
            {TONE.map(([text, changed], i) =>
              changed ? (
                <mark key={i} className="mv-mark" style={{ background: "rgba(255,194,0,0)", color: "inherit", borderRadius: 2, padding: "0 1px" }}>
                  {text}
                </mark>
              ) : (
                <span key={i}>{text}</span>
              ),
            )}
          </p>
          <div className="mv-r" style={{ display: "flex", justifyContent: "flex-end", gap: 4, margin: "4px -4px 0 0", color: "#666666" }}>
            {[
              <path key="u" d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />,
              <path key="d" d="M17 14V2M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />,
              <path key="c" d="M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />,
            ].map((p) => (
              <span key={p.key} style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  {p}
                </svg>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Loading({ label }: { label: string }) {
  return (
    <div>
      <p
        className="mv-shim"
        style={{
          margin: 0,
          fontWeight: 590,
          color: "transparent",
          background: "linear-gradient(90deg, #333 0%, #333 35%, #8fb4e0 50%, #333 65%, #333 100%)",
          backgroundSize: "200% 100%",
          backgroundPosition: "100% 0",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
        }}
      >
        {label}
      </p>
      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        {["94%", "86%", "62%"].map((w) => (
          <div key={w} className="mv-bar" style={{ height: 10, width: w, borderRadius: 5, background: "#E7ECF1" }} />
        ))}
      </div>
    </div>
  );
}

function Check({ ok = false, children }: { ok?: boolean; children: React.ReactNode }) {
  return (
    <li className="mv-r" style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
      {ok ? (
        <svg width="13" height="13" viewBox="24 95.5 13 13" style={{ flex: "none", marginTop: 3.5 }}>
          <rect x="24" y="95.5" width="13" height="13" rx="6.5" fill="#CDFFCD" />
          <path
            d="M32.8577 99.6811L29.2177 103.321L28.0539 102.157C27.8125 101.916 27.4225 101.916 27.1811 102.157C26.9396 102.399 26.9396 102.789 27.1811 103.03L28.7844 104.633C29.0258 104.875 29.4158 104.875 29.6573 104.633L33.7368 100.554C33.9782 100.312 33.9782 99.9225 33.7368 99.6811C33.4954 99.4396 33.0992 99.4396 32.8577 99.6811Z"
            fill="#158F24"
          />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="24 195.5 13 13" style={{ flex: "none", marginTop: 3.5 }}>
          <rect x="24" y="195.5" width="13" height="13" rx="6.5" fill="#FFCDCD" />
          <path
            d="M31.655 199.695L30.395 200.955L29.135 199.695C28.875 199.435 28.455 199.435 28.195 199.695C27.935 199.955 27.935 200.375 28.195 200.635L29.455 201.895L28.195 203.155C27.935 203.415 27.935 203.835 28.195 204.095C28.455 204.355 28.875 204.355 29.135 204.095L30.395 202.835L31.655 204.095C31.915 204.355 32.335 204.355 32.595 204.095C32.855 203.835 32.855 203.415 32.595 203.155L31.335 201.895L32.595 200.635C32.855 200.375 32.855 199.955 32.595 199.695C32.335 199.442 31.9083 199.442 31.655 199.695Z"
            fill="#A12626"
          />
        </svg>
      )}
      <span>{children}</span>
    </li>
  );
}

// ---------------------------------------------------------------------------------------------
// The timeline

type Pt = { x: number; y: number };

function build(tl: gsap.core.Timeline, root: HTMLDivElement) {
  const q = (s: string) => root.querySelector(s) as HTMLElement;
  const qa = (s: string, within: Element = root) => Array.from(within.querySelectorAll<HTMLElement>(s));
  // Every move is a flat 2D transform, so text re-rasterises sharp at each scale.
  const to = (at: number, target: gsap.TweenTarget, vars: gsap.TweenVars) => tl.to(target, { force3D: false, ...vars }, at);
  const fromTo = (at: number, target: gsap.TweenTarget, from: gsap.TweenVars, vars: gsap.TweenVars) =>
    tl.fromTo(target, { force3D: false, ...from }, { force3D: false, immediateRender: false, ...vars }, at);
  const set = (at: number, target: gsap.TweenTarget, vars: gsap.TweenVars) => tl.set(target, { force3D: false, ...vars }, at);

  const draft = q(".mv-draft");
  const card = q(".mv-card");
  const head = q(".mv-head");
  const ring = q(".mv-ring");
  const spinwrap = q(".mv-spinwrap");
  const spin = q(".mv-spin");
  const bird = q(".mv-bird");
  const ph = q(".mv-ph");
  const chars = qa(".mv-ch");
  const added = qa(".mv-add");
  const labelC = q(".mv-label-c");
  const labelD = q(".mv-label-d");
  const actions = q(".mv-actions");
  const aTone = q(".mv-a-tone");
  const aReph = q(".mv-a-reph");
  const aAnal = q(".mv-a-anal");
  const aUse = q(".mv-a-use");
  const useT = q(".mv-use-t");
  const useS = q(".mv-use-s");
  const pop = q(".mv-pop");
  const thumb = q(".mv-thumb");
  const apply = q(".mv-apply");
  const panel = q(".mv-panel");
  const l1 = q(".mv-p-l1");
  const c2 = q(".mv-p-c2");
  const l2 = q(".mv-p-l2");
  const c4 = q(".mv-p-c4");
  const l3 = q(".mv-p-l3");
  const toneBlock = q(".mv-p-tone");
  const stamp = q(".mv-stamp");
  const stale = q(".mv-stale");
  const marks = qa(".mv-mark");
  const cam = q(".mv-cam");
  const cursor = q(".mv-cursor");
  const ripple = q(".mv-ripple");
  const aura = q(".mv-aura");
  const blobs = qa(".mv-blob");
  const streak = q(".mv-streak");
  const tiles = qa(".mv-tile");
  const orb = q(".mv-orb");
  const dana = q(".mv-dana");
  const danaMark = q(".mv-dana-mark");
  const danaWord = q(".mv-dana-word");
  const pub = q(".mv-pub");
  const stats = qa(".mv-stat");
  const rules = qa(".mv-rule");
  const lockBird = q(".mv-lock-bird");
  const lockIcon = q(".mv-lock-icon");
  const lockBtn = q(".mv-lock-btn");
  const lockName = q(".mv-lock-name");
  const lockBy = q(".mv-lock-by");

  // ---- Measure the layout at 1:1 (the stage may itself be scaled on the page) ----
  const k = root.getBoundingClientRect().width / SCENE_W || 1;
  gsap.set(draft, { x: 0, y: 0, scale: 1, transformOrigin: "0 0", force3D: false });
  const origin = draft.getBoundingClientRect();
  const local = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: (r.left - origin.left) / k, y: (r.top - origin.top) / k, w: r.width / k, h: r.height / k };
  };
  const LABEL = 22;
  const HEAD = 37;
  const bodyH = (card.getBoundingClientRect().height / k) - 2; // header still collapsed
  const cardOpenH = bodyH + HEAD + 2;
  const actionsTop = LABEL + cardOpenH + 10;
  gsap.set(actions, { top: actionsTop });
  const tone = local(aTone);
  const anal = local(aAnal);
  const popLeft = tone.x - 11;
  const popTop = actionsTop - 130 - 8;
  gsap.set(pop, { left: popLeft, top: popTop, transformOrigin: "0% 100%" });
  const birdL = local(bird);

  // Poses: B1 the comments box alone, large; B3 Maven's two halves side by side.
  const S1 = 1.4;
  const X1 = (SCENE_W - 460 * S1) / 2;
  const Y1 = (SCENE_H - (LABEL + bodyH + 2) * S1) / 2;
  const S3 = 1.08;
  const PANEL_W = 320 * S3;
  const GAP = 26;
  const MX = (SCENE_W - (PANEL_W + GAP + 460 * S3)) / 2;
  const X3 = MX + PANEL_W + GAP;
  const Y3 = (SCENE_H - (actionsTop + 32) * S3) / 2;
  const at1 = (p: Pt): Pt => ({ x: X1 + p.x * S1, y: Y1 + p.y * S1 });
  const at3 = (p: Pt): Pt => ({ x: X3 + p.x * S3, y: Y3 + p.y * S3 });
  const center = (r: { x: number; y: number; w: number; h: number }): Pt => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

  const birdAt = at1(center(birdL));
  const analAt = at3(center(anal));
  const toneAt = at3(center(tone));
  const thumbAt = (stop: number) => at3({ x: popLeft + 11 + 11.5 + stop * 60.75, y: popTop + 40 + 12 });
  const applyAt = at3({ x: popLeft + 226 + 28, y: popTop + 90 + 16 });
  const orbAt: Pt = { x: DANA_LEFT + DANA_MARK_W / 2, y: DANA_TOP + DANA_H / 2 };

  // Panel heights per state (its blocks are absolutely placed, so each is measured alone).
  const panelH = (el: HTMLElement) => el.offsetHeight + 28;
  const hL = panelH(l1);
  const hC2 = panelH(c2);
  const hC4 = panelH(c4);
  const hTone = panelH(toneBlock);
  const panelTop = Y3 + LABEL * S3;

  // Lockup bird: where it sits, and where the box's bird is.
  const lb = lockBird.getBoundingClientRect();
  const rootR = root.getBoundingClientRect();
  const lockAt: Pt = { x: (lb.left - rootR.left) / k + lb.width / k / 2, y: (lb.top - rootR.top) / k + lb.height / k / 2 };

  // ---- The first frame (also the last) ----
  gsap.set(draft, { x: X1, y: Y1, scale: S1, opacity: 1, filter: "blur(0px)" });
  gsap.set(panel, { x: MX - 18, y: panelTop, scale: S3, transformOrigin: "0 0", height: hL, force3D: false });
  gsap.set(cam, { transformOrigin: `${birdAt.x}px ${birdAt.y}px`, scale: 1, force3D: false });
  gsap.set(aura, { "--ax": `${birdAt.x}px`, "--ay": `${birdAt.y}px`, "--ar": "0px" });
  gsap.set(bird, { transformOrigin: "50% 50%", scale: 1 });
  gsap.set([aAnal, aTone], { transformOrigin: "50% 50%" });
  gsap.set(aUse, { transformOrigin: "50% 50%" });
  gsap.set(apply, { transformOrigin: "50% 50%" });
  gsap.set(cursor, { x: 905, y: 430 });
  gsap.set(qa(".mv-r", c2).concat(qa(".mv-r", c4), qa(".mv-r", toneBlock)), { opacity: 0 });
  gsap.set(lockBird, { transformOrigin: "50% 50%" });

  const press = (at: number, el: HTMLElement, p: Pt, amount = 0.94) => {
    to(at, el, { scale: amount, duration: 0.07, ease: "power2.in" });
    to(at + 0.07, el, { scale: 1, duration: 0.18, ease: "back.out(3)" });
    set(at + 0.02, ripple, { x: p.x - 18, y: p.y - 18, scale: 0.3, opacity: 0.55 });
    to(at + 0.02, ripple, { scale: 1.8, opacity: 0, duration: 0.5, ease: "power2.out" });
  };
  const glide = (at: number, p: Pt, duration: number) => {
    to(at, cursor, { x: p.x, duration, ease: "power3.inOut" });
    to(at, cursor, { y: p.y, duration, ease: "power2.inOut" });
  };
  const shimmer = (at: number, el: HTMLElement, duration: number) =>
    fromTo(at, el.querySelector(".mv-shim"), { backgroundPosition: "100% 0" }, { backgroundPosition: "-100% 0", duration, ease: "none" });
  const reveal = (at: number, block: HTMLElement, stagger = 0.045) => {
    set(at, block, { opacity: 1 });
    fromTo(at, qa(".mv-r", block), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.32, stagger, ease: "power2.out" });
  };

  // ---- 1. The draft (0.0 to 1.4) ----
  to(0, cam, { scale: 1.035, duration: 1.38, ease: "sine.inOut" });
  set(0.12, ph, { opacity: 0 });
  to(0.12, chars, { opacity: 1, duration: 0.14, stagger: 0.0115, ease: "none" });
  to(0.42, bird, { opacity: 1, duration: 0.25, ease: "power2.out" }); // 15 characters in
  to(0.78, cursor, { opacity: 1, duration: 0.15, ease: "power1.out" });
  glide(0.8, { x: birdAt.x - 2, y: birdAt.y + 2 }, 0.5);
  press(1.32, bird, birdAt, 0.9);

  // ---- 2. Maven wakes (1.4 to 2.0) ----
  to(1.38, aura, { "--ar": "1150px", duration: 0.95, ease: "power3.out" });
  blobs.forEach((b, i) => to(1.38, b, { ...BLOBS[i].to, duration: 5.4, ease: "sine.inOut" }));
  to(1.38, streak, { x: 300, duration: 5.4, ease: "none" });
  to(1.4, cam, { scale: 1, duration: 0.8, ease: "power2.inOut" });
  to(1.44, cursor, { opacity: 0, x: "+=8", y: "+=10", duration: 0.22, ease: "power1.in" });
  to(1.46, bird, { opacity: 0, scale: 0.6, duration: 0.22, ease: "power2.in" });
  to(1.5, ring, { opacity: 1, duration: 0.4, ease: "power2.out" });
  fromTo(1.5, card, { borderColor: "rgba(153,153,153,1)", borderRadius: 4, boxShadow: SHADOW_REST }, { borderColor: "rgba(153,153,153,0)", borderRadius: 8, boxShadow: SHADOW_FLOAT, duration: 0.45, ease: "power2.out" });
  fromTo(1.55, head, { height: 0, opacity: 0 }, { height: HEAD, opacity: 1, duration: 0.45, ease: "power3.out" });
  to(1.55, labelC, { opacity: 0, duration: 0.2 });
  to(1.62, labelD, { opacity: 1, duration: 0.25 });

  // ---- 3. Analysis (2.0 to 4.1) ----
  to(2.0, draft, { x: X3, y: Y3, scale: S3, duration: 0.6, ease: "power3.inOut" });
  set(2.2, l1, { opacity: 1 });
  to(2.2, panel, { opacity: 1, x: MX, duration: 0.55, ease: "expo.out" });
  shimmer(2.2, l1, 0.9);
  fromTo(2.3, actions, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
  to(2.55, l1, { opacity: 0, duration: 0.12 });
  to(2.55, panel, { height: hC2, duration: 0.42, ease: "expo.out" });
  reveal(2.57, c2, 0.04);
  // The manager adds what only they know.
  to(2.85, added, { opacity: 1, duration: 0.12, stagger: 0.0058, ease: "none" });
  to(2.9, stamp, { opacity: 0, duration: 0.18 });
  to(2.95, stale, { opacity: 1, duration: 0.2 });
  to(2.9, aAnal, { color: BLUE, duration: 0.2 });
  to(2.9, aUse, { backgroundColor: BLUE, duration: 0.2 });
  set(3.22, cursor, { x: analAt.x + 70, y: analAt.y + 64 });
  to(3.22, cursor, { opacity: 1, duration: 0.12 });
  glide(3.25, analAt, 0.3);
  press(3.58, aAnal, analAt);
  to(3.62, c2, { opacity: 0, duration: 0.14 });
  to(3.63, l2, { opacity: 1, duration: 0.1 });
  shimmer(3.62, l2, 0.9);
  to(3.62, panel, { height: hL, duration: 0.35, ease: "expo.out" });
  to(3.66, aAnal, { color: PALE, duration: 0.2 });
  to(3.86, l2, { opacity: 0, duration: 0.12 });
  to(3.86, panel, { height: hC4, duration: 0.42, ease: "expo.out" });
  reveal(3.88, c4);

  // ---- 4. Change Tone (4.1 to 6.2) ----
  glide(4.1, toneAt, 0.22);
  press(4.34, aTone, toneAt, 0.95);
  to(4.36, aTone, { color: BLUE_DARK, duration: 0.15 });
  fromTo(4.37, pop, { opacity: 0, scale: 0.96, y: 6 }, { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: "expo.out" });
  glide(4.5, thumbAt(2), 0.2);
  to(4.74, thumb, { x: 60.75, duration: 0.24, ease: "power2.inOut" });
  to(4.74, cursor, { x: thumbAt(3).x, duration: 0.24, ease: "power2.inOut" });
  to(4.9, apply, { borderColor: BLUE, color: BLUE, duration: 0.15 });
  glide(5.0, applyAt, 0.2);
  press(5.22, apply, applyAt);
  // Maven works: everything else waits, Use This becomes Stop, the gradient turns around the draft.
  const busy = 5.26;
  to(busy, pop, { opacity: 0, scale: 0.97, duration: 0.12, ease: "power2.in" });
  to(busy, aTone, { color: PALE, duration: 0.15 });
  to(busy, aReph, { color: PALE, duration: 0.15 });
  to(busy, useT, { opacity: 0, duration: 0.12 });
  to(busy, useS, { opacity: 1, duration: 0.12 });
  to(busy, ring, { opacity: 0, duration: 0.12 });
  to(busy, spinwrap, { opacity: 0.55, duration: 0.12 });
  fromTo(busy, spin, { rotation: 0 }, { rotation: 220, duration: 0.6, ease: "none" });
  to(busy + 0.04, cursor, { opacity: 0, duration: 0.2 });
  to(busy, c4, { opacity: 0, duration: 0.12 });
  to(busy + 0.02, l3, { opacity: 1, duration: 0.1 });
  shimmer(busy, l3, 0.9);
  to(busy, panel, { height: hL, duration: 0.35, ease: "expo.out" });
  const back = 5.54;
  to(back, l3, { opacity: 0, duration: 0.12 });
  to(back, panel, { height: hTone, duration: 0.45, ease: "expo.out" });
  reveal(back + 0.02, toneBlock, 0.05);
  to(back, spinwrap, { opacity: 0, duration: 0.18 });
  to(back, ring, { opacity: 1, duration: 0.18 });
  to(back, [aTone, aReph], { color: BLUE, duration: 0.2 });
  to(back, useT, { opacity: 1, duration: 0.15 });
  to(back, useS, { opacity: 0, duration: 0.15 });
  to(back + 0.2, marks, { backgroundColor: MARK, duration: 0.3, stagger: 0.07, ease: "power1.out" });

  // ---- 5. The results, for DANA (6.2 to 7.95) ----
  fromTo(6.2, panel, { filter: "blur(0px)" }, { opacity: 0, y: panelTop - 6, filter: "blur(6px)", duration: 0.3, ease: "power2.in" });
  fromTo(6.24, draft, { filter: "blur(0px)" }, { opacity: 0, y: Y3 - 6, filter: "blur(6px)", duration: 0.3, ease: "power2.in" });
  to(6.25, aura, { "--ar": "0px", "--ax": `${orbAt.x}px`, "--ay": `${orbAt.y}px`, duration: 0.58, ease: "power3.inOut" });
  const delays = tiles.map((t) => {
    const r = { x: parseFloat(t.style.left) + 43, y: parseFloat(t.style.top) + 43 };
    return Math.hypot(r.x - orbAt.x, r.y - orbAt.y) / 1100;
  });
  fromTo(6.3, tiles, { opacity: 0.2, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.55, ease: "power2.out", stagger: (i: number) => delays[i] * 0.5 });
  fromTo(6.5, orb, { opacity: 0, scale: 2.6 }, { opacity: 1, scale: 1, duration: 0.34, ease: "power3.out" });
  to(6.78, danaMark, { opacity: 1, duration: 0.12 });
  to(6.84, orb, { opacity: 0, duration: 0.14 });
  fromTo(6.84, danaWord, { clipPath: "inset(0% 100% 0% 0%)", x: -8 }, { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 0.5, ease: "expo.out" });
  fromTo(6.98, pub, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
  fromTo(7.04, stats, { opacity: 0, y: 14, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, stagger: 0.09, ease: "expo.out" });
  fromTo(7.12, rules, { opacity: 0, scaleY: 0.4 }, { opacity: 1, scaleY: 1, duration: 0.4, stagger: 0.09, ease: "power2.out" });
  fromTo(7.86, [dana, pub, ...stats, ...rules], { filter: "blur(0px)" }, { opacity: 0, y: "-=8", filter: "blur(6px)", duration: 0.26, stagger: 0.02, ease: "power2.in" });

  // Back to the first frame's state while nothing of it is on screen.
  const reset = 6.7;
  set(reset, draft, { x: X1, y: Y1, scale: S1, filter: "blur(0px)" });
  set(reset, card, { borderColor: "rgba(153,153,153,1)", borderRadius: 4, boxShadow: SHADOW_REST });
  set(reset, [ring, spinwrap], { opacity: 0 });
  set(reset, head, { height: 0, opacity: 0 });
  set(reset, labelC, { opacity: 1 });
  set(reset, labelD, { opacity: 0 });
  set(reset, [...chars, ...added], { opacity: 0 });
  set(reset, ph, { opacity: 1 });
  set(reset, bird, { opacity: 0, scale: 1 });
  set(reset, actions, { opacity: 0 });
  set(reset, aAnal, { color: PALE });
  set(reset, aUse, { backgroundColor: PALE });
  set(reset, stamp, { opacity: 1 });
  set(reset, stale, { opacity: 0 });
  set(reset, panel, { x: MX - 18, y: panelTop, filter: "blur(0px)", height: hL });
  set(reset, [l1, c2, l2, c4, l3, toneBlock], { opacity: 0 });
  set(reset, qa(".mv-r", c2).concat(qa(".mv-r", c4), qa(".mv-r", toneBlock)), { opacity: 0 });
  set(reset, marks, { backgroundColor: "rgba(255,194,0,0)" });
  set(reset, thumb, { x: 0 });
  set(reset, apply, { borderColor: PALE, color: PALE });
  set(reset, pop, { opacity: 0 });
  set(6.9, blobs, { x: 0, y: 0, scale: 1 });
  set(6.9, streak, { x: 0 });
  set(6.9, aura, { "--ax": `${birdAt.x}px`, "--ay": `${birdAt.y}px`, "--ar": "0px" });
  set(6.9, cursor, { x: 905, y: 430 });

  // ---- 6. Lockup, and back into the box (7.95 to 9.0) ----
  fromTo(7.98, lockBird, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.36, ease: "back.out(2)" });
  fromTo(8.04, lockName, { opacity: 0, x: -8, filter: "blur(6px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.42, ease: "expo.out" });
  fromTo(8.12, lockBy, { opacity: 0, x: -6, filter: "blur(6px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.42, ease: "expo.out" });
  to(8.48, [lockName, lockBy], { opacity: 0, x: -6, filter: "blur(4px)", duration: 0.16, ease: "power2.in" });
  // The mark flies to the box's button and becomes it: same size, same place, same 40% (disabled).
  to(8.5, lockBird, { x: birdAt.x - lockAt.x, y: birdAt.y - lockAt.y, scale: (40 * S1) / 42, duration: 0.42, ease: "power3.inOut" });
  to(8.6, lockIcon, { opacity: 0, duration: 0.2, ease: "power1.inOut" });
  to(8.6, lockBtn, { opacity: 1, duration: 0.2, ease: "power1.inOut" });
  to(8.72, lockBird, { opacity: 0.4, duration: 0.2, ease: "power1.inOut" });
  fromTo(8.62, draft, { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.33, ease: "power2.out" });
  set(8.96, bird, { opacity: 0.4 });
  set(8.96, lockBird, { opacity: 0 });

  // Exactly nine seconds, so the last frame hands straight to the first.
  tl.set({}, {}, SCENE_SECONDS);
}
