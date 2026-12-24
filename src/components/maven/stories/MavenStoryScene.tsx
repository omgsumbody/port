"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { useSlideTimeline } from "@/components/stories/clock";
import { FLOWS, HERO } from "@/components/maven/content";

/*
 * Maven's story for the phone version: three short films in the language of the Mesh.ai work
 * card's video (card-video/MavenCardSceneV2.tsx), recomposed for a portrait screen. Each one
 * plays against the story player's clock, so holding, pausing and tapping back move it too.
 *
 *   1  Rephrase, 7.5s. A manager types a short review and opens Maven. Rephrase rewords it and
 *      marks the words it changed.
 *   2  Change tone, 7.5s. Opens on the frame story 1 ends on. One stop toward diplomatic: the same
 *      review, said more warmly, with the changed words marked.
 *   3  Analyze, 8s. Opens on Maven's analysis, two of four. The manager adds the impact and the
 *      next step; four of four. The gradient folds into DANA's mark and the results Mesh
 *      published hold to the end.
 *
 * Built at 390 x 700 and scaled to fit the story. The paper and the gradient run past the edges,
 * so whatever room is left around the film is filled.
 */

export type StoryNumber = 1 | 2 | 3;
export const STORY_W = 390;
export const STORY_H = 700;
export const STORY_SECONDS: Record<StoryNumber, number> = { 1: 7.5, 2: 7.5, 3: 8 };
const TOTAL_SECONDS = STORY_SECONDS[1] + STORY_SECONDS[2] + STORY_SECONDS[3];
const STARTS_AT: Record<StoryNumber, number> = { 1: 0, 2: STORY_SECONDS[1], 3: STORY_SECONDS[1] + STORY_SECONDS[2] };

// Mesh's product type and colours, as in the card's video. Contrast on white: BLUE 5.8:1, ACTIVE 11.3:1.
const FONT = '"SF Pro Text","SF Pro",-apple-system,BlinkMacSystemFont,var(--font-inter),"Segoe UI",sans-serif';
const BLUE = "#1565BC";
const BLUE_DARK = "#104F95";
const ACTIVE = "#0B3A70";
const PRESS_BG = "#DCE8F6";
const BIRD_PRESS = "#DCEAFB";
const DISABLED = "#6B7685";
const PLACEHOLDER_INK = "#767676";
const RAINBOW_EDGE = "linear-gradient(90deg,#008EF0 1.84%,#EC3B64 34.86%,#FFC200 65.54%,#5CC461 100%)";
const MARK = "rgba(255,194,0,0.3)";
const MARK_OFF = "rgba(255,194,0,0)";

// The portfolio's paper and type around the product.
const PAPER = "#F2F0EB";
const INK = "#121212";
const MUTED = "#66635C";
const SERIF = "var(--font-anthropic-serif), Georgia, serif";
const SANS = "var(--font-anthropic-sans), var(--font-inter), sans-serif";

const SHADOW_REST = "0px 1px 2px 0px rgba(16,24,40,0.06), 0px 0px 0px 0px rgba(16,24,40,0)";
const SHADOW_FLOAT = "0px 2px 6px 0px rgba(16,24,40,0.07), 0px 26px 50px -14px rgba(16,24,40,0.3)";
const SHADOW_POP = "0 0 0 1px rgba(16,24,40,0.06), 0 2px 4px rgba(16,24,40,0.08), 0 16px 36px -6px rgba(16,24,40,0.3), 0 30px 60px -18px rgba(16,24,40,0.24)";
const CARD_REST = { borderColor: "rgba(153,153,153,1)", borderRadius: 4, boxShadow: SHADOW_REST };
const CARD_FLOAT = { borderColor: "rgba(153,153,153,0)", borderRadius: 8, boxShadow: SHADOW_FLOAT };

// Layout. The product sits in the top 600px; the caption has the band below it.
const VIEW_H = 600;
const VIEW_MASK = "linear-gradient(to bottom, #000 calc(100% - 44px), transparent)";
const DW = 342; // the draft's width: the screen less 24px each side
const STACK_X = 24;
const STACK_Y = 104; // clear of the story's bars and header
const MARGIN = 14; // the least room the camera leaves either side of what it looks at
const HEAD = 37;
const FOCUS = { x: 195, y: 330 }; // where the camera puts whatever it looks at
const BLEED = 360;

// The slider's five stops, as centres along its 266px track (as in the prototype).
const STOPS = [11.5, 72.25, 133, 193.75, 254.5];

// The same review as the card's video.
const DRAFT = "Harshal led onboarding this quarter and kept the team moving. Good work overall.";
const ADDED = " As a result, activation rose from 32% to 41%. Next quarter, I’d like him to bring sales in earlier.";
const PLACEHOLDER =
  "Write at least 15 characters about what they did, then let Maven help shape it. You can also copy from the Mesh generated summary.";
// Maven's versions of the draft; true marks the words it changed. Rephrase rewords, it never adds.
const REPHRASED: [string, boolean][] = [
  ["This quarter, ", true],
  ["Harshal led onboarding and kept the team moving. ", false],
  ["Strong", true],
  [" work overall.", false],
];
const DIPLOMATIC: [string, boolean][] = [
  ["Harshal ", false],
  ["did a great job leading", true],
  [" onboarding this quarter and kept the team moving. ", false],
  ["Thank you for the", true],
  [" good work.", false],
];

const DESCRIPTIONS: Record<StoryNumber, string> = {
  1: "Rephrase: a manager writes a short review, opens Maven and presses Rephrase. Maven rewords it and marks the words it changed.",
  2: "Change tone: the manager moves the tone one stop toward diplomatic. Maven returns the same review, said more warmly, with the changed words marked.",
  3: `Analyze: Maven finds two of the four parts of useful feedback. The manager adds the impact and a next step, and the analysis comes back four of four. Mesh published these results for DANA: ${HERO.stats
    .map((s) => `${s.value} ${s.label}`)
    .join("; ")}.`,
};

const AURA_GROUND = "linear-gradient(160deg, #E6EEF9 0%, #F1E9F1 52%, #FAF0E1 100%)";
const AURA_MASK = "radial-gradient(circle at var(--ax) var(--ay), #000 calc(var(--ar) - 110px), transparent var(--ar))";
const BLOBS = [
  { x: -220, y: -140, size: 540, color: "rgba(0,142,240,0.55)", to: { x: 70, y: 60, scale: 1.1 } },
  { x: 170, y: -40, size: 500, color: "rgba(236,59,100,0.42)", to: { x: -60, y: 70, scale: 1.06 } },
  { x: 110, y: 430, size: 520, color: "rgba(255,194,0,0.42)", to: { x: -70, y: -50, scale: 1.12 } },
  { x: -230, y: 360, size: 480, color: "rgba(92,196,97,0.34)", to: { x: 60, y: -40, scale: 1.05 } },
  { x: 40, y: -280, size: 440, color: "rgba(16,70,160,0.22)", to: { x: 40, y: 50, scale: 1 } },
  { x: 220, y: 560, size: 400, color: "rgba(150,30,90,0.16)", to: { x: -40, y: -30, scale: 1.08 } },
];
const STREAK_TRAVEL = 300;

