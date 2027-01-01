"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { useSlideTimeline } from "@/components/stories/clock";
import {
  ACTIVE, BLUE, BLUE_DARK, CYCLES, Down, GREEN, GREEN_BAND, GRID, Icon, INK, INSIDE, Info, LINE, LIT, MeshMark, MUTED, OPTIONS, PAPER, PRESS_BG, PROCESS,
  Radio, REVIEWS, SANS, Section, SERIF, SHADOW_FLOAT, SHADOW_POP, SHADOW_REST, SOFT, STATUS, Tick, UI, VIEWS, WAITING,
} from "../card-video/ReviewCardScene";

/*
 * The story of Review Settings for the phone version: the first film of its popup (card-video/ReviewCardScene.tsx) put together
 * anew for a portrait screen, in three parts as long as Maven's. The player's clock moves them.
 *
 *   1  7.5s. Create New Review Cycle is pressed. Three teams join, all with the same settings.
 *   2  7.5s. Opens on the picture 1 ends on. One template is picked, and all four are filled in.
 *   3  8s. Opens on the picture 2 ends on. The performance grid takes on its colours, the process is ticked off, and
 *      everything folds into Groww's mark and the results, which stay to the end.
 *
 * Built at 390 x 700 and scaled to fit. The paper and the blue light run past the edges.
 */

export type StoryNumber = 1 | 2 | 3;
export const STORY_SECONDS: Record<StoryNumber, number> = { 1: 7.5, 2: 7.5, 3: 8 };
const STARTS_AT: Record<StoryNumber, number> = { 1: 0, 2: 7.5, 3: 15 };
const TOTAL_SECONDS = 23;

const W = 390;
const H = 700;
const VIEW_H = 600; // the product is above this, the caption below it
const VIEW_MASK = "linear-gradient(to bottom, transparent 62px, #000 96px, #000 calc(100% - 44px), transparent)"; // nothing runs under the story's header
const CARD_W = 342;
const LEFT = 24;
const TOP = 104; // clear of the story's bars and header
const FOCUS = { x: 195, y: 330 }; // where the camera puts whatever it looks at
const BLEED = 360;

const CAPTIONS: Record<StoryNumber, [name: string, title: string]> = {
  1: ["Plug and play", "One setup for every team"],
  2: ["Smart defaults", "Pick one template, and all four are filled in"],
  3: ["Ready to launch", "Twelve pages of settings are now four"],
};
const DESCRIPTIONS: Record<StoryNumber, string> = {
  1: "An HR manager creates a new review cycle. Product, Engineering and Sales are added, 42 employees, and all of them get the same settings.",
  2: "One template is picked for the self review. The manager, peer and upward reviews are filled in as well.",
  3: "The performance grid is set, and all four steps of the review process are ticked off. Mesh published that high performer density at Groww rose from 5% to 15%. After the redesign, review cycles were created 35% faster, and the abandonment rate was 40% lower.",
};

const GROUND = "linear-gradient(160deg, #D9E7F8 0%, #E7F0FB 52%, #DDEBF6 100%)";
const BLOOM_MASK = "radial-gradient(circle at var(--ax) var(--ay), #000 calc(var(--ar) - 110px), transparent var(--ar))";
const BLOBS = [
  { x: -220, y: -140, size: 540, color: "rgba(0,142,240,0.42)", to: { x: 70, y: 60, scale: 1.1 } },
  { x: 170, y: -40, size: 500, color: "rgba(21,101,188,0.32)", to: { x: -60, y: 70, scale: 1.06 } },
  { x: 110, y: 430, size: 520, color: "rgba(125,190,250,0.5)", to: { x: -70, y: -50, scale: 1.12 } },
  { x: -230, y: 360, size: 480, color: "rgba(255,255,255,0.62)", to: { x: 60, y: -40, scale: 1.05 } },
  { x: 40, y: -280, size: 440, color: "rgba(16,70,160,0.2)", to: { x: 40, y: 50, scale: 1 } },
];
const TILE =
  "<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='0.5'/><stop offset='1' stop-color='#fff' stop-opacity='0.16'/></linearGradient></defs><rect x='5.5' y='5.5' width='85' height='85' rx='22' fill='url(#g)' stroke='rgba(60,52,36,0.05)'/></svg>";

// Groww's logo: the mark takes up the first 133 of its 484 pixels, the name starts at 166.
const LOGO_H = 34;
const LOGO_W = (LOGO_H * 484) / 132;
const LOGO_LEFT = (W - LOGO_W) / 2;
const LOGO_TOP = 106;

// ─── The slide: fonts first, then the film, scaled to fit ───

let fontsReady = false;
let fontsLoading: Promise<void> | null = null;