// A still picture of noise. Made by an SVG filter, the browser worked it out anew for every frame in which anything moved over it.
const GRAIN = "url(/maven/story-grain.webp)";
const TILE_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='0.5'/><stop offset='1' stop-color='#fff' stop-opacity='0.16'/></linearGradient></defs><rect x='5.5' y='5.5' width='85' height='85' rx='22' fill='url(#g)' stroke='rgba(60,52,36,0.05)'/></svg>";
const TILES = `url("data:image/svg+xml,${encodeURIComponent(TILE_SVG)}")`;

// DANA's logo, from their SVG: the mark and the wordmark, kept apart so they can arrive apart.
const DANA_H = 34;
const DANA_K = DANA_H / 109.22;
const DANA_WORD_W = 254 * DANA_K;
const DANA_GAP = (128 - 109.22) * DANA_K;
const DANA_W = DANA_H + DANA_GAP + DANA_WORD_W;
const DANA_LEFT = (STORY_W - DANA_W) / 2;
const DANA_TOP = 138;

const px = (n: number) => `${n}px`;

// ─── The slide: fonts first, then the film, scaled to fit ───

let fontsReady = false;
let fontsLoading: Promise<void> | null = null;

/** Loads every face the films measure with; they lay out their text once, when they mount. */
export function loadStoryFonts() {
  if (!fontsLoading) {
    const css = getComputedStyle(document.body);
    const family = (name: string) => css.getPropertyValue(name).trim();
    const faces = [
      ["--font-inter", "400 14px"],
      ["--font-inter", "600 14px"],
      ["--font-inter", "700 16px"],
      ["--font-anthropic-serif", "400 24px"],
      ["--font-anthropic-sans", "400 14px"],
      ["--font-anthropic-sans", "500 14px"],
    ]
      .map(([name, size]) => (family(name) ? `${size} ${family(name)}` : ""))
      .filter(Boolean);
    fontsLoading = Promise.all(faces.map((face) => document.fonts.load(face).catch(() => [])))
      .then(() => document.fonts.ready)
      .then(() => {
        fontsReady = true;
      });
  }
  return fontsLoading;
}

/** One of Maven's stories as a story slide: the 390 x 700 film, scaled to the slide. */
export function MavenStorySlide({ story }: { story: StoryNumber }) {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(fontsReady);

  useEffect(() => {
    if (ready) return;
    let live = true;
    void loadStoryFonts().then(() => {
      if (live) setReady(true);
    });
    return () => {
      live = false;
    };
  }, [ready]);

  useLayoutEffect(() => {
    const el = box.current;
    const inner = stage.current;
    if (!el || !inner) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const k = Math.min(w / STORY_W, h / STORY_H);
      inner.style.transform = `translate(${(w - STORY_W * k) / 2}px, ${(h - STORY_H * k) / 2}px) scale(${k})`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} style={{ position: "absolute", inset: 0, overflow: "hidden", background: PAPER }}>
      <div ref={stage} style={{ position: "absolute", left: 0, top: 0, width: STORY_W, height: STORY_H, transformOrigin: "0 0" }}>
        {ready && <MavenStoryScene story={story} />}
      </div>
      <p className="sr-only">{DESCRIPTIONS[story]}</p>
    </div>
  );
}

// ─── The film ───

export default function MavenStoryScene({ story }: { story: StoryNumber }) {
  const root = useRef<HTMLDivElement>(null);
  useSlideTimeline((tl) => {
    if (root.current) BUILD[story](tl, root.current);
  }, root);
  const flow = FLOWS[story - 1];

  return (
    <div
      ref={root}
      aria-hidden="true"
      style={{ position: "relative", width: STORY_W, height: STORY_H, color: "#333333", fontFamily: FONT, fontSize: 14, lineHeight: "20px" }}
    >
      <Backdrop />

      <div
        style={{ position: "absolute", left: 0, top: 0, width: STORY_W, height: VIEW_H, overflow: "hidden", maskImage: VIEW_MASK, WebkitMaskImage: VIEW_MASK }}
      >
        {/* The product, under one camera that moves in on each action */}
        <div className="ms-cam" style={{ position: "absolute", left: 0, top: 0, width: STORY_W, height: VIEW_H }}>
          <Stack typed={story === 3} />
          <div className="ms-ripple" style={{ position: "absolute", left: 0, top: 0, width: 36, height: 36, borderRadius: "50%", background: "rgba(21,101,188,0.24)", opacity: 0 }} />
          <div className="ms-cursor" style={{ position: "absolute", left: 0, top: 0, opacity: 0 }}>
            <svg width="25" height="25" viewBox="0 0 22 22" style={{ display: "block", transform: "translate(-3.4px,-2.3px)", filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.28))" }}>
              <path d="M3 2.2 18 11l-6.6 1.4L8.2 19z" fill="#121212" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        {story === 3 && <Results />}
      </div>

      {/* The flow this story shows, in the case study's words */}
      <div className="ms-cap" style={{ position: "absolute", left: STACK_X, right: STACK_X, top: VIEW_H + 10 }}>
        <p style={{ margin: 0, fontFamily: SANS, fontSize: 12, lineHeight: "18px", fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", color: MUTED }}>
          {flow.name}
        </p>
        <p style={{ margin: "4px 0 0", fontFamily: SERIF, fontSize: 24, lineHeight: "30px", color: INK, letterSpacing: "-0.005em", textWrap: "balance" }}>{flow.title}</p>
      </div>
    </div>
  );
}

/** Paper tiles, Maven's gradient (only while Maven is open) and grain, all running past the edges. */
function Backdrop() {
  const bleed: CSSProperties = { position: "absolute", left: -BLEED, top: -BLEED, width: STORY_W + 2 * BLEED, height: STORY_H + 2 * BLEED };
  return (
    <>
      <div style={{ ...bleed, background: `${TILES} ${px(BLEED + 3)} ${px(BLEED + 2)} / 96px 96px repeat, ${PAPER}` }} />
      <div
        className="ms-aura"
        style={{
          ...bleed,
          background: AURA_GROUND,
          maskImage: AURA_MASK,
          WebkitMaskImage: AURA_MASK,
          ...({ "--ax": px(FOCUS.x + BLEED), "--ay": px(FOCUS.y + BLEED), "--ar": "0px" } as CSSProperties),
        }}
      >
        {BLOBS.map((b) => (
          <div
            key={b.color}
            className="ms-blob"
            style={{
              position: "absolute",
              left: BLEED + b.x,
              top: BLEED + b.y,
              width: b.size,
              height: b.size,
              borderRadius: "50%",
              background: `radial-gradient(closest-side, ${b.color}, rgba(255,255,255,0))`,
            }}
          />
        ))}
        <div
          className="ms-streak"
          style={{
            position: "absolute",
            left: BLEED - 520,
            top: BLEED + 240,
            width: 1400,
            height: 110,
            background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.5) 42%, rgba(255,255,255,0.5) 58%, rgba(255,255,255,0))",
            transform: "rotate(-24deg)",
            filter: "blur(30px)",
          }}
        />
      </div>
      <div style={{ ...bleed, backgroundImage: GRAIN, backgroundSize: "200px 200px", opacity: 0.05, pointerEvents: "none" }} />
    </>
  );
}

/** The draft, Maven's actions under it and Maven's panel under those, in one column. */
function Stack({ typed }: { typed: boolean }) {
  const label: CSSProperties = { position: "absolute", left: 0, top: 0, fontSize: 12, lineHeight: "16px", fontWeight: 590 };
  return (
    <div className="ms-stack" style={{ position: "absolute", left: 0, top: 0, width: DW }}>
      <div style={{ position: "relative", height: 22 }}>
        <span className="ms-label-c" style={{ ...label, color: "#666666" }}>
          Comments*
        </span>
        <span className="ms-label-d" style={{ ...label, color: "#333333", opacity: 0 }}>
          Your final draft
        </span>
      </div>
      <Card typed={typed} />
      <div
        className="ms-actions"
        style={{ position: "relative", marginTop: 10, height: 32, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 14, fontWeight: 590, whiteSpace: "nowrap", opacity: 0 }}
      >
        <Action name="tone">Change Tone</Action>
        <Action name="reph">Rephrase</Action>
        <Action name="anal">Analyze</Action>
        <span
          style={{ position: "relative", flex: "none", width: 84, height: 32, borderRadius: 4, background: BLUE, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <span className="ms-use-t">Use This</span>
          <span className="ms-use-s" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: 0 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: "#FFFFFF" }} />
            Stop
          </span>
        </span>
      </div>
      <Panel />
      <Popover />
    </div>
  );
}