/** The films measure their text once, when they appear, so its fonts have to be there. */
export function loadStoryFonts() {
  if (!fontsLoading) {
    const css = getComputedStyle(document.body);
    const [inter, serif, sans] = ["--font-inter", "--font-anthropic-serif", "--font-anthropic-sans"].map((name) => css.getPropertyValue(name).trim());
    const faces = [`400 14px ${inter}`, `500 14px ${inter}`, `600 14px ${inter}`, `400 24px ${serif}`, `400 14px ${sans}`, `500 14px ${sans}`];
    fontsLoading = Promise.all(faces.map((face) => document.fonts.load(face).catch(() => [])))
      .then(() => document.fonts.ready)
      .then(() => {
        fontsReady = true;
      });
  }
  return fontsLoading;
}

export function ReviewStorySlide({ story }: { story: StoryNumber }) {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(fontsReady);

  useEffect(() => {
    if (ready) return;
    let live = true;
    void loadStoryFonts().then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, [ready]);

  useLayoutEffect(() => {
    const [el, inner] = [box.current!, stage.current!];
    const fit = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      const k = Math.min(w / W, h / H);
      inner.style.transform = `translate(${(w - W * k) / 2}px, ${(h - H * k) / 2}px) scale(${k})`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} style={{ position: "absolute", inset: 0, overflow: "hidden", background: PAPER }}>
      <div ref={stage} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0" }}>
        {ready && <ReviewStoryScene story={story} />}
      </div>
      <p className="sr-only">{DESCRIPTIONS[story]}</p>
    </div>
  );
}

// ─── The film ───

function ReviewStoryScene({ story }: { story: StoryNumber }) {
  const root = useRef<HTMLDivElement>(null);
  useSlideTimeline((tl) => {
    if (root.current) build(tl, root.current, story);
  }, root);
  const [name, title] = CAPTIONS[story];

  return (
    <div
      ref={root}
      aria-hidden="true"
      style={{ position: "relative", width: W, height: H, color: UI, fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif", fontSize: 14, lineHeight: "20px" }}
    >
      <Backdrop />
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: VIEW_H, overflow: "hidden", maskImage: VIEW_MASK, WebkitMaskImage: VIEW_MASK }}>
        {/* The product, under one camera that moves in on each action */}
        <div className="rv-cam" style={{ position: "absolute", left: 0, top: 0, width: W, height: VIEW_H }}>
          {story === 1 && <List />}
          <div className="rv-page" style={{ position: "absolute", left: 0, top: 0, width: CARD_W, display: "flex", flexDirection: "column", gap: 18 }}>
            <Reviewees />
            <Elements />
            <Calibration />
            <Process />
          </div>
          <div className="rv-ripple" style={{ position: "absolute", left: 0, top: 0, width: 36, height: 36, borderRadius: "50%", background: "rgba(21,101,188,0.24)", opacity: 0 }} />
          <div className="rv-cursor" style={{ position: "absolute", left: 0, top: 0, opacity: 0 }}>
            <svg width="25" height="25" viewBox="0 0 22 22" style={{ display: "block", transform: "translate(-3.4px,-2.3px)", filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.28))" }}>
              <path d="M3 2.2 18 11l-6.6 1.4L8.2 19z" fill="#121212" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        {story === 3 && <Results />}
      </div>
      <div className="rv-cap" style={{ position: "absolute", left: LEFT, right: LEFT, top: VIEW_H + 10 }}>
        <p style={{ margin: 0, fontFamily: SANS, fontSize: 12, lineHeight: "18px", fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", color: MUTED }}>{name}</p>
        <p style={{ margin: "4px 0 0", fontFamily: SERIF, fontSize: 24, lineHeight: "30px", color: INK, letterSpacing: "-0.005em", textWrap: "balance" }}>{title}</p>
      </div>
    </div>
  );
}

function Backdrop() {
  const bleed: CSSProperties = { position: "absolute", left: -BLEED, top: -BLEED, width: W + 2 * BLEED, height: H + 2 * BLEED };
  return (
    <>
      <div style={{ ...bleed, background: `url("data:image/svg+xml,${encodeURIComponent(TILE)}") ${BLEED + 3}px ${BLEED + 2}px / 96px 96px repeat, ${PAPER}` }} />
      <div className="rv-bloom" style={{ ...bleed, background: GROUND, maskImage: BLOOM_MASK, WebkitMaskImage: BLOOM_MASK }}>
        {BLOBS.map((b) => (
          <div
            key={b.color}
            className="rv-blob"
            style={{ position: "absolute", left: BLEED + b.x, top: BLEED + b.y, width: b.size, height: b.size, borderRadius: "50%", background: `radial-gradient(closest-side, ${b.color}, rgba(255,255,255,0))` }}
          />
        ))}
      </div>
      <div style={{ ...bleed, backgroundImage: "url(/maven/story-grain.webp)", backgroundSize: "200px 200px", opacity: 0.05, pointerEvents: "none" }} />
    </>
  );
}

// ─── The product, as wide as a phone ───

function List() {
  const chip: CSSProperties = { height: 28, padding: "0 13px", borderRadius: 14, lineHeight: "26px", whiteSpace: "nowrap" };
  const row: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px" };
  return (
    <div className="rv-list" style={{ position: "absolute", left: 0, top: 0, width: CARD_W, borderRadius: 8, background: "#FFFFFF", boxShadow: SHADOW_REST, paddingBottom: 4 }}>
      <div style={{ display: "flex", gap: 8, padding: "14px 16px 0" }}>
        <span style={{ ...chip, background: LIT, border: `1px solid ${BLUE}`, color: BLUE_DARK, fontWeight: 600 }}>Active Cycles (18)</span>
        <span style={{ ...chip, background: "#EEF0F3", border: "1px solid #EEF0F3", color: "#555B63", fontWeight: 500 }}>Archived (12)</span>
      </div>
      <div className="rv-create" style={{ margin: "12px 16px 14px", height: 40, borderRadius: 4, background: BLUE, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontWeight: 600 }}>
        <Icon size={16} width={2.4}>
          <path d="M12 4.5v15M4.5 12h15" />
        </Icon>
        Create New Review Cycle
      </div>
      <div style={{ ...row, height: 36, background: "#F5F7F9", fontWeight: 500, color: "#4D4D4D" }}>
        <span>Review cycle and Review period</span>
        <span>Status</span>
      </div>
      {CYCLES.map(({ when, status }, i) => (
        <div key={i} style={{ ...row, height: 56, borderTop: i ? `1px solid ${LINE}` : undefined }}>
          <span>
            2025 Feedback Cycle
            <span style={{ display: "block", fontSize: 12, lineHeight: "16px", color: SOFT }}>{when}</span>
          </span>
          <span style={{ height: 24, padding: "0 8px", borderRadius: 4, fontSize: 12, lineHeight: "24px", fontWeight: 600, ...STATUS[status] }}>{status}</span>
        </div>
      ))}
    </div>
  );
}

function Reviewees() {
  return (
    <Section
      name="reviewees"
      title="Reviewees"
      says="Add participants to this Review Cycle"
      icon={<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />}
    >
      <div style={{ height: 50, display: "flex", alignItems: "center", justifyContent: "space-between", whiteSpace: "nowrap" }}>
        <Radio on>
          <span style={{ fontWeight: 600 }}>Select subset of employees</span>
        </Radio>
        <span className="rv-count" style={{ width: 88, height: 24, borderRadius: 4, background: "#F0F1F3", fontSize: 12, lineHeight: "24px", fontWeight: 600, textAlign: "center" }}>
          42 Employees
        </span>
      </div>
      <div className="rv-pick">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Select your Views: <Info />
        </div>
        <div style={{ position: "relative", height: 36, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #999999" }}>
          <span className="rv-none" style={{ position: "absolute", left: 0, color: "#707070" }}>
            Add Views
          </span>
          <span>
            {VIEWS.map(([team], i) => (
              <span key={team} className="rv-team">
                {i ? ", " : ""}
                {team}
              </span>
            ))}
          </span>
          <Down />
        </div>
        <div style={{ marginTop: 8 }}>
          {VIEWS.map(([team, people], i) => (
            <div key={team} className="rv-view" style={{ height: 40, overflow: "hidden" }}>
              <div style={{ height: 40, display: "flex", alignItems: "center", gap: 12, borderTop: i ? `1px solid ${LINE}` : undefined, paddingLeft: 4 }}>
                <span style={{ width: 17, height: 17, borderRadius: "50%", border: `1.4px solid ${BLUE}`, color: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={10} width={3}>
                    <path d="m9 6 6 6-6 6" />
                  </Icon>
                </span>
                {team} ({people} Employees)
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="rv-same" style={{ overflow: "hidden" }}>
        <div style={{ marginTop: 6, padding: "10px 12px", border: "1px solid #DDE2E8", borderRadius: 6 }}>
          <span className="rv-sentence" style={{ display: "block" }}>
            All settings are{" "}
            <span className="rv-across" style={{ borderRadius: 3, padding: "1px 0", backgroundImage: "linear-gradient(rgba(21,101,188,0.18), rgba(21,101,188,0.18))", backgroundRepeat: "no-repeat", backgroundSize: "100% 100%" }}>
              the same across the above added views.
            </span>
          </span>
          <span style={{ display: "block", marginTop: 4 }}>
            To customize settings for each view, switch to <span style={{ color: BLUE }}>Detailed setup</span>
          </span>
        </div>
      </div>
    </Section>
  );
}

function Elements() {
  return (
    <Section
      name="elements"
      title="Elements"
      says="Set your Review Criteria and pick Templates"
      icon={<path d="M12 10.5v6M9 13.5h6M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />}
    >
      <div style={{ height: 46, display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
        Reviewer Templates <Info />
      </div>
      <div className="rv-templates" style={{ position: "relative" }}>
        {REVIEWS.map((who) => (
          <div key={who} style={{ height: 70 }}>
            <span style={{ display: "block", fontSize: 12, lineHeight: "16px", color: SOFT }}>{who} Review:</span>
            <div className="rv-field" style={{ position: "relative", height: 44, borderBottom: "1px solid #999999", whiteSpace: "nowrap" }}>
              <span className="rv-empty" style={{ position: "absolute", left: 0, top: 12, color: "#707070" }}>
                Select a template
              </span>
              <span className="rv-filled" style={{ position: "absolute", left: 0, top: 3 }}>
                2025 Annual {who} Template
                <span style={{ display: "block", fontSize: 11.5, lineHeight: "16px", color: SOFT }}>{INSIDE}</span>
              </span>
              <span style={{ position: "absolute", right: 2, top: 15 }}>
                <Down />
              </span>
            </div>
          </div>
        ))}
        <div className="rv-drop" style={{ position: "absolute", left: 0, top: 64, width: "100%", padding: "8px 0 6px", borderRadius: 6, background: "#FFFFFF", boxShadow: SHADOW_POP, opacity: 0 }}>
          <div style={{ height: 32, margin: "0 8px 6px", display: "flex", alignItems: "center", gap: 8, padding: "0 8px", border: "1px solid #8C939C", borderRadius: 4, fontSize: 13, color: "#707070" }}>
            <Icon size={14} width={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </Icon>
            Search Templates
          </div>
          {OPTIONS.map((option, i) => (
            <div key={option} className="rv-option" style={{ height: 46, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px" }}>
              <span style={{ lineHeight: "18px" }}>
                {option}
                <span style={{ display: "block", fontSize: 11.5, lineHeight: "16px", color: SOFT }}>{INSIDE}</span>
              </span>
              {i < 2 && <MeshMark />}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Calibration() {
  const [cellW, cellH, left] = [87, 74, 48];
  const steps = ["0", "1.6", "3.3", "5"];
  return (
    <Section
      name="calibration"
      title="Calibration"
      says={"Set reporting style for performance at Cycle’s end".replaceAll(" ", "\u00a0")} // on one line
      icon={<path d="M4.5 3H10v18H4.5A1.5 1.5 0 0 1 3 19.5v-15A1.5 1.5 0 0 1 4.5 3ZM14 3h5.5A1.5 1.5 0 0 1 21 4.5V9h-7V3ZM14 13h7v6.5a1.5 1.5 0 0 1-1.5 1.5H14v-8Z" />}
    >
      <div style={{ height: 46, display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
        Performance Grid <Info />
      </div>
      <div className="rv-grid" style={{ position: "relative", height: cellH * 3 + 44, fontSize: 12, lineHeight: "16px", fontWeight: 600 }}>
        <span style={{ position: "absolute", left: -24, top: (cellH * 3) / 2 - 8, width: 64, textAlign: "center", transform: "rotate(-90deg)", fontSize: 13 }}>Potential</span>
        {steps.map((step, i) => (
          <span key={step} style={{ position: "absolute", left: 14, width: 28, top: cellH * (3 - i) - (i ? (i === 3 ? 1 : 8) : 15), textAlign: "right" }}>
            {step}
          </span>
        ))}
        <div style={{ position: "absolute", left, top: 0, width: cellW * 3, height: cellH * 3, borderRadius: 6, overflow: "hidden", background: "#FFFFFF", boxShadow: "inset 0 0 0 1px #D5DAE0" }}>
          {GRID.map(([name, [ground, ink]], i) => (
            <div key={i} style={{ position: "absolute", left: (i % 3) * cellW, top: Math.floor(i / 3) * cellH, width: cellW, height: cellH, boxShadow: "inset 0 0 0 0.5px #D5DAE0" }}>
              <div className="rv-cell" style={{ position: "absolute", inset: 0, padding: 4, background: ground, color: ink, fontSize: 12.5, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
                {name}
              </div>
            </div>
          ))}
        </div>
        {steps.map((step, i) => (
          <span key={step} style={{ position: "absolute", left: left + cellW * i - (i ? (i === 3 ? 28 : 14) : 0), width: 28, top: cellH * 3 + 5, textAlign: i ? (i === 3 ? "right" : "center") : "left" }}>
            {step}
          </span>
        ))}
        <span style={{ position: "absolute", left, width: cellW * 3, top: cellH * 3 + 24, textAlign: "center", fontSize: 13 }}>Performance</span>
      </div>
    </Section>
  );
}

function Process() {
  const step = 46;
  return (
    <div className="rv-process">
      <div style={{ padding: "0 16px 16px", borderRadius: 8, background: "#FFFFFF", boxShadow: SHADOW_FLOAT }}>
        <div style={{ height: 50, display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
          Review Process <Info />
        </div>
        <div style={{ position: "relative", padding: "14px 12px 4px", borderRadius: 6, border: "1px solid #DDE2E8" }}>
          <span style={{ position: "absolute", left: 16, top: 22, width: 8, height: step * 3, background: "#E3E7EB" }}>
            <span className="rv-line" style={{ position: "absolute", inset: 0, background: GREEN_BAND, transformOrigin: "50% 0" }} />
          </span>
          {PROCESS.map((says) => (
            <div key={says} style={{ position: "relative", height: step, display: "flex", gap: 12, fontSize: 12.5, lineHeight: "16px", fontWeight: 600 }}>
              <span style={{ position: "relative", flex: "none", width: 16, height: 16 }}>
                <span style={{ position: "absolute", inset: 3, borderRadius: "50%", background: "#8A8F96" }} />
                <span className="rv-done" style={{ position: "absolute", inset: 0 }}>
                  <Tick />
                </span>
              </span>
              <span className="rv-step">{says}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 14, fontWeight: 600 }}>
        <span style={{ height: 40, padding: "0 17px", borderRadius: 4, border: `1px solid ${BLUE}`, background: "#FFFFFF", color: BLUE, lineHeight: "38px", boxShadow: SHADOW_REST }}>To Details</span>
        <span className="rv-timelines" style={{ width: 142, height: 40, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: SHADOW_REST, ...WAITING }}>
          To Timelines
          <Icon size={14} width={2.6}>
            <path d="m9 6 6 6-6 6" />
          </Icon>
        </span>
      </div>
    </div>
  );
}

/** What Mesh published for Groww, and under it what the redesign itself changed. */
function Results() {
  const logo = (className: string, style: CSSProperties) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src="/home-cube/logos/groww.webp" alt="" width={484} height={132} style={{ position: "absolute", left: 0, top: 0, width: LOGO_W, height: LOGO_H, maxWidth: "none", ...style }} />
  );
  const small: CSSProperties = { margin: 0, fontFamily: SANS, fontSize: 13, lineHeight: "18px", color: MUTED, letterSpacing: "0.01em" };
  const stat = (value: string, label: string) => (
    <div className="rv-stat" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: 0 }}>
      <span style={{ fontFamily: SERIF, fontSize: 56, lineHeight: "58px", color: INK, letterSpacing: "-0.01em", fontVariantNumeric: "tabular-nums" }}>{value}</span>
      <span style={{ fontFamily: SANS, fontSize: 15, lineHeight: "20px", color: MUTED, textAlign: "center" }}>{label}</span>
    </div>
  );
  const rule = <div className="rv-rule" style={{ width: 48, height: 1, margin: "15px 0", background: "#CFC9BD", opacity: 0 }} />;
  return (
    <>
      <div
        className="rv-orb"
        style={{ position: "absolute", left: LOGO_LEFT, top: LOGO_TOP, width: LOGO_H, height: LOGO_H, borderRadius: "50%", background: "radial-gradient(circle at 38% 34%, #7C9BFF 0%, #4F69FD 62%, #4460F2 100%)", opacity: 0 }}
      />
      <div style={{ position: "absolute", left: LOGO_LEFT, top: LOGO_TOP, width: LOGO_W, height: LOGO_H }}>
        {logo("rv-mark", { clipPath: `inset(0 ${(1 - 140 / 484) * 100}% 0 0)`, opacity: 0 })}
        {logo("rv-word", { clipPath: "inset(0% 69% 0% 31%)", opacity: 0 })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: LOGO_TOP + LOGO_H + 12, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <p className="rv-by" style={{ ...small, marginBottom: 16, opacity: 0 }}>
          Published by Mesh
        </p>
        {stat("15%", "high performer density, up from 5%")}
        {rule}
        <p className="rv-by" style={{ ...small, marginBottom: 10, opacity: 0 }}>
          After the redesign
        </p>
        {stat("35%", "faster review cycle creation")}
        {rule}
        {stat("40%", "lower abandonment rate")}
      </div>
    </>
  );
}

// ─── The timelines ───

type Pt = { x: number; y: number };
type Box = Pt & { w: number; h: number };

function build(tl: gsap.core.Timeline, root: HTMLDivElement, story: StoryNumber) {
  const q = (s: string) => root.querySelector(s) as HTMLElement;
  const qa = (s: string) => Array.from(root.querySelectorAll<HTMLElement>(`.rv-${s}`));
  // Every move is a flat 2D transform, so text stays sharp at every zoom.
  const to = (at: number, target: gsap.TweenTarget, vars: gsap.TweenVars) => tl.to(target, { force3D: false, ...vars }, at);
  const fromTo = (at: number, target: gsap.TweenTarget, from: gsap.TweenVars, vars: gsap.TweenVars) =>
    tl.fromTo(target, { force3D: false, ...from }, { force3D: false, immediateRender: false, ...vars }, at);
  const set = (at: number, target: gsap.TweenTarget, vars: gsap.TweenVars) => tl.set(target, { force3D: false, ...vars }, at);

  const [cam, page, bloom, cursor, ripple, cap] = ["cam", "page", "bloom", "cursor", "ripple", "cap"].map((name) => q(`.rv-${name}`));
  const [count, none, same, across, drop, line, timelines] = ["count", "none", "same", "across", "drop", "line", "timelines"].map((name) => q(`.rv-${name}`));
  const [teams, views, fields, empty, filled, options, cells, ticks, steps] = ["team", "view", "field", "empty", "filled", "option", "cell", "done", "step"].map(qa);
  const elements = q(".rs-elements");

  // ---- Measured once with everything unfolded, at 1:1 (the stage may itself be scaled) ----
  gsap.set(cam, { x: 0, y: 0, scale: 1, transformOrigin: "0 0", force3D: false });
  gsap.set(page, { x: LEFT, y: 0, force3D: false });
  const k = root.getBoundingClientRect().width / W || 1;
  const rel = (el: Element, over: Element): Box => {
    const [r, o] = [el.getBoundingClientRect(), over.getBoundingClientRect()];
    return { x: (r.left - o.left) / k, y: (r.top - o.top) / k, w: r.width / k, h: r.height / k };
  };
  // The page is scrolled so that one of its sections is in the middle, but never under the story's header.
  const scrolled = (section: string) => {
    const { y, h } = rel(q(section), page);
    return Math.max(TOP - y, FOCUS.y - y - h / 2);
  };
  const [atReviewees, atElements, atCalibration, atProcess] = [".rs-reviewees", ".rs-elements", ".rs-calibration", ".rv-process"].map(scrolled);
  const on = (el: Element, scroll: number): Pt => {
    const b = rel(el, page);
    return { x: LEFT + b.x + b.w / 2, y: scroll + b.y + b.h / 2 };
  };
  const sameH = same.offsetHeight;
  // As close as the camera may come to something and still show all of its width.
  const zoom = (el: Element, want: number) => Math.min(want, (W - 28) / rel(el, page).w);
  const templates = q(".rv-templates");
  const [templatesAt, templatesZoom] = [on(templates, atElements), zoom(templates, 1.16)];
  const [sentence, sentenceZoom] = [on(same, atReviewees), zoom(same, 1.16)];
  const [field, menu, option] = [fields[0], drop, options[0]].map((el) => on(el, atElements));
  const menuZoom = zoom(drop, 1.16);
  const go = on(timelines, atProcess);

  // ---- Moves ----
  const look = (p: Pt, s: number) => ({ x: FOCUS.x - s * p.x, y: FOCUS.y - s * p.y, scale: s });
  const view = (at: number, p: Pt, s: number, duration = 0.6, ease = "power3.inOut") => to(at, cam, { ...look(p, s), duration, ease });
  const scroll = (at: number, y: number, duration: number) => to(at, page, { y, duration, ease: "power3.inOut" });
  const cursorIn = (at: number, p: Pt) => {
    set(at, cursor, { x: p.x, y: p.y });
    to(at, cursor, { opacity: 1, duration: 0.2, ease: "power1.out" });
  };
  const glide = (at: number, p: Pt, duration: number) => {
    to(at, cursor, { x: p.x, duration, ease: "power3.inOut" });
    to(at, cursor, { y: p.y, duration, ease: "power2.inOut" });
  };
  const cursorOut = (at: number) => to(at, cursor, { opacity: 0, duration: 0.2 });
  const ripplesAt = (at: number, p: Pt) => {
    set(at, ripple, { x: p.x - 18, y: p.y - 18, scale: 0.3, opacity: 0.55 });
    to(at, ripple, { scale: 1.9, opacity: 0, duration: 0.55, ease: "power2.out" });
  };
  // A press is instant: dark blue at once, a quick push, a ripple.
  const press = (at: number, button: HTMLElement, p: Pt) => {
    set(at, button, { backgroundColor: ACTIVE, transformOrigin: "50% 50%" });
    to(at, button, { scale: 0.95, duration: 0.08, ease: "power2.in" });
    to(at + 0.08, button, { scale: 1, duration: 0.22, ease: "back.out(3)" });
    ripplesAt(at + 0.02, p);
  };
  const light = (p: Pt, r: number) => ({ "--ax": `${p.x + BLEED}px`, "--ay": `${p.y + BLEED}px`, "--ar": `${r}px` });
  const middle: Pt = FOCUS;

  // ---- How each part starts: 2 and 3 on the picture before them ----
  gsap.set([cursor, ripple], { opacity: 0 });
  gsap.set(none, { opacity: story === 1 ? 1 : 0 });
  gsap.set(empty, { opacity: story === 3 ? 0 : 1 });
  gsap.set(filled, { opacity: story === 3 ? 1 : 0, y: story === 3 ? 0 : 5 });
  gsap.set(drop, { opacity: 0, scale: 0.97, y: -6, transformOrigin: "50% 0%" });
  gsap.set(cells, { opacity: 0, scale: 0.9 });
  gsap.set(line, { scaleY: 0 });
  gsap.set(ticks, { opacity: 0, scale: 0.4 });
  gsap.set(steps, { color: "#5B626B" });
  gsap.set(bloom, light(middle, story === 1 ? 0 : 1500));

  // The blue light drifts through all three as one, so nothing jumps between them.
  const [from, until] = [STARTS_AT[story] / TOTAL_SECONDS, (STARTS_AT[story] + STORY_SECONDS[story]) / TOTAL_SECONDS];
  qa("blob").forEach((blob, i) => {
    const drift = (f: number) => ({ x: BLOBS[i].to.x * f, y: BLOBS[i].to.y * f, scale: 1 + (BLOBS[i].to.scale - 1) * f });
    gsap.set(blob, { ...drift(from), force3D: false });
    to(0, blob, { ...drift(until), duration: STORY_SECONDS[story], ease: "none" });
  });

  if (story === 1) {
    const [list, create] = [q(".rv-list"), q(".rv-create")];
    const listY = Math.max(TOP, FOCUS.y - list.offsetHeight / 2);
    gsap.set(list, { x: LEFT, y: listY, force3D: false });
    const b = rel(create, list);
    const createAt: Pt = { x: LEFT + b.x + b.w / 2, y: listY + b.y + b.h / 2 };
    const rest: Pt = { x: 195, y: 330 };
    gsap.set(page, { y: atReviewees + 44, opacity: 0 });
    gsap.set([...teams, ...views, same], { opacity: 0 });
    gsap.set([...views, same], { height: 0 });
    gsap.set(across, { backgroundSize: "0% 100%" });
    count.textContent = "0 Employees";

    // The review cycles, and in on the button.
    cursorIn(0.35, { x: 262, y: listY + 300 });
    glide(0.5, { x: createAt.x + 30, y: createAt.y + 5 }, 1.05);
    view(0.95, createAt, 1.16, 0.7);
    press(1.75, create, { x: createAt.x + 30, y: createAt.y + 5 });

    // The blue light blooms from the button, and the page comes up in it.
    set(1.8, bloom, light(middle, 0));
    to(1.82, bloom, { "--ar": "1500px", duration: 1.2, ease: "power3.out" });
    view(1.95, rest, 1, 0.8);
    cursorOut(1.95);
    fromTo(1.98, list, { filter: "blur(0px)" }, { opacity: 0, filter: "blur(6px)", duration: 0.34, ease: "power2.in" });
    to(2.35, page, { opacity: 1, duration: 0.3, ease: "power1.out" });
    to(2.35, page, { y: atReviewees, duration: 0.65, ease: "expo.out" });

    // Three teams join, one after the other.
    let sum = 0;
    const people = { n: 0 };
    const show = () => void (count.textContent = `${Math.round(people.n)} Employees`);
    VIEWS.forEach(([, joining], i) => {
      const at = 3.2 + i * 0.42;
      sum += joining;
      if (!i) to(at, none, { opacity: 0, duration: 0.08 });
      to(at, teams[i], { opacity: 1, duration: 0.18 });
      to(at, views[i], { height: 40, duration: 0.4, ease: "expo.out" });
      to(at + 0.06, views[i], { opacity: 1, duration: 0.22 });
      tl.to(people, { n: sum, duration: 0.01, ease: "steps(1)", onUpdate: show }, at); // no number in between
    });

    // All with the same settings.
    to(4.6, same, { height: sameH, duration: 0.4, ease: "expo.out" });
    to(4.66, same, { opacity: 1, duration: 0.24 });
    view(4.85, sentence, sentenceZoom, 0.7);
    to(5.4, across, { backgroundSize: "100% 100%", duration: 0.7, ease: "sine.inOut" });
    view(5.7, sentence, sentenceZoom * 1.02, 1.8, "sine.inOut");
  }

  if (story === 2) {
    gsap.set(page, { y: atReviewees });
    gsap.set(cam, { ...look(sentence, sentenceZoom * 1.02), force3D: false });

    // On to the templates.
    view(0.25, middle, 1, 0.7);
    scroll(0.35, atElements, 0.85);

    // The first one is opened, and a template picked.
    const fieldPress: Pt = { x: field.x + 60, y: field.y + 4 };
    cursorIn(1.35, { x: fieldPress.x + 50, y: fieldPress.y + 130 });
    glide(1.4, fieldPress, 0.55);
    to(2.0, fields[0], { borderColor: BLUE, duration: 0.08 });
    ripplesAt(2.02, fieldPress);
    set(2.08, elements, { zIndex: 1 }); // the menu opens over the next section
    to(2.1, drop, { opacity: 1, duration: 0.14 });
    to(2.1, drop, { scale: 1, y: 0, duration: 0.36, ease: "expo.out" });
    view(2.2, menu, menuZoom, 0.6);
    const optionPress: Pt = { x: option.x + 20, y: option.y + 5 };
    glide(2.75, optionPress, 0.45);
    to(3.0, options[0], { backgroundColor: LIT, duration: 0.1 });
    set(3.5, options[0], { backgroundColor: PRESS_BG, color: ACTIVE });
    ripplesAt(3.52, optionPress);
    to(3.7, drop, { opacity: 0, scale: 0.98, duration: 0.14, ease: "power1.in" });
    set(3.85, elements, { zIndex: 0 });
    cursorOut(3.7);

    // All four are filled in.
    view(3.75, templatesAt, templatesZoom, 0.65);
    REVIEWS.forEach((_, i) => {
      const at = 4.0 + i * 0.3;
      to(at, empty[i], { opacity: 0, duration: 0.08 });
      to(at, fields[i], { borderColor: BLUE, duration: 0.1 });
      to(at + 0.5, fields[i], { borderColor: "#999999", duration: 0.35 });
      to(at + 0.05, filled[i], { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
    });
    view(5.6, templatesAt, templatesZoom * 1.02, 1.9, "sine.inOut");
  }

  if (story === 3) {
    gsap.set(page, { y: atElements });
    gsap.set(cam, { ...look(templatesAt, templatesZoom * 1.02), force3D: false });

    // The performance grid, from Risk in one corner to Star in the other.
    view(0.15, middle, 1, 0.6);
    scroll(0.2, atCalibration, 0.75);
    cells.forEach((cell, i) => {
      const at = 0.95 + (2 - Math.floor(i / 3) + (i % 3)) * 0.09;
      to(at, cell, { opacity: 1, duration: 0.12, ease: "none" });
      to(at, cell, { scale: 1, duration: 0.4, ease: "expo.out" });
    });

    // The process, ticked off, and on to the timelines.
    scroll(2.0, atProcess, 0.75);
    to(2.6, line, { scaleY: 1, duration: 0.66, ease: "sine.inOut" });
    ticks.forEach((tick, i) => {
      const at = 2.6 + i * 0.2;
      to(at, tick, { opacity: 1, duration: 0.1 });
      to(at, tick, { scale: 1, duration: 0.36, ease: "back.out(2.4)" });
      to(at, steps[i], { color: GREEN, duration: 0.16 });
    });
    const goPress: Pt = { x: go.x + 6, y: go.y + 6 };
    to(3.3, timelines, { backgroundColor: BLUE, color: "#FFFFFF", duration: 0.14 });
    cursorIn(3.3, { x: goPress.x - 40, y: goPress.y - 130 });
    glide(3.35, goPress, 0.55);
    press(4.0, timelines, goPress);

    // The page leaves, the light folds into Groww's mark, and the results stay to the end.
    const fold = 4.35;
    const orb: Pt = { x: LOGO_LEFT + LOGO_H / 2, y: LOGO_TOP + LOGO_H / 2 };
    to(fold - 0.1, cap, { opacity: 0, y: 6, duration: 0.3, ease: "power2.in" });
    cursorOut(fold);
    fromTo(fold, page, { filter: "blur(0px)" }, { opacity: 0, filter: "blur(6px)", duration: 0.32, ease: "power2.in" });
    to(fold + 0.05, bloom, { ...light(orb, 0), duration: 0.6, ease: "power3.inOut" });
    fromTo(fold + 0.3, ".rv-orb", { opacity: 0, scale: 2.6 }, { opacity: 1, scale: 1, duration: 0.34, ease: "power3.out" });
    to(fold + 0.58, ".rv-mark", { opacity: 1, duration: 0.12 });
    to(fold + 0.64, ".rv-orb", { opacity: 0, duration: 0.14 });
    set(fold + 0.64, ".rv-word", { opacity: 1 });
    fromTo(fold + 0.64, ".rv-word", { clipPath: "inset(0% 69% 0% 31%)", x: -8 }, { clipPath: "inset(0% 0% 0% 31%)", x: 0, duration: 0.5, ease: "expo.out" });
    fromTo(fold + 0.75, qa("by"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.2, ease: "power2.out" });
    fromTo(fold + 0.8, qa("stat"), { opacity: 0, y: 14, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, stagger: 0.14, ease: "expo.out" });
    fromTo(fold + 0.92, qa("rule"), { opacity: 0, scaleX: 0.4 }, { opacity: 1, scaleX: 1, duration: 0.4, stagger: 0.14, ease: "power2.out" });
  }

  tl.set({}, {}, STORY_SECONDS[story]);
}