/** A text action under the draft, with its pressed state laid behind the label. */
function Action({ name, children }: { name: string; children: ReactNode }) {
  return (
    <span className={`ms-a-${name}`} style={{ position: "relative", display: "block", color: BLUE }}>
      <span className={`ms-hit-${name}`} style={{ position: "absolute", inset: "-5px -8px", borderRadius: 6, background: PRESS_BG, opacity: 0 }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
}

const letters = (text: string, className: string) =>
  text.split("").map((ch, i) => (
    <span key={`${className}${i}`} className={className} style={{ opacity: 0 }}>
      {ch}
    </span>
  ));

/** The comments box, which becomes Maven's draft. */
function Card({ typed }: { typed: boolean }) {
  const ringMask: CSSProperties = {
    mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
    WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
    maskComposite: "exclude",
    WebkitMaskComposite: "xor",
  };
  return (
    <div className="ms-card" style={{ position: "relative", width: DW, borderRadius: 4, background: "#FFFFFF", border: "1px solid #999999", boxShadow: SHADOW_REST }}>
      {/* While Maven writes: the gradient turning around the draft */}
      <div className="ms-spinwrap" style={{ position: "absolute", inset: -2.5, borderRadius: 10, padding: 2.5, overflow: "hidden", opacity: 0, ...ringMask }}>
        <div
          className="ms-spin"
          style={{ position: "absolute", left: "50%", top: "50%", width: 900, height: 900, margin: "-450px 0 0 -450px", background: "conic-gradient(from 0deg, #008ef0, #ec3b64, #ffc200, #5cc461, #008ef0)" }}
        />
      </div>
      <div className="ms-ring" style={{ position: "absolute", inset: -1, borderRadius: 8, padding: 1, background: RAINBOW_EDGE, opacity: 0, ...ringMask }} />
      <div className="ms-head" style={{ height: 0, overflow: "hidden", opacity: 0 }}>
        <div style={{ height: 36, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", whiteSpace: "nowrap" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/maven/bird-header.svg" alt="" width={20} height={20} style={{ display: "block" }} />
          <span style={{ fontSize: 15, fontWeight: 590, color: "#333333" }}>Maven</span>
          <span style={{ color: "#666666" }}>· How did you complete this goal?</span>
        </div>
        <div style={{ height: 1, background: RAINBOW_EDGE, opacity: 0.14 }} />
      </div>
      <div className="ms-body" style={{ position: "relative", padding: "9px 11px 0", minHeight: 86 }}>
        <p className="ms-ph" style={{ position: "absolute", left: 11, top: 9, right: 11, margin: 0, color: PLACEHOLDER_INK }}>
          {PLACEHOLDER}
        </p>
        <p className="ms-text" style={{ margin: 0, whiteSpace: "pre-wrap" }}>
          {letters(DRAFT, "ms-ch")}
          {typed && letters(ADDED, "ms-add")}
        </p>
        <span className="ms-caret" style={{ position: "absolute", left: 0, top: 0, width: 1.5, height: 18, borderRadius: 1, background: "#333333", opacity: 0 }} />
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
          className="ms-bird"
          style={{ position: "absolute", right: 8, bottom: 6, width: 40, height: 40, borderRadius: 4, background: "#FFFFFF", boxShadow: "0 4px 4px rgba(0,0,0,0.08)", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.4 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/maven/bird-button.svg" alt="" width={24} height={24} style={{ display: "block" }} />
        </div>
      </div>
    </div>
  );
}

/** Change Tone: Direct to Diplomatic in five stops, Apply off until the slider moves. */
function Popover() {
  return (
    <div className="ms-pop" style={{ position: "absolute", left: 0, top: 0, width: 290, height: 130, borderRadius: 8, background: "#FFFFFF", boxShadow: SHADOW_POP, opacity: 0 }}>
      <div style={{ position: "absolute", left: 11, top: 9, right: 11, display: "flex", justifyContent: "space-between", color: "#333333" }}>
        <span>Direct</span>
        <span>Diplomatic</span>
      </div>
      <div style={{ position: "absolute", left: 11, top: 40, width: 266, height: 24 }}>
        <div style={{ position: "absolute", left: 0, top: 6, width: 266, height: 12, borderRadius: 6, background: "#DCE5EF", boxShadow: "inset 0 0 0 1px #BCCBDB" }} />
        <div className="ms-fill" style={{ position: "absolute", left: STOPS[2], top: 6, width: 0, height: 12, borderRadius: 6, background: BLUE }} />
        {STOPS.map((c) => (
          <span key={c} style={{ position: "absolute", left: c - 3.5, top: 8.5, width: 7, height: 7, borderRadius: 4, background: "#7D93AC" }} />
        ))}
        <span
          className="ms-thumb"
          style={{ position: "absolute", left: STOPS[2] - 12, top: 0, width: 24, height: 24, borderRadius: 7, background: "#FFFFFF", border: `1.5px solid ${BLUE}`, boxShadow: "0 2px 6px rgba(16,24,40,0.22)" }}
        />
      </div>
      <div style={{ position: "absolute", left: 0, top: 80, width: 290, height: 1, background: "#E3E9F0" }} />
      <span style={{ position: "absolute", left: 11, top: 89, height: 32, display: "flex", alignItems: "center", color: BLUE, fontWeight: 590 }}>Cancel</span>
      <span
        className="ms-apply"
        style={{ position: "absolute", left: 226, top: 90, width: 56, height: 32, borderRadius: 4, border: "1px solid #B8C2CE", background: "#FFFFFF", color: DISABLED, fontWeight: 590, display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        Apply
      </span>
    </div>
  );
}

const BLOCK: CSSProperties = { position: "absolute", left: 16, top: 14, right: 16, opacity: 0 };

/** Maven's responses, one block at a time: loading, the rewording, the tone, the two analyses. */
function Panel() {
  return (
    <div
      className="ms-panel"
      style={{
        position: "relative",
        marginTop: 14,
        width: DW,
        height: 120,
        borderRadius: 8,
        background: "linear-gradient(103deg,rgba(0,142,240,.03) 0%,rgba(236,59,100,.03) 34%,rgba(255,194,0,.03) 65%,rgba(92,196,97,.03) 100%), #FFFFFF",
        border: "1px solid #E3E8EE",
        boxShadow: SHADOW_FLOAT,
        overflow: "hidden",
        opacity: 0,
      }}
    >
      <Loading name="l-reph" label="Rephrasing your draft..." />
      <Loading name="l-tone" label="Being more diplomatic..." />
      <Loading name="l-anal" label="Analyzing your draft..." />
      <Response name="reph" tag="Rephrased" title="Here is your rephrased draft" words={REPHRASED} />
      <Response name="tone" tag="More diplomatic" title="Tonality has been changed" words={DIPLOMATIC} />
      <div className="ms-p-c2" style={BLOCK}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="ms-r">
            <p style={{ margin: 0, fontWeight: 590 }}>Points to make the draft better</p>
            <div style={{ position: "relative", height: 16, marginTop: 2, fontSize: 12, lineHeight: "16px" }}>
              <span className="ms-stamp" style={{ position: "absolute", left: 0, top: 0, color: "#666666", whiteSpace: "nowrap" }}>
                Last analyzed · just now
              </span>
              <span className="ms-stale" style={{ position: "absolute", left: 0, top: 0, color: "#8A5A00", whiteSpace: "nowrap", opacity: 0 }}>
                Your draft changed since this analysis
              </span>
            </div>
          </div>
          <p className="ms-r" style={{ margin: 0 }}>
            Well done, Priya! Our analysis shows that your feedback includes:
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
            <Check ok>
              the <Term ok>context</Term> of what Harshal worked on
            </Check>
            <Check ok>
              what you <Term ok>observed</Term> about his actions
            </Check>
          </ul>
          <div className="ms-miss" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <p className="ms-r" style={{ margin: 0 }}>
              To make the most of this feedback, you can add:
            </p>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
              <Check>
                the <Term>impact</Term> of his work
              </Check>
              <Check>
                suggestions for <Term>next steps</Term>
              </Check>
            </ul>
          </div>
        </div>
      </div>
      <div className="ms-p-c4" style={BLOCK}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="ms-r">
            <p style={{ margin: 0, fontWeight: 590 }}>Well done, your draft is perfect!</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, lineHeight: "16px", color: "#666666" }}>Last analyzed · just now</p>
          </div>
          <p className="ms-r" style={{ margin: 0 }}>
            Your feedback covers all four parts:
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
            <Check ok>
              the <Term ok>context</Term> of what Harshal worked on
            </Check>
            <Check ok>
              what you <Term ok>observed</Term> about his actions
            </Check>
            <Check ok>
              the <Term ok>impact</Term> of his work
            </Check>
            <Check ok>
              suggestions for <Term ok>next steps</Term>
            </Check>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Loading({ name, label }: { name: string; label: string }) {
  return (
    <div className={`ms-p-${name}`} style={BLOCK}>
      <p
        className="ms-shim"
        style={{
          margin: 0,
          fontWeight: 590,
          color: "transparent",
          background: "linear-gradient(90deg, #333 0%, #333 35%, #5f8fc8 50%, #333 65%, #333 100%)",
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
          <div key={w} style={{ height: 10, width: w, borderRadius: 5, background: "#E3E9F0" }} />
        ))}
      </div>
    </div>
  );
}

/** A response: what made it, what it says, with Maven's changes marked, and thumbs to rate it. */
function Response({ name, tag, title, words }: { name: string; tag: string; title: string; words: [string, boolean][] }) {
  return (
    <div className={`ms-p-${name}`} style={BLOCK}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span
          className="ms-r"
          style={{ alignSelf: "flex-start", height: 20, padding: "0 8px", borderRadius: 10, background: "#EEF2F6", color: BLUE_DARK, fontSize: 12, lineHeight: "20px", fontWeight: 590 }}
        >
          {tag}
        </span>
        <p className="ms-r" style={{ margin: 0, fontWeight: 590 }}>
          {title}
        </p>
        <p className={`ms-r ms-${name}-text`} style={{ margin: 0 }}>
          {words.map(([text, changed], i) =>
            changed ? (
              <mark key={i} className={`ms-mark-${name}`} style={{ background: MARK_OFF, color: "inherit", borderRadius: 2, padding: "0 1px" }}>
                {text}
              </mark>
            ) : (
              <span key={i}>{text}</span>
            ),
          )}
        </p>
        <div className="ms-r" style={{ display: "flex", justifyContent: "flex-end", gap: 4, margin: "0 -4px 0 0", color: "#666666" }}>
          {[
            "M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z",
            "M17 14V2M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z",
          ].map((d) => (
            <span key={d} style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d={d} />
              </svg>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const Term = ({ ok = false, children }: { ok?: boolean; children: ReactNode }) => (
  <b style={{ fontWeight: 590, color: ok ? "#014F14" : "#500000" }}>{children}</b>
);

function Check({ ok = false, children }: { ok?: boolean; children: ReactNode }) {
  return (
    <li className="ms-r" style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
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

/** The results Mesh published for DANA, stacked for a tall screen. */
function Results() {
  return (
    <>
      <div
        className="ms-orb"
        style={{
          position: "absolute",
          left: DANA_LEFT,
          top: DANA_TOP,
          width: DANA_H,
          height: DANA_H,
          borderRadius: "50%",
          background: "radial-gradient(circle at 38% 34%, #47AEF7 0%, #0C8EEC 62%, #0A84E0 100%)",
          opacity: 0,
        }}
      />
      <div style={{ position: "absolute", left: DANA_LEFT, top: DANA_TOP, width: DANA_W, height: DANA_H, display: "flex", gap: DANA_GAP }}>
        <svg className="ms-dana-mark" width={DANA_H} height={DANA_H} viewBox="0 0 109.22 109.22" style={{ display: "block", flex: "none", opacity: 0 }}>
          <circle cx="54.61" cy="54.61" r="54.61" fill="#008ceb" />
          <path
            fill="#fefefe"
            d="M86.43,54.84V70.21c0,1-.43,1.21-1.27.72a28.08,28.08,0,0,0-3.5-1.78,23.73,23.73,0,0,0-11.49-1.53,55.06,55.06,0,0,0-12.44,3.12c-4,1.35-7.92,2.81-12,3.94a33.41,33.41,0,0,1-10.42,1.37,22.12,22.12,0,0,1-11-3.43A2.71,2.71,0,0,1,23,70.2Q23,55.1,23,40c0-.49,0-1.07.44-1.32s.89.16,1.27.41a21,21,0,0,0,12.15,3.6A32.4,32.4,0,0,0,45.94,41c4.16-1.29,8.18-3,12.27-4.45a74.14,74.14,0,0,1,9.77-3,21.21,21.21,0,0,1,16.73,3.09,3.67,3.67,0,0,1,1.75,3.27c0,5,0,10,0,15Z"
          />
        </svg>
        <div className="ms-dana-word" style={{ flex: "none", width: DANA_WORD_W, height: DANA_H, clipPath: "inset(0% 100% 0% 0%)" }}>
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
        className="ms-pub"
        style={{ position: "absolute", left: 0, right: 0, top: DANA_TOP + DANA_H + 12, margin: 0, textAlign: "center", fontFamily: SANS, fontSize: 13, lineHeight: "18px", color: MUTED, letterSpacing: "0.01em", opacity: 0 }}
      >
        Published by Mesh
      </p>
      <div style={{ position: "absolute", left: 0, right: 0, top: DANA_TOP + DANA_H + 48, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {HERO.stats.map((s, i) => (
          <div key={s.value} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            {i > 0 && <div className="ms-rule" style={{ width: 48, height: 1, margin: "16px 0", background: "#CFC9BD", opacity: 0 }} />}
            <div className="ms-stat" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: 0 }}>
              <span style={{ fontFamily: SERIF, fontSize: 56, lineHeight: "58px", color: INK, letterSpacing: "-0.01em", fontVariantNumeric: "tabular-nums" }}>{s.value}</span>
              <span style={{ fontFamily: SANS, fontSize: 15, lineHeight: "20px", color: MUTED, textAlign: "center" }}>{s.label}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── The timelines ───

type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };
type Kit = ReturnType<typeof prepare>;

/** Finds every part, measures the layout once, and returns the moves the three stories share. */
function prepare(tl: gsap.core.Timeline, root: HTMLDivElement, story: StoryNumber) {
  const q = (s: string) => root.querySelector(s) as HTMLElement;
  const qa = (s: string, within: Element = root) => Array.from(within.querySelectorAll<HTMLElement>(s));
  // Every move is a flat 2D transform, so text re-rasterises sharp at every zoom.
  const to = (at: number, target: gsap.TweenTarget, vars: gsap.TweenVars) => tl.to(target, { force3D: false, ...vars }, at);
  const fromTo = (at: number, target: gsap.TweenTarget, from: gsap.TweenVars, vars: gsap.TweenVars) =>
    tl.fromTo(target, { force3D: false, ...from }, { force3D: false, immediateRender: false, ...vars }, at);
  const set = (at: number, target: gsap.TweenTarget, vars: gsap.TweenVars) => tl.set(target, { force3D: false, ...vars }, at);

  const el = {
    cam: q(".ms-cam"),
    stack: q(".ms-stack"),
    card: q(".ms-card"),
    head: q(".ms-head"),
    ring: q(".ms-ring"),
    spinwrap: q(".ms-spinwrap"),
    spin: q(".ms-spin"),
    bird: q(".ms-bird"),
    ph: q(".ms-ph"),
    text: q(".ms-text"),
    caret: q(".ms-caret"),
    labelC: q(".ms-label-c"),
    labelD: q(".ms-label-d"),
    actions: q(".ms-actions"),
    aTone: q(".ms-a-tone"),
    aReph: q(".ms-a-reph"),
    aAnal: q(".ms-a-anal"),
    hitTone: q(".ms-hit-tone"),
    hitReph: q(".ms-hit-reph"),
    hitAnal: q(".ms-hit-anal"),
    useT: q(".ms-use-t"),
    useS: q(".ms-use-s"),
    pop: q(".ms-pop"),
    thumb: q(".ms-thumb"),
    fill: q(".ms-fill"),
    apply: q(".ms-apply"),
    panel: q(".ms-panel"),
    lReph: q(".ms-p-l-reph"),
    lTone: q(".ms-p-l-tone"),
    lAnal: q(".ms-p-l-anal"),
    reph: q(".ms-p-reph"),
    tone: q(".ms-p-tone"),
    c2: q(".ms-p-c2"),
    c4: q(".ms-p-c4"),
    stamp: q(".ms-stamp"),
    stale: q(".ms-stale"),
    miss: q(".ms-miss"),
    rephText: q(".ms-reph-text"),
    toneText: q(".ms-tone-text"),
    cursor: q(".ms-cursor"),
    ripple: q(".ms-ripple"),
    aura: q(".ms-aura"),
    streak: q(".ms-streak"),
    cap: q(".ms-cap"),
  };
  const chars = qa(".ms-ch");
  const added = qa(".ms-add");
  const blocks = [el.lReph, el.lTone, el.lAnal, el.reph, el.tone, el.c2, el.c4];

  // ---- Measure at 1:1 (the stage may itself be scaled on the page), camera at rest ----
  gsap.set(el.cam, { x: 0, y: 0, scale: 1, transformOrigin: "0 0", force3D: false });
  gsap.set(el.stack, { x: STACK_X, y: STACK_Y, force3D: false });
  gsap.set(el.panel, { y: 0 });
  const k = root.getBoundingClientRect().width / STORY_W || 1;
  const box = (node: Element): Box => {
    const r = node.getBoundingClientRect();
    const o = root.getBoundingClientRect();
    return { x: (r.left - o.left) / k, y: (r.top - o.top) / k, w: r.width / k, h: r.height / k };
  };
  const mid = (node: Element): Pt => {
    const b = box(node);
    return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  };

  // Before Maven opens, the draft has no header.
  gsap.set(el.head, { height: 0, opacity: 0 });
  const closed = { card: mid(el.card), bird: mid(el.bird) };
  // Maven open.
  gsap.set(el.head, { height: HEAD, opacity: 1 });
  const popTop = el.actions.offsetTop - 130 - 10;
  gsap.set(el.pop, { left: 0, top: popTop, transformOrigin: "16% 100%" });
  const open = {
    text: box(el.text),
    tone: mid(el.aTone),
    reph: mid(el.aReph),
    anal: mid(el.aAnal),
    panelTop: box(el.panel).y,
    miss: box(el.miss),
    c4: box(el.c4),
    rephText: box(el.rephText),
    toneText: box(el.toneText),
  };
  const centre = (b: Box): Pt => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
  // As close as the camera may come to something and still show all of its width.
  const zoom = (width: number, want: number) => Math.min(want, (STORY_W - 2 * MARGIN) / width);
  const popAt: Pt = { x: STACK_X + 145, y: STACK_Y + popTop + 65 };
  const thumbAt = (stop: number): Pt => ({ x: STACK_X + 11 + STOPS[stop], y: STACK_Y + popTop + 40 + 12 });
  const applyAt: Pt = { x: STACK_X + 226 + 28, y: STACK_Y + popTop + 90 + 16 };
  const panelH = (block: HTMLElement) => block.offsetHeight + 28;
  const h = { load: panelH(el.lAnal), reph: panelH(el.reph), tone: panelH(el.tone), c2: panelH(el.c2), c4: panelH(el.c4) };

  // Where the caret stands after each character, in the body's own coordinates.
  const caretAfter = (span: HTMLElement): Pt => ({ x: span.offsetLeft + span.offsetWidth, y: span.offsetTop + 1 });

  gsap.set([el.bird, el.aTone, el.aReph, el.aAnal, el.apply], { transformOrigin: "50% 50%", force3D: false });
  gsap.set(blocks, { opacity: 0 });
  gsap.set(qa(".ms-r", el.panel), { opacity: 0 });
  gsap.set([el.cursor, el.ripple, el.caret], { opacity: 0 });

  // Maven's gradient drifts across all three stories as one, so the cuts between them don't jump.
  const from = STARTS_AT[story] / TOTAL_SECONDS;
  const until = (STARTS_AT[story] + STORY_SECONDS[story]) / TOTAL_SECONDS;
  qa(".ms-blob").forEach((blob, i) => {
    const d = BLOBS[i].to;
    gsap.set(blob, { x: d.x * from, y: d.y * from, scale: 1 + (d.scale - 1) * from, force3D: false });
    to(0, blob, { x: d.x * until, y: d.y * until, scale: 1 + (d.scale - 1) * until, duration: STORY_SECONDS[story], ease: "none" });
  });
  gsap.set(el.streak, { x: STREAK_TRAVEL * from, force3D: false });
  to(0, el.streak, { x: STREAK_TRAVEL * until, duration: STORY_SECONDS[story], ease: "none" });

  // ---- Starting states ----
  const auraAt = (p: Pt, r: number) => ({ "--ax": px(p.x + BLEED), "--ay": px(p.y + BLEED), "--ar": px(r) });
  const startClosed = () => {
    gsap.set(el.head, { height: 0, opacity: 0 });
    gsap.set(el.labelC, { opacity: 1 });
    gsap.set(el.labelD, { opacity: 0 });
    gsap.set(el.ph, { opacity: 1 });
    gsap.set([...chars, ...added], { opacity: 0 });
    gsap.set(el.bird, { opacity: 0.4, scale: 1, backgroundColor: "#FFFFFF" });
    gsap.set([el.ring, el.spinwrap, el.actions, el.panel], { opacity: 0 });
    gsap.set(el.card, CARD_REST);
    gsap.set(el.aura, auraAt(FOCUS, 0));
  };
  const startOpen = (block: HTMLElement, height: number) => {
    gsap.set(el.labelC, { opacity: 0 });
    gsap.set(el.labelD, { opacity: 1 });
    gsap.set(el.ph, { opacity: 0 });
    gsap.set(chars, { opacity: 1 });
    gsap.set(added, { opacity: 0 });
    gsap.set(el.bird, { opacity: 0 });
    gsap.set(el.ring, { opacity: 1 });
    gsap.set(el.spinwrap, { opacity: 0 });
    gsap.set(el.card, CARD_FLOAT);
    gsap.set(el.actions, { opacity: 1 });
    gsap.set(el.panel, { opacity: 1, height });
    gsap.set(block, { opacity: 1 });
    gsap.set(qa(".ms-r", block), { opacity: 1 });
    gsap.set(el.aura, auraAt(FOCUS, 1500));
  };

  // ---- Moves ----
  const look = (p: Pt, s: number) => ({ x: FOCUS.x - s * p.x, y: FOCUS.y - s * p.y, scale: s });
  const frame = (p: Pt, s: number) => gsap.set(el.cam, { ...look(p, s), force3D: false });
  const view = (at: number, p: Pt, s: number, duration = 0.6, ease = "power3.inOut") => to(at, el.cam, { ...look(p, s), duration, ease });
  const cursorIn = (at: number, p: Pt) => {
    set(at, el.cursor, { x: p.x, y: p.y });
    to(at, el.cursor, { opacity: 1, duration: 0.2, ease: "power1.out" });
  };
  const glide = (at: number, p: Pt, duration: number) => {
    to(at, el.cursor, { x: p.x, duration, ease: "power3.inOut" });
    to(at, el.cursor, { y: p.y, duration, ease: "power2.inOut" });
  };
  const ripplesAt = (at: number, p: Pt) => {
    set(at, el.ripple, { x: p.x - 18, y: p.y - 18, scale: 0.3, opacity: 0.55 });
    to(at, el.ripple, { scale: 1.9, opacity: 0, duration: 0.55, ease: "power2.out" });
  };
  // A press is instant: dark blue on a light-blue ground from the first frame, then a push.
  const pressAction = (at: number, action: HTMLElement, hit: HTMLElement, p: Pt) => {
    set(at, action, { color: ACTIVE });
    set(at, hit, { opacity: 1 });
    to(at, action, { scale: 0.95, duration: 0.08, ease: "power2.in" });
    to(at + 0.08, action, { scale: 1, duration: 0.22, ease: "back.out(3)" });
    ripplesAt(at + 0.02, p);
  };
  const release = (at: number, action: HTMLElement, hit: HTMLElement) => {
    to(at, action, { color: BLUE, duration: 0.2 });
    to(at, hit, { opacity: 0, duration: 0.2 });
  };
  // While Maven writes, Use This is Stop and the gradient turns around the draft. Labels swap at once.
  const busyOn = (at: number, seconds: number) => {
    set(at, el.useT, { opacity: 0 });
    set(at, el.useS, { opacity: 1 });
    set(at, el.ring, { opacity: 0 });
    set(at, el.spinwrap, { opacity: 0.6 });
    fromTo(at, el.spin, { rotation: 0 }, { rotation: 360 * seconds, duration: seconds, ease: "none" });
  };
  const busyOff = (at: number) => {
    set(at, el.useT, { opacity: 1 });
    set(at, el.useS, { opacity: 0 });
    set(at, el.spinwrap, { opacity: 0 });
    to(at, el.ring, { opacity: 1, duration: 0.2 });
  };
  const shimmer = (at: number, block: HTMLElement, duration: number) =>
    fromTo(at, block.querySelector(".ms-shim"), { backgroundPosition: "100% 0" }, { backgroundPosition: "-100% 0", duration, ease: "none" });
  // One block out and the next in, the panel resizing to it.
  const swap = (at: number, out: HTMLElement, into: HTMLElement, height: number, stagger = 0.07) => {
    set(at, out, { opacity: 0 });
    set(at, into, { opacity: 1 });
    fromTo(at, qa(".ms-r", into), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.4, stagger, ease: "power2.out" });
    to(at, el.panel, { height, duration: 0.45, ease: "expo.out" });
  };
  const toLoading = (at: number, out: HTMLElement, loading: HTMLElement) => {
    set(at, out, { opacity: 0 });
    set(at, loading, { opacity: 1 });
    to(at, el.panel, { height: h.load, duration: 0.4, ease: "expo.out" });
  };
  // Type characters with a fading tail, the caret riding just after the newest one.
  const typeOut = (at: number, spans: HTMLElement[], step: number, fade: number) => {
    to(at, spans, { opacity: 1, duration: fade, stagger: step, ease: "none" });
    set(at, el.caret, { opacity: 1 });
    spans.forEach((span, i) => set(at + i * step, el.caret, caretAfter(span)));
    set(at + spans.length * step + 0.35, el.caret, { opacity: 0 });
  };
  const lightMarks = (at: number, name: "reph" | "tone") =>
    to(at, qa(`.ms-mark-${name}`), { backgroundColor: MARK, duration: 0.35, stagger: 0.22, ease: "power1.out" });
  const end = () => tl.set({}, {}, STORY_SECONDS[story]);

  return {
    tl, el, chars, added, to, fromTo, set, closed, open, centre, zoom, popAt, thumbAt, applyAt, h, auraAt, caretAfter,
    startClosed, startOpen, frame, view, cursorIn, glide, ripplesAt, pressAction, release, busyOn, busyOff,
    shimmer, swap, toLoading, typeOut, lightMarks, end, qa,
  };
}

/** 1 · Rephrase. A short review, Maven opened from the bird, reworded with the changes marked. */
function rephrase(tl: gsap.core.Timeline, root: HTMLDivElement) {
  const k: Kit = prepare(tl, root, 1);
  const { el, to, set, fromTo, view, closed, open } = k;
  k.startClosed();
  gsap.set(el.caret, k.caretAfter(k.chars[0]));
  k.frame(closed.card, 1);

  // The manager writes. The camera leans in slowly while they do.
  view(0, closed.card, 1.06, 2.4, "sine.inOut");
  set(0.2, el.ph, { opacity: 0 });
  k.typeOut(0.22, k.chars, 0.026, 0.22);
  to(0.22 + 15 * 0.026, el.bird, { opacity: 1, duration: 0.3, ease: "power2.out" }); // 15 characters: the bird wakes

  // In on the bird, pressed.
  k.cursorIn(2.0, { x: closed.bird.x + 64, y: closed.bird.y + 84 });
  k.glide(2.05, { x: closed.bird.x - 2, y: closed.bird.y + 3 }, 0.5);
  view(2.15, closed.bird, 1.7, 0.5);
  set(2.6, el.bird, { backgroundColor: BIRD_PRESS });
  to(2.6, el.bird, { scale: 0.9, duration: 0.08, ease: "power2.in" });
  to(2.68, el.bird, { scale: 1, duration: 0.22, ease: "back.out(3)" });
  k.ripplesAt(2.62, closed.bird);

  // Maven opens: the gradient blooms from the bird, which sits at the camera's focus.
  to(2.72, el.aura, { "--ar": "1500px", duration: 1.2, ease: "power3.out" });
  view(2.8, { x: 195, y: 330 }, 1, 0.85);
  to(2.8, el.cursor, { opacity: 0, duration: 0.2 });
  to(2.85, el.bird, { opacity: 0, scale: 0.6, duration: 0.25, ease: "power2.in" });
  to(2.9, el.ring, { opacity: 1, duration: 0.45, ease: "power2.out" });
  fromTo(2.9, el.card, CARD_REST, { ...CARD_FLOAT, duration: 0.5, ease: "power2.out" });
  fromTo(2.95, el.head, { height: 0, opacity: 0 }, { height: HEAD, opacity: 1, duration: 0.5, ease: "power3.out" });
  to(2.95, el.labelC, { opacity: 0, duration: 0.2 });
  to(3.0, el.labelD, { opacity: 1, duration: 0.28 });
  fromTo(3.45, el.actions, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });

  // Rephrase.
  k.cursorIn(3.8, { x: open.reph.x + 56, y: open.reph.y + 76 });
  k.glide(3.85, open.reph, 0.45);
  k.pressAction(4.35, el.aReph, el.hitReph, open.reph);
  k.busyOn(4.45, 0.9);
  set(4.45, el.lReph, { opacity: 1 });
  set(4.45, el.panel, { height: k.h.load });
  fromTo(4.45, el.panel, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" });
  k.shimmer(4.45, el.lReph, 0.9);

  // The reworded draft, then in on the words it changed as they light up.
  const back = 5.35;
  k.swap(back, el.lReph, el.reph, k.h.reph);
  k.busyOff(back);
  k.release(back, el.aReph, el.hitReph);
  to(back + 0.05, el.cursor, { opacity: 0, duration: 0.2 });
  const onReph = k.zoom(open.rephText.w, 1.3);
  view(5.6, k.centre(open.rephText), onReph, 0.7);
  k.lightMarks(6.0, "reph");
  view(6.35, k.centre(open.rephText), onReph * 1.025, 1.15, "sine.inOut");
  k.end();
}

/** 2 · Change tone. One stop toward diplomatic; the same review, said more warmly. */
function changeTone(tl: gsap.core.Timeline, root: HTMLDivElement) {
  const k: Kit = prepare(tl, root, 2);
  const { el, to, set, fromTo, view, open } = k;
  // Where story 1 ends: Maven open, the rephrased draft in the panel.
  k.startOpen(el.reph, k.h.reph);
  gsap.set(k.qa(".ms-mark-reph"), { backgroundColor: MARK });

  k.cursorIn(0.3, { x: open.tone.x + 64, y: open.tone.y + 84 });
  k.glide(0.35, open.tone, 0.5);
  k.pressAction(0.9, el.aTone, el.hitTone, open.tone); // stays pressed while the popover is open
  fromTo(0.95, el.pop, { opacity: 0, scale: 0.96, y: 6 }, { opacity: 1, scale: 1, y: 0, duration: 0.36, ease: "expo.out" });
  view(1.1, k.popAt, k.zoom(290, 1.45), 0.6);

  // One stop toward diplomatic: thumb, fill and cursor move together. Apply wakes.
  k.glide(1.75, k.thumbAt(2), 0.3);
  to(2.1, el.thumb, { x: STOPS[3] - STOPS[2], duration: 0.8, ease: "power2.inOut" });
  to(2.1, el.fill, { width: STOPS[3] - STOPS[2], duration: 0.8, ease: "power2.inOut" });
  to(2.1, el.cursor, { x: k.thumbAt(3).x, duration: 0.8, ease: "power2.inOut" });
  to(2.95, el.apply, { borderColor: BLUE, color: BLUE, duration: 0.2 });
  k.glide(3.1, k.applyAt, 0.35);
  set(3.5, el.apply, { backgroundColor: ACTIVE, borderColor: ACTIVE, color: "#FFFFFF" });
  to(3.5, el.apply, { scale: 0.94, duration: 0.08, ease: "power2.in" });
  to(3.58, el.apply, { scale: 1, duration: 0.2, ease: "back.out(3)" });
  k.ripplesAt(3.52, k.applyAt);

  // Maven works.
  const busy = 3.68;
  to(busy, el.pop, { opacity: 0, scale: 0.97, duration: 0.12, ease: "power2.in" });
  k.release(busy, el.aTone, el.hitTone);
  view(busy, { x: 195, y: 330 }, 1, 0.6);
  to(busy + 0.04, el.cursor, { opacity: 0, duration: 0.2 });
  k.busyOn(busy, 0.92);
  k.toLoading(busy, el.reph, el.lTone);
  k.shimmer(busy, el.lTone, 0.9);

  // The warmer version, then in on the words it changed.
  const back = 4.6;
  k.swap(back, el.lTone, el.tone, k.h.tone);
  k.busyOff(back);
  const onTone = k.zoom(open.toneText.w, 1.3);
  view(4.85, k.centre(open.toneText), onTone, 0.7);
  k.lightMarks(5.25, "tone");
  view(5.9, k.centre(open.toneText), onTone * 1.025, 1.4, "sine.inOut");
  k.end();
}

/** 3 · Analyze. Two of four, the manager adds the rest, four of four. Then DANA's results. */
function analyze(tl: gsap.core.Timeline, root: HTMLDivElement) {
  const k: Kit = prepare(tl, root, 3);
  const { el, to, set, fromTo, view, open } = k;
  // Maven's analysis of the draft as written, framed whole above the caption.
  k.startOpen(el.c2, k.h.c2);
  const whole: Pt = { x: 195, y: 330 + Math.max(0, open.panelTop + k.h.c2 - (VIEW_H - 52)) };
  k.frame(whole, 1);

  // In on what's missing.
  view(0.15, k.centre(open.miss), k.zoom(open.miss.w, 1.35), 0.7);
  to(1.2, el.cap, { opacity: 0, y: 6, duration: 0.3, ease: "power2.in" });

  // Across to the draft, where the manager adds the impact and the next step.
  view(1.3, k.centre(open.text), k.zoom(open.text.w, 1.28), 0.55);
  k.typeOut(1.9, k.added, 0.011, 0.16);
  to(2.2, el.stamp, { opacity: 0, duration: 0.2 });
  to(2.25, el.stale, { opacity: 1, duration: 0.25 });

  // Back out, the old analysis marked out of date. Analyze.
  view(3.05, whole, 1, 0.5);
  k.cursorIn(3.05, { x: open.anal.x + 56, y: open.anal.y + 76 });
  k.glide(3.1, open.anal, 0.4);
  k.pressAction(3.55, el.aAnal, el.hitAnal, open.anal);
  k.toLoading(3.6, el.c2, el.lAnal);
  k.shimmer(3.6, el.lAnal, 0.55);

  // Four of four.
  const four = 4.15;
  k.swap(four, el.lAnal, el.c4, k.h.c4, 0.06);
  k.release(four, el.aAnal, el.hitAnal);
  to(four + 0.05, el.cursor, { opacity: 0, duration: 0.2 });
  view(four + 0.05, k.centre(open.c4), k.zoom(open.c4.w, 1.15), 0.55);

  // The results Mesh published for DANA: the product leaves, the gradient folds into DANA's mark.
  const fold = 4.8;
  const orbAt: Pt = { x: DANA_LEFT + DANA_H / 2, y: DANA_TOP + DANA_H / 2 };
  const stats = k.qa(".ms-stat");
  const rules = k.qa(".ms-rule");
  fromTo(fold, el.stack, { filter: "blur(0px)" }, { opacity: 0, filter: "blur(6px)", duration: 0.32, ease: "power2.in" });
  to(fold + 0.05, el.aura, { ...k.auraAt(orbAt, 0), duration: 0.6, ease: "power3.inOut" });
  fromTo(fold + 0.3, ".ms-orb", { opacity: 0, scale: 2.6 }, { opacity: 1, scale: 1, duration: 0.34, ease: "power3.out" });
  to(fold + 0.58, ".ms-dana-mark", { opacity: 1, duration: 0.12 });
  to(fold + 0.64, ".ms-orb", { opacity: 0, duration: 0.14 });
  fromTo(fold + 0.64, ".ms-dana-word", { clipPath: "inset(0% 100% 0% 0%)", x: -8 }, { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 0.5, ease: "expo.out" });
  fromTo(fold + 0.75, ".ms-pub", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
  fromTo(fold + 0.8, stats, { opacity: 0, y: 14, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, stagger: 0.12, ease: "expo.out" });
  fromTo(fold + 0.92, rules, { opacity: 0, scaleX: 0.4 }, { opacity: 1, scaleX: 1, duration: 0.4, stagger: 0.12, ease: "power2.out" });
  set(fold + 0.32, el.cam, { x: 0, y: 0, scale: 1 });
  k.end();
}

const BUILD: Record<StoryNumber, (tl: gsap.core.Timeline, root: HTMLDivElement) => void> = { 1: rephrase, 2: changeTone, 3: analyze };
