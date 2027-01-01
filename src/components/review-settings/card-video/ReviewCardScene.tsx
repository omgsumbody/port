"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { useSlideTimeline } from "@/components/stories/clock";

/*
 * The first film of the Review Settings popup. ReviewFilm.tsx has taken its place there, and this one stays for its pieces:
 * the phone story (../stories) is built with them.
 *
 * It is made like Maven's (MavenCardSceneV2): pieces of the real
 * product on the portfolio's paper, one camera that moves in on every action, and nothing pale to read. Only the light
 * behind it is Mesh's blue, since the rainbow stands for Maven's AI. What it shows is the real Review Design page.
 *
 *   0.0  The review cycles. The cursor crosses them, and Create New Review Cycle is pressed.
 *   2.0  Blue blooms from the button: Plug and play. Smart defaults.
 *   3.5  The page that sets it all up, with its menu on the left. Three teams join, all with the same settings.
 *   6.3  One template is picked, and all four are filled in.
 *   8.9  The performance grid takes on its colours.
 *  10.2  The whole menu is ticked off, the process is ready, and To Timelines is pressed.
 *  11.8  All of it folds into Groww's mark, with the result Mesh published for them.
 *  14.1  The name. Its mark turns into the button again, which is the first picture.
 */

export const SCENE_W = 960;
export const SCENE_H = 480;
export const SCENE_SECONDS = 15;

// Mesh's colours, taken from the page itself. Where one of its words was too pale to read, it is a shade darker here.
export const UI = "#333333";
export const SOFT = "#666666";
export const LINE = "#E6E9ED";
export const BLUE = "#1565BC";
export const BLUE_DARK = "#104F95";
export const ACTIVE = "#0B3A70";
export const PRESS_BG = "#DCE8F6";
export const HOVER = "#F0F6FD";
export const LIT = "#E6F1FD";
export const GREEN = "#3B7527";
export const GREEN_BAND = "#DBF2D3";
export const WAITING = { backgroundColor: "#D3E2F2", color: "#47627F" };

// The portfolio's paper and type around the product.
export const PAPER = "#F2F0EB";
export const INK = "#121212";
export const MUTED = "#66635C";
export const SERIF = "var(--font-anthropic-serif), Georgia, serif";
export const SANS = "var(--font-anthropic-sans), var(--font-inter), sans-serif";

export const SHADOW_REST = "0px 1px 2px 0px rgba(16,24,40,0.06), 0px 18px 40px -18px rgba(60,48,20,0.22)";
export const SHADOW_FLOAT = "0px 2px 6px 0px rgba(16,24,40,0.07), 0px 26px 50px -14px rgba(16,24,40,0.3)";
export const SHADOW_POP = "0 0 0 1px rgba(16,24,40,0.06), 0 2px 4px rgba(16,24,40,0.08), 0 16px 36px -6px rgba(16,24,40,0.3), 0 30px 60px -18px rgba(16,24,40,0.24)";

export const CYCLES = [
  { when: "Jan 02, 2025 to Jun 30, 2025", users: "Product, Sales, Engineering", more: "Customized settings across", at: "Dec 16, 2025", status: "In-Progress" },
  { when: "Not Assigned", users: "Not Assigned", at: "Jan 03, 2026", status: "Draft" },
  { when: "Jan 02, 2025 to Jun 30, 2025", users: "Product, Sales, Engineering +6", at: "Jun 09, 2025", status: "In-Progress" },
  { when: "Jan 02, 2025 to Jun 30, 2025", users: "Product, Sales, Engineering +6", more: "Customized settings across", at: "Mar 18, 2025", status: "Completed" },
];
export const STATUS: Record<string, CSSProperties> = {
  "In-Progress": { background: "#FFF1D2", color: "#7D5E00" },
  Draft: { background: "#ECEEF1", color: UI },
  Completed: { background: "#CDEFC4", color: "#1A5724" },
};
const PARTS = ["Details", "Reviewees", "Reviewers", "Elements", "Form Filling Experience", "Calibration", "Share Results"];
const LATER = ["Timelines", "Validation", "Summary"];
export const VIEWS: [team: string, people: number][] = [["Product", 6], ["Engineering", 24], ["Sales", 12]];
export const REVIEWS = ["Self", "Manager", "Peer", "Upward"];
export const OPTIONS = ["Annual 2025 Template", "Bi-Annual 2025 Template", "Manager 2025 Template", "Upward 2025 Template"];
export const INSIDE = "5 Goals • 7 Competencies • 2 Overall QNAs";
const GOLD = ["#FFEFD4", "#7D5E00"];
const ORANGE = ["#FFE7C5", "#96490F"];
const LEAF = ["#DBF2D3", "#33691F"];
export const GRID: [name: string, colours: string[]][] = [
  ["Potential Gem", GOLD],
  ["High Potential", LEAF],
  ["Star", ["#BFE8C6", "#1A5724"]],
  ["Inconsistent Player", ORANGE],
  ["Core Player", GOLD],
  ["Potential Gem", LEAF],
  ["Risk", ["#FFE1D9", "#B32700"]],
  ["Average", ORANGE],
  ["Solid Performer", GOLD],
];
export const PROCESS = [
  "Reviews Assignment and Completion by Employees",
  "Calibration by Admins and Manager of Managers",
  "Sharing of Performance Snapshot",
  "Acknowledgement of Performance Snapshot",
];

const BLOOM_MASK = "radial-gradient(circle at var(--ax) var(--ay), #000 calc(var(--ar) - 110px), transparent var(--ar))";
const BLOBS = [
  { x: -170, y: -230, size: 640, color: "rgba(0,142,240,0.42)", to: { x: 90, y: 50, scale: 1.1 } },
  { x: 560, y: -220, size: 600, color: "rgba(21,101,188,0.34)", to: { x: -80, y: 60, scale: 1.06 } },
  { x: 470, y: 210, size: 560, color: "rgba(125,190,250,0.5)", to: { x: -100, y: -40, scale: 1.12 } },
  { x: -120, y: 220, size: 520, color: "rgba(255,255,255,0.62)", to: { x: 80, y: -50, scale: 1.05 } },
  { x: 250, y: -290, size: 460, color: "rgba(16,70,160,0.2)", to: { x: 50, y: 40, scale: 1 } },
  { x: 700, y: 250, size: 420, color: "rgba(0,120,215,0.2)", to: { x: -50, y: -30, scale: 1.08 } },
];

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const TILE = 96;
const TILES = Array.from({ length: (SCENE_W / TILE) * (SCENE_H / TILE) }, (_, i) => [i % (SCENE_W / TILE), Math.floor(i / (SCENE_W / TILE))]);

// The list alone on the paper, and later the menu next to the page. The popup's round close button lies over the top right
// corner of the film, from 895 on and down to 65, so both stay clear of it.
const LIST_W = 716;
const LIST_S = 1.15;
const BUTTON_W = 226;
const MENU_W = 208;
const PAGE_W = 564;
const GAP = 24;
const S = 1.04;
const MENU_X = (SCENE_W - (MENU_W + GAP + PAGE_W) * S) / 2;
const PAGE_X = MENU_X + (MENU_W + GAP) * S;

// Groww's logo: the mark takes up the first 133 of its 484 pixels, the name starts at 166.
const GROWW_W = (40 * 484) / 132;
const GROWW = { src: "/home-cube/logos/groww.webp", w: GROWW_W, h: 40, left: (SCENE_W - GROWW_W) / 2, top: 122 };

export default function ReviewCardScene() {
  const root = useRef<HTMLDivElement>(null);
  useSlideTimeline((tl) => {
    if (root.current) build(tl, root.current);
  }, root);

  return (
    <div
      ref={root}
      aria-hidden="true"
      style={{
        position: "relative",
        width: SCENE_W,
        height: SCENE_H,
        overflow: "hidden",
        background: PAPER,
        color: UI,
        fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
        fontSize: 14,
        lineHeight: "20px",
        whiteSpace: "nowrap",
      }}
    >
      {/* Paper tiles */}
      <div style={{ position: "absolute", inset: 0 }}>
        {TILES.map(([c, r]) => (
          <div
            key={`${c}-${r}`}
            className="rs-tile"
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

      {/* The blue light, while a review cycle is being set up */}
      <div
        className="rs-bloom"
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(120deg, #D9E7F8 0%, #E7F0FB 52%, #DDEBF6 100%)",
          maskImage: BLOOM_MASK,
          WebkitMaskImage: BLOOM_MASK,
          ...({ "--ax": "480px", "--ay": "240px", "--ar": "0px" } as CSSProperties),
        }}
      >
        {BLOBS.map((b) => (
          <div
            key={b.color}
            className="rs-blob"
            style={{ position: "absolute", left: b.x, top: b.y, width: b.size, height: b.size, borderRadius: "50%", background: `radial-gradient(closest-side, ${b.color}, rgba(255,255,255,0))` }}
          />
        ))}
        <div
          className="rs-streak"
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

      <div style={{ position: "absolute", inset: 0, backgroundImage: GRAIN, backgroundSize: "200px 200px", opacity: 0.055, mixBlendMode: "multiply", pointerEvents: "none" }} />

      {/* The product, under one camera that moves in on each action */}
      <div className="rs-cam" style={{ position: "absolute", inset: 0 }}>
        <List />
        <Menu />
        <div className="rs-page" style={{ position: "absolute", left: 0, top: 0, width: PAGE_W, display: "flex", flexDirection: "column", gap: 18 }}>
          <Reviewees />
          <Elements />
          <Calibration />
          <Results />
        </div>
        <div className="rs-ripple" style={{ position: "absolute", left: 0, top: 0, width: 36, height: 36, borderRadius: "50%", background: "rgba(21,101,188,0.24)", opacity: 0 }} />
        <div className="rs-cursor" style={{ position: "absolute", left: 0, top: 0, opacity: 0 }}>
          <svg width="25" height="25" viewBox="0 0 22 22" style={{ display: "block", transform: "translate(-3.4px,-2.3px)", filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.28))" }}>
            <path d="M3 2.2 18 11l-6.6 1.4L8.2 19z" fill="#121212" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* What the page is about, said once */}
      <p
        style={{ position: "absolute", inset: 0, margin: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: SERIF, fontSize: 56, lineHeight: "64px", letterSpacing: "-0.015em", color: INK }}
      >
        <span className="rs-word" style={{ opacity: 0 }}>
          Plug and play.
        </span>
        <span className="rs-word" style={{ opacity: 0 }}>
          Smart defaults.
        </span>
      </p>

      {/* The result Mesh published for Groww */}
      <div
        className="rs-orb"
        style={{
          position: "absolute",
          left: GROWW.left,
          top: GROWW.top,
          width: GROWW.h,
          height: GROWW.h,
          borderRadius: "50%",
          background: "radial-gradient(circle at 38% 34%, #7C9BFF 0%, #4F69FD 62%, #4460F2 100%)",
          opacity: 0,
        }}
      />
      <div className="rs-groww" style={{ position: "absolute", left: GROWW.left, top: GROWW.top, width: GROWW.w, height: GROWW.h }}>
        <Logo className="rs-groww-mark" style={{ clipPath: `inset(0 ${(1 - 140 / 484) * 100}% 0 0)`, opacity: 0 }} />
        <Logo className="rs-groww-name" style={{ clipPath: "inset(0% 100% 0% 31%)" }} />
      </div>
      <p
        className="rs-by"
        style={{ position: "absolute", left: 0, right: 0, top: GROWW.top + GROWW.h + 14, margin: 0, textAlign: "center", fontFamily: SANS, fontSize: 13, lineHeight: "18px", color: MUTED, letterSpacing: "0.01em", opacity: 0 }}
      >
        Published by Mesh
      </p>
      <p
        className="rs-number"
        style={{ position: "absolute", left: 0, right: 0, top: 224, margin: 0, textAlign: "center", fontFamily: SERIF, fontSize: 92, lineHeight: "92px", letterSpacing: "-0.02em", color: INK, opacity: 0 }}
      >
        5%
      </p>
      <p
        className="rs-of"
        style={{ position: "absolute", left: 0, right: 0, top: 328, margin: 0, textAlign: "center", fontFamily: SANS, fontSize: 16, lineHeight: "22px", color: MUTED, opacity: 0 }}
      >
        high performer density, up from 5%
      </p>

      {/* The name */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <span className="rs-slot" style={{ flex: "none", width: 42, height: 42 }} />
        <span style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span className="rs-name" style={{ fontFamily: SERIF, fontSize: 48, lineHeight: "52px", color: INK, letterSpacing: "-0.01em", opacity: 0 }}>
            Review Settings
          </span>
          <span className="rs-maker" style={{ fontFamily: SANS, fontSize: 18, lineHeight: "24px", color: MUTED, opacity: 0 }}>
            by Mesh.ai
          </span>
        </span>
      </div>
      {/* Its mark, which grows into the button */}
      <div className="rs-fly" style={{ position: "absolute", left: 0, top: 0, width: 36, height: 36, background: BLUE, color: "#FFFFFF", overflow: "hidden", opacity: 0 }}>
        <span className="rs-fly-mark" style={{ position: "absolute", left: 0, top: 0, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={21} width={2}>
            <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
            <circle cx="16" cy="7" r="3" />
            <circle cx="8" cy="17" r="3" />
          </Icon>
        </span>
        <span className="rs-fly-label" style={{ position: "absolute", left: 0, top: 0, opacity: 0 }}>
          <CreateLabel />
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The product, at Mesh's own sizes. The scene scales it.

export function Icon({ size = 16, width = 1.8, children, style }: { size?: number; width?: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flex: "none", ...style }}>
      {children}
    </svg>
  );
}
export const Down = ({ up = false }: { up?: boolean }) => (
  <Icon size={14} width={2.4}>
    <path d={up ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />
  </Icon>
);
export const Info = () => (
  <Icon size={15} style={{ color: SOFT }}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 11v5.5M12 7.6v.1" />
  </Icon>
);

/** Groww's own logo. It is there twice, once for its mark and once for its name, so they can arrive one after the other. */
function Logo({ className, style }: { className: string; style: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={GROWW.src} alt="" width={484} height={132} style={{ position: "absolute", left: 0, top: 0, width: GROWW.w, height: GROWW.h, maxWidth: "none", ...style }} />;
}

function CreateLabel() {
  return (
    <span style={{ width: BUTTON_W, height: 36, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontWeight: 600 }}>
      <Icon size={16} width={2.4}>
        <path d="M12 4.5v15M4.5 12h15" />
      </Icon>
      Create New Review Cycle
    </span>
  );
}

function List() {
  const columns: CSSProperties = { display: "grid", gridTemplateColumns: "235px 221px 126px 94px", padding: "0 20px", alignItems: "center" };
  return (
    <div className="rs-list" style={{ position: "absolute", left: 0, top: 0, width: LIST_W, borderRadius: 8, background: "#FFFFFF", boxShadow: SHADOW_REST, paddingBottom: 6 }}>
      <div style={{ height: 68, display: "flex", alignItems: "center", gap: 10, padding: "0 20px" }}>
        <span style={{ color: SOFT }}>Showing</span>
        <span style={{ height: 28, padding: "0 13px", borderRadius: 14, background: LIT, border: `1px solid ${BLUE}`, color: BLUE_DARK, fontWeight: 600, lineHeight: "26px" }}>Active Cycles (18)</span>
        <span style={{ height: 28, padding: "0 14px", borderRadius: 14, background: "#EEF0F3", color: "#555B63", fontWeight: 500, lineHeight: "28px" }}>Archived (12)</span>
        <span className="rs-create" style={{ marginLeft: "auto", width: BUTTON_W, height: 36, borderRadius: 4, background: BLUE, color: "#FFFFFF" }}>
          <CreateLabel />
        </span>
      </div>
      <div style={{ ...columns, height: 36, background: "#F5F7F9", fontWeight: 500, color: "#4D4D4D" }}>
        <span>Review cycle and Review period</span>
        <span>Users</span>
        <span>Last updated on</span>
        <span>Status</span>
      </div>
      {CYCLES.map(({ when, users, more, at, status }, i) => (
        <div key={i} className="rs-row" style={{ ...columns, height: 50, borderTop: i ? `1px solid ${LINE}` : undefined, background: "rgba(240,246,253,0)" }}>
          <span>
            2025 Feedback Cycle
            <span style={{ display: "block", fontSize: 12, lineHeight: "16px", color: SOFT }}>{when}</span>
          </span>
          <span>
            {users}
            {more && <span style={{ display: "block", fontSize: 12, lineHeight: "16px", color: SOFT }}>{more}</span>}
          </span>
          <span>{at}</span>
          <span>
            <span style={{ display: "inline-block", height: 24, padding: "0 8px", borderRadius: 4, fontSize: 12, lineHeight: "24px", fontWeight: 600, ...STATUS[status] }}>{status}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/** A dot of the menu, with the tick that takes its place. */
function Dot({ size, color = "#8A8F96", name }: { size: number; color?: string; name: string }) {
  return (
    <span style={{ position: "relative", flex: "none", width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span className={`rs-dot-${name}`} style={{ width: size, height: size, borderRadius: "50%", background: color }} />
      <span className={`rs-tick-${name}`} style={{ position: "absolute", inset: 0, opacity: 0 }}>
        <Tick />
      </span>
    </span>
  );
}
export function Tick({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" style={{ display: "block" }}>
      <circle cx="8" cy="8" r="7.5" fill={GREEN} />
      <path d="m4.8 8.3 2.2 2.2 4.3-4.6" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Menu() {
  const row: CSSProperties = { position: "relative", display: "flex", alignItems: "center", gap: 10, height: 31 };
  return (
    <div className="rs-menu" style={{ position: "absolute", left: 0, top: 0, width: MENU_W, padding: 8, borderRadius: 8, background: "#FFFFFF", boxShadow: SHADOW_FLOAT, opacity: 0 }}>
      <span style={{ position: "absolute", left: 24.25, top: 24, bottom: 23, width: 1.5, background: "#D8DDE3" }} />
      <div style={{ ...row, height: 32, padding: "0 10px 0 9px", borderRadius: 6, background: LIT, color: BLUE_DARK, fontWeight: 600 }}>
        <Dot size={11} color="#AF5C20" name="all" />
        Review Design
        <span style={{ marginLeft: "auto" }}>
          <Down up />
        </span>
      </div>
      <div className="rs-parts" style={{ overflow: "hidden" }}>
        {PARTS.map((part, i) => (
          <div key={part} className="rs-part" style={{ ...row, height: i === 4 ? 44 : 31, paddingLeft: 27, color: SOFT, whiteSpace: "normal" }}>
            <span style={{ position: "absolute", left: 17, width: 9, height: 1.5, background: "#D8DDE3" }} />
            <Dot size={7} name={`${i}`} />
            <span style={{ lineHeight: "17px" }}>{part}</span>
          </div>
        ))}
      </div>
      {LATER.map((part) => (
        <div key={part} style={{ ...row, paddingLeft: 9, color: SOFT }}>
          <Dot size={11} name={part} />
          {part}
        </div>
      ))}
    </div>
  );
}

export function Section({ name, icon, title, says, children }: { name: string; icon: ReactNode; title: string; says: string; children: ReactNode }) {
  return (
    <div className={`rs-${name}`} style={{ position: "relative", zIndex: 0, padding: "0 16px 14px", borderRadius: 8, background: "#FFFFFF", boxShadow: SHADOW_FLOAT }}>
      <div style={{ height: 57, display: "flex", alignItems: "center", gap: 12, borderBottom: `1px solid ${LINE}` }}>
        <Icon size={22} width={1.9}>
          {icon}
        </Icon>
        <span style={{ fontWeight: 600, lineHeight: "18px" }}>
          {title}
          <span style={{ display: "block", fontSize: 12, lineHeight: "16px", fontWeight: 400, color: SOFT }}>{says}</span>
        </span>
      </div>
      {children}
    </div>
  );
}

export function Radio({ on = false, children }: { on?: boolean; children: ReactNode }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ flex: "none", width: 18, height: 18, borderRadius: "50%", border: `2px solid ${on ? BLUE : "#4D4D4D"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {on && <span style={{ width: 8, height: 8, borderRadius: "50%", background: BLUE }} />}
      </span>
      <span>{children}</span>
    </span>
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
      <div style={{ height: 58, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Radio on>
          <span style={{ fontWeight: 600 }}>Select subset of employees</span>
          <span style={{ display: "block", fontSize: 12, lineHeight: "16px", color: SOFT }}>Use existing Views, create a new one or upload a tailor-made list</span>
        </Radio>
        <span className="rs-count" style={{ minWidth: 98, height: 24, borderRadius: 4, background: "#F0F1F3", fontSize: 12, lineHeight: "24px", fontWeight: 600, textAlign: "center" }}>
          0 Employees
        </span>
      </div>
      <div className="rs-pick" style={{ marginLeft: 30 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Select your Views: <Info />
        </div>
        <div style={{ position: "relative", width: 290, height: 34, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #999999" }}>
          <span className="rs-none" style={{ position: "absolute", left: 0, color: "#707070" }}>
            Add Views
          </span>
          <span>
            {VIEWS.map(([team], i) => (
              <span key={team} className="rs-team" style={{ opacity: 0 }}>
                {i ? ", " : ""}
                {team}
              </span>
            ))}
          </span>
          <Down />
        </div>
        <div className="rs-views" style={{ marginTop: 10 }}>
          {VIEWS.map(([team, people]) => (
            <div key={team} className="rs-view" style={{ height: 38, overflow: "hidden" }}>
              <div style={{ height: 38, display: "flex", alignItems: "center", gap: 12, borderTop: `1px solid ${LINE}`, paddingLeft: 8 }}>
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
      <div className="rs-same" style={{ overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 10, padding: "9px 12px", border: "1px solid #DDE2E8", borderRadius: 6, background: "#FCFDFE" }}>
          <span style={{ marginTop: 2.5 }}>
            <Info />
          </span>
          <span>
            <span className="rs-sentence">
              All settings are{" "}
              <span className="rs-across" style={{ borderRadius: 3, padding: "1px 0", backgroundImage: "linear-gradient(rgba(21,101,188,0.18), rgba(21,101,188,0.18))", backgroundRepeat: "no-repeat", backgroundSize: "0% 100%" }}>
                the same across the above added views.
              </span>
            </span>
            <br />
            To customize settings for each view, switch to <span style={{ color: BLUE }}>Detailed setup</span>
          </span>
        </div>
      </div>
    </Section>
  );
}

export const MeshMark = () => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/maven/mesh-mark.svg" alt="" width={18} height={18} style={{ display: "block", flex: "none" }} />
);

function Elements() {
  return (
    <Section
      name="elements"
      title="Elements"
      says="Set your Review Criteria and pick Templates"
      icon={<path d="M12 10.5v6M9 13.5h6M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />}
    >
      <div style={{ height: 50, display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
        Reviewer Templates <Info />
        <span style={{ marginLeft: "auto", height: 32, display: "flex", alignItems: "center", gap: 8, padding: "0 13px", border: `1px solid ${BLUE}`, borderRadius: 4, color: BLUE }}>
          <Icon size={14} width={2.4}>
            <path d="M12 4.5v15M4.5 12h15" />
          </Icon>
          Create Template
        </span>
      </div>
      <p style={{ margin: 0, padding: "10px 0 4px", borderTop: `1px solid ${LINE}`, fontSize: 13.4 }}>Configure your Reviewer Templates below or create a new template as you see fit</p>
      <div className="rs-templates" style={{ position: "relative" }}>
        {REVIEWS.map((who) => (
          <div key={who} className="rs-template" style={{ height: 50, display: "flex", alignItems: "center" }}>
            <span style={{ width: 110, fontSize: 12.5 }}>{who} Review:</span>
            <span className="rs-field" style={{ position: "relative", width: 266, height: 42, borderBottom: "1px solid #999999" }}>
              <span className="rs-empty" style={{ position: "absolute", left: 0, top: 11, color: "#707070" }}>
                Select a template
              </span>
              <span className="rs-filled" style={{ position: "absolute", left: 0, top: 2, opacity: 0 }}>
                2025 Annual {who} Template
                <span style={{ display: "block", fontSize: 11.5, lineHeight: "16px", color: SOFT }}>{INSIDE}</span>
              </span>
              <span style={{ position: "absolute", right: 2, top: 14 }}>
                <Down />
              </span>
            </span>
            <span className="rs-preview" style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: BLUE, opacity: 0 }}>
              <Icon size={14}>
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </Icon>
              Preview this Template
            </span>
          </div>
        ))}
        <div className="rs-drop" style={{ position: "absolute", left: 104, top: 48, width: 298, padding: "8px 0 6px", borderRadius: 6, background: "#FFFFFF", boxShadow: SHADOW_POP, opacity: 0 }}>
          <div style={{ height: 30, margin: "0 8px 6px", display: "flex", alignItems: "center", gap: 8, padding: "0 8px", border: "1px solid #8C939C", borderRadius: 4, fontSize: 13, color: "#707070" }}>
            <Icon size={14} width={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </Icon>
            Search Templates
          </div>
          {OPTIONS.map((option, i) => (
            <div key={option} className="rs-option" style={{ height: 42, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", background: "rgba(230,241,253,0)" }}>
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
  const [cellW, cellH, left] = [158, 68, 58];
  const steps = ["0", "1.6", "3.3", "5"];
  return (
    <Section
      name="calibration"
      title="Calibration"
      says="Set reporting style for performance at Cycle’s end"
      icon={<path d="M4.5 3H10v18H4.5A1.5 1.5 0 0 1 3 19.5v-15A1.5 1.5 0 0 1 4.5 3ZM14 3h5.5A1.5 1.5 0 0 1 21 4.5V9h-7V3ZM14 13h7v6.5a1.5 1.5 0 0 1-1.5 1.5H14v-8Z" />}
    >
      <div style={{ height: 42, display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
        Performance Grid <Info />
      </div>
      <div className="rs-grid" style={{ position: "relative", height: cellH * 3 + 44, fontSize: 12, lineHeight: "16px", fontWeight: 600 }}>
        <span style={{ position: "absolute", left: -24, top: (cellH * 3) / 2 - 8, width: 64, textAlign: "center", transform: "rotate(-90deg)", fontSize: 13 }}>Potential</span>
        {steps.map((step, i) => (
          <span key={step} style={{ position: "absolute", left: 20, width: 28, top: cellH * (3 - i) - (i ? (i === 3 ? 1 : 8) : 15), textAlign: "right" }}>
            {step}
          </span>
        ))}
        <div style={{ position: "absolute", left, top: 0, width: cellW * 3, height: cellH * 3, borderRadius: 6, overflow: "hidden", background: "#FFFFFF", boxShadow: "inset 0 0 0 1px #D5DAE0" }}>
          {GRID.map(([name, [ground, ink]], i) => (
            <div key={i} style={{ position: "absolute", left: (i % 3) * cellW, top: Math.floor(i / 3) * cellH, width: cellW, height: cellH, boxShadow: "inset 0 0 0 0.5px #D5DAE0" }}>
              <div className="rs-cell" style={{ position: "absolute", inset: 0, background: ground, color: ink, fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0 }}>
                <span style={{ padding: "0 6px 5px", borderBottom: `1px dashed ${ink}66` }}>{name}</span>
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

function Results() {
  return (
    <div className="rs-results" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <Section name="share" title="Share Results" says="Set how the Performance Snapshot reaches employees" icon={<path d="M15 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 2h6v4H9zM9 12h6M9 16h6" />}>
        <p style={{ margin: 0, padding: "12px 0 8px" }}>How will the Performance Snapshot be shared?</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Radio on>Admin shares with manager shares with employee</Radio>
          <Radio>Admin shares directly with employee</Radio>
        </div>
      </Section>
      <div className="rs-process" style={{ position: "relative", zIndex: 0, padding: "0 16px 16px", borderRadius: 8, background: "#FFFFFF", boxShadow: SHADOW_FLOAT }}>
        <div style={{ height: 42, display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
          Review Process <Info />
        </div>
        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "138px 132px 116px 130px", padding: "12px 0 12px 14px", borderRadius: 6, border: "1px solid #DDE2E8" }}>
          <span style={{ position: "absolute", left: 22, top: 16, width: 386, height: 8, background: "#E3E7EB" }}>
            <span className="rs-line" style={{ position: "absolute", inset: 0, background: GREEN_BAND, transformOrigin: "0 50%" }} />
          </span>
          {PROCESS.map((step) => (
            <span key={step} style={{ position: "relative", whiteSpace: "normal", fontSize: 11.5, lineHeight: "15.5px", fontWeight: 600, paddingRight: 8 }}>
              <span style={{ position: "relative", display: "block", width: 16, height: 16, marginBottom: 7 }}>
                <span style={{ position: "absolute", inset: 3, borderRadius: "50%", background: "#8A8F96" }} />
                <span className="rs-done" style={{ position: "absolute", inset: 0, opacity: 0 }}>
                  <Tick />
                </span>
              </span>
              <span className="rs-step" style={{ color: "#5B626B" }}>
                {step}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, fontWeight: 600 }}>
        <span style={{ height: 38, padding: "0 17px", borderRadius: 4, border: `1px solid ${BLUE}`, background: "#FFFFFF", color: BLUE, lineHeight: "36px", boxShadow: SHADOW_REST }}>To Details</span>
        <span className="rs-timelines" style={{ width: 142, height: 38, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: SHADOW_REST, ...WAITING }}>
          To Timelines
          <Icon size={14} width={2.6}>
            <path d="m9 6 6 6-6 6" />
          </Icon>
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The timeline

type Pt = { x: number; y: number };
type Box = { x: number; y: number; w: number; h: number };

function build(tl: gsap.core.Timeline, root: HTMLDivElement) {
  const q = (s: string) => root.querySelector(`.rs-${s}`) as HTMLElement;
  const qa = (s: string) => Array.from(root.querySelectorAll<HTMLElement>(`.rs-${s}`));
  // Every move is a flat 2D transform, so text re-rasterises sharp at every zoom.
  const to = (at: number, target: gsap.TweenTarget, vars: gsap.TweenVars) => tl.to(target, { force3D: false, ...vars }, at);
  const fromTo = (at: number, target: gsap.TweenTarget, from: gsap.TweenVars, vars: gsap.TweenVars) =>
    tl.fromTo(target, { force3D: false, ...from }, { force3D: false, immediateRender: false, ...vars }, at);
  const set = (at: number, target: gsap.TweenTarget, vars: gsap.TweenVars) => tl.set(target, { force3D: false, ...vars }, at);

  const [cam, list, create, menu, parts, page] = [q("cam"), q("list"), q("create"), q("menu"), q("parts"), q("page")];
  const [reviewees, elements, calibration, results] = [q("reviewees"), q("elements"), q("calibration"), q("results")];
  const [cursor, ripple, bloom, streak, orb] = [q("cursor"), q("ripple"), q("bloom"), q("streak"), q("orb")];
  const [count, none, pick, same, sentence, across] = [q("count"), q("none"), q("pick"), q("same"), q("sentence"), q("across")];
  const [templates, drop, line, timelines] = [q("templates"), q("drop"), q("line"), q("timelines")];
  const [growwMark, growwName, by, number, of] = [q("groww-mark"), q("groww-name"), q("by"), q("number"), q("of")];
  const [fly, flyMark, flyLabel, slot, name, maker] = [q("fly"), q("fly-mark"), q("fly-label"), q("slot"), q("name"), q("maker")];
  const [rows, partRows, teams, views, fields] = [qa("row"), qa("part"), qa("team"), qa("view"), qa("field")];
  const [empty, filled, previews, options, cells, doneTicks, doneSteps] = [qa("empty"), qa("filled"), qa("preview"), qa("option"), qa("cell"), qa("done"), qa("step")];
  const [tiles, blobs, words] = [qa("tile"), qa("blob"), qa("word")];
  const dots = PARTS.map((_, i) => q(`dot-${i}`));
  const ticks = PARTS.map((_, i) => q(`tick-${i}`));

  // ---- Measure the layout at 1:1 (the stage may itself be scaled on the page) ----
  const k = root.getBoundingClientRect().width / SCENE_W || 1;
  const rel = (el: Element, to: Element): Box => {
    const r = el.getBoundingClientRect();
    const o = to.getBoundingClientRect();
    return { x: (r.left - o.left) / k, y: (r.top - o.top) / k, w: r.width / k, h: r.height / k };
  };
  const center = (b: Box): Pt => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
  gsap.set([list, menu, page, fly], { x: 0, y: 0, scale: 1, transformOrigin: "0 0", force3D: false });

  const MID: Pt = { x: SCENE_W / 2, y: SCENE_H / 2 };
  const LIST: Pt = { x: (SCENE_W - LIST_W * LIST_S) / 2, y: (SCENE_H - list.offsetHeight * LIST_S) / 2 + 4 };
  const inList = (b: Box): Box => ({ x: LIST.x + b.x * LIST_S, y: LIST.y + b.y * LIST_S, w: b.w * LIST_S, h: b.h * LIST_S });
  const createBox = inList(rel(create, list));
  const createAt = center(createBox);
  const rowBoxes = rows.map((row) => inList(rel(row, list)));

  // The page is scrolled so that one of its sections is in the middle. Where something is on the stage depends on which one.
  const scrolled = (section: HTMLElement) => SCENE_H / 2 - center(rel(section, page)).y * S;
  const [atReviewees, atElements, atCalibration, atResults] = [reviewees, elements, calibration, results].map(scrolled);
  const onPage = (b: Box, scroll: number): Pt => ({ x: PAGE_X + (b.x + b.w / 2) * S, y: scroll + (b.y + b.h / 2) * S });
  const pickAt = onPage(rel(pick, page), atReviewees);
  const sentenceBox = rel(sentence, page);
  const sentenceAt = onPage(sentenceBox, atReviewees);
  const templatesAt = onPage(rel(templates, page), atElements);
  const fieldAt = onPage(rel(fields[0], page), atElements);
  const optionAt = onPage(rel(options[0], page), atElements);
  const dropAt = onPage(rel(drop, page), atElements);
  const starAt = onPage(rel(cells[2], page), atCalibration);
  const coreAt = onPage(rel(cells[4], page), atCalibration);
  const timelinesAt = onPage(rel(timelines, page), atResults);
  const processAt = onPage(rel(q("process"), page), atResults);
  const menuY = (SCENE_H - menu.offsetHeight * S) / 2;

  const partsH = parts.offsetHeight;
  const sameH = same.offsetHeight;
  const slotAt = rel(slot, root);
  const orbAt: Pt = { x: GROWW.left + GROWW.h / 2, y: GROWW.top + GROWW.h / 2 };

  // Numbers that run up while the film plays.
  const people = { n: 0 };
  const percent = { n: 5 };
  const showPeople = () => void (count.textContent = `${Math.round(people.n)} Employees`);
  const showPercent = () => void (number.textContent = `${Math.round(percent.n)}%`);

  // ---- How everything stands in the first picture, and again before it comes back ----
  const start: Pt = { x: LIST.x + 250, y: LIST.y + 296 * LIST_S };
  const still: [gsap.TweenTarget, gsap.TweenVars][] = [
    [cam, { x: 0, y: 0, scale: 1, transformOrigin: "0 0" }],
    [list, { x: LIST.x, y: LIST.y, scale: LIST_S, filter: "blur(0px)" }],
    [rows, { backgroundColor: "rgba(240,246,253,0)" }],
    [create, { backgroundColor: BLUE, scale: 1, transformOrigin: "50% 50%" }],
    [elements, { zIndex: 0 }],
    [cursor, { x: start.x, y: start.y, opacity: 0 }],
    [menu, { x: MENU_X, y: menuY + 44, scale: S, opacity: 0, filter: "blur(0px)" }],
    [page, { x: PAGE_X, y: atReviewees + 44, scale: S, opacity: 0, filter: "blur(0px)" }],
    [parts, { height: 0 }],
    [partRows, { opacity: 0, color: SOFT }],
    [[...dots, q("dot-all")], { opacity: 1 }],
    [[...ticks, q("tick-all")], { opacity: 0, scale: 0.4 }],
    [none, { opacity: 1 }],
    [teams, { opacity: 0 }],
    [views, { height: 0, opacity: 0 }],
    [same, { height: 0, opacity: 0, marginTop: 0 }],
    [across, { backgroundSize: "0% 100%" }],
    [fields, { borderColor: "#999999" }],
    [empty, { opacity: 1 }],
    [[...filled, ...previews], { opacity: 0, y: 5 }],
    [drop, { opacity: 0, scale: 0.97, y: -6, transformOrigin: "50% 0%" }],
    [options, { backgroundColor: "rgba(230,241,253,0)", color: UI }],
    [cells, { opacity: 0, scale: 0.9 }],
    [line, { scaleX: 0 }],
    [doneTicks, { opacity: 0, scale: 0.4 }],
    [doneSteps, { color: "#5B626B" }],
    [timelines, { ...WAITING, scale: 1, transformOrigin: "50% 50%" }],
  ];
  still.forEach(([target, vars]) => gsap.set(target, { force3D: false, ...vars }));
  gsap.set(list, { opacity: 1 });
  gsap.set(bloom, { "--ax": `${MID.x}px`, "--ay": `${MID.y}px`, "--ar": "0px" });

  // The camera: look at a point at a zoom; MID at 1 is the resting view.
  const view = (at: number, p: Pt, s: number, duration = 0.6, ease = "power3.inOut") => to(at, cam, { x: SCENE_W / 2 - s * p.x, y: SCENE_H / 2 - s * p.y, scale: s, duration, ease });
  const glide = (at: number, p: Pt, duration: number) => {
    to(at, cursor, { x: p.x, duration, ease: "power3.inOut" });
    to(at, cursor, { y: p.y, duration, ease: "power2.inOut" });
  };
  const ripplesAt = (at: number, p: Pt) => {
    set(at, ripple, { x: p.x - 18, y: p.y - 18, scale: 0.3, opacity: 0.55 });
    to(at, ripple, { scale: 1.9, opacity: 0, duration: 0.55, ease: "power2.out" });
  };
  // A press is instant: dark blue at once, a quick push, a ripple.
  const press = (at: number, button: HTMLElement, p: Pt) => {
    set(at, button, { backgroundColor: ACTIVE });
    to(at, button, { scale: 0.94, duration: 0.08, ease: "power2.in" });
    to(at + 0.08, button, { scale: 1, duration: 0.22, ease: "back.out(3)" });
    ripplesAt(at + 0.02, p);
  };
  const pop = (at: number, tick: gsap.TweenTarget, dot?: gsap.TweenTarget) => {
    to(at, tick, { opacity: 1, duration: 0.1 });
    to(at, tick, { scale: 1, duration: 0.34, ease: "back.out(2.4)" });
    if (dot) to(at, dot, { opacity: 0, duration: 0.1 });
  };
  const tickPart = (at: number, i: number) => {
    pop(at, ticks[i], dots[i]);
    to(at, partRows[i], { color: UI, duration: 0.2 });
  };
  const scroll = (at: number, y: number, duration: number) => to(at, page, { y, duration, ease: "power3.inOut" });

  // ---- 1. The review cycles (0.0 to 2.0) ----
  view(0, { x: 520, y: 226 }, 1.05, 1.4, "sine.inOut");
  to(0.08, cursor, { opacity: 1, duration: 0.25, ease: "power1.out" });
  const [setOff, travel] = [0.3, 1.5];
  glide(setOff, { x: createAt.x - 2, y: createAt.y + 4 }, travel);
  // Every row the cursor crosses lights up for as long as it is there.
  const ease = gsap.parseEase("power2.inOut");
  const passes = (y: number) => {
    for (let t = 0; t <= 1; t += 0.005) if (start.y + (createAt.y + 4 - start.y) * ease(t) <= y) return setOff + t * travel;
    return setOff + travel;
  };
  rowBoxes.forEach(({ y, h }, i) => {
    to(start.y < y + h ? 0.1 : passes(y + h), rows[i], { backgroundColor: HOVER, duration: 0.1 });
    to(passes(y), rows[i], { backgroundColor: "rgba(240,246,253,0)", duration: 0.16 });
  });
  view(1.42, createAt, 1.7, 0.52);
  press(1.96, create, createAt);

  // ---- 2. Plug and play. Smart defaults. (2.0 to 3.5) ----
  // The bloom starts where the button is on screen (the middle, zoomed) and follows it back out.
  to(2.02, bloom, { "--ar": "1150px", duration: 1.1, ease: "power3.out" });
  to(2.12, bloom, { "--ax": `${createAt.x}px`, "--ay": `${createAt.y}px`, duration: 0.85, ease: "power3.inOut" });
  blobs.forEach((b, i) => to(2.02, b, { ...BLOBS[i].to, duration: 10.2, ease: "sine.inOut" }));
  to(2.02, streak, { x: 420, duration: 10.2, ease: "none" });
  view(2.12, MID, 1, 0.85);
  to(2.12, cursor, { opacity: 0, duration: 0.2, ease: "power1.in" });
  fromTo(2.1, list, { filter: "blur(0px)" }, { opacity: 0, filter: "blur(6px)", duration: 0.32, ease: "power2.in" });
  words.forEach((word, i) => fromTo(2.4 + i * 0.3, word, { opacity: 0, y: 14, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "expo.out" }));
  to(3.42, words, { opacity: 0, y: -14, filter: "blur(6px)", duration: 0.24, stagger: 0.03, ease: "power2.in" });

  // ---- 3. The page, and the teams it is for (3.5 to 6.3) ----
  to(3.58, menu, { opacity: 1, duration: 0.3, ease: "power1.out" });
  to(3.58, menu, { y: menuY, duration: 0.6, ease: "expo.out" });
  to(3.64, page, { opacity: 1, duration: 0.3, ease: "power1.out" });
  to(3.64, page, { y: atReviewees, duration: 0.6, ease: "expo.out" });
  to(3.86, parts, { height: partsH, duration: 0.5, ease: "power3.inOut" });
  to(3.94, partRows, { opacity: 1, duration: 0.24, stagger: 0.045, ease: "power1.out" });
  view(4.3, { x: pickAt.x + 24, y: pickAt.y + 6 }, 1.5, 0.6);
  let sum = 0;
  VIEWS.forEach(([, joining], i) => {
    const at = 4.46 + i * 0.2;
    sum += joining;
    if (!i) to(at, none, { opacity: 0, duration: 0.08 });
    to(at, teams[i], { opacity: 1, duration: 0.16 });
    to(at, views[i], { height: 38, duration: 0.34, ease: "expo.out" });
    to(at + 0.05, views[i], { opacity: 1, duration: 0.2 });
    tl.to(people, { n: sum, duration: 0.01, ease: "steps(1)", onUpdate: showPeople }, at); // no number in between
  });
  to(5.04, same, { height: sameH, marginTop: 6, duration: 0.36, ease: "expo.out" });
  to(5.1, same, { opacity: 1, duration: 0.22 });
  // In on the sentence, and across with it.
  const reach = (sentenceBox.w * S) / 2;
  view(5.18, { x: sentenceAt.x - reach * 0.3, y: sentenceAt.y + 6 }, 1.95, 0.56);
  to(5.6, across, { backgroundSize: "100% 100%", duration: 0.5, ease: "sine.inOut" });
  view(5.74, { x: sentenceAt.x + reach * 0.3, y: sentenceAt.y + 6 }, 1.95, 0.48, "sine.inOut");

  // ---- 4. One template picked, four filled in (6.3 to 8.9) ----
  view(6.28, MID, 1, 0.54);
  scroll(6.32, atElements, 0.64);
  [0, 1, 2].forEach((i) => tickPart(6.5 + i * 0.09, i));
  set(6.7, cursor, { x: fieldAt.x + 190, y: fieldAt.y + 150 });
  to(6.72, cursor, { opacity: 1, duration: 0.16 });
  const fieldPress: Pt = { x: fieldAt.x + 40, y: fieldAt.y + 4 };
  glide(6.78, fieldPress, 0.44);
  view(6.82, { x: dropAt.x + 40, y: dropAt.y - 30 }, 1.45, 0.52);
  to(7.22, fields[0], { borderColor: BLUE, duration: 0.08 });
  ripplesAt(7.24, fieldPress);
  set(7.29, elements, { zIndex: 1 }); // the menu opens over the next section
  to(7.3, drop, { opacity: 1, duration: 0.14 });
  to(7.3, drop, { scale: 1, y: 0, duration: 0.34, ease: "expo.out" });
  const optionPress: Pt = { x: optionAt.x + 10, y: optionAt.y + 4 };
  glide(7.52, optionPress, 0.28);
  to(7.68, options[0], { backgroundColor: LIT, duration: 0.08 });
  set(7.88, options[0], { backgroundColor: PRESS_BG, color: ACTIVE });
  ripplesAt(7.9, optionPress);
  to(8.0, drop, { opacity: 0, scale: 0.98, duration: 0.12, ease: "power1.in" });
  set(8.13, elements, { zIndex: 0 });
  to(8.0, cursor, { opacity: 0, duration: 0.14 });
  view(8.04, templatesAt, 1.36, 0.54);
  REVIEWS.forEach((_, i) => {
    const at = 8.14 + i * 0.11;
    to(at, empty[i], { opacity: 0, duration: 0.08 });
    to(at, fields[i], { borderColor: BLUE, duration: 0.1 });
    to(at + 0.36, fields[i], { borderColor: "#999999", duration: 0.3 });
    to(at + 0.04, [filled[i], previews[i]], { opacity: 1, y: 0, duration: 0.3, stagger: 0.06, ease: "power2.out" });
  });

  // ---- 5. The performance grid (8.9 to 10.2) ----
  view(8.88, MID, 1, 0.52);
  scroll(8.88, atCalibration, 0.56);
  [3, 4].forEach((i, n) => tickPart(9.08 + n * 0.09, i));
  // From Risk in one corner to Star in the other.
  cells.forEach((cell, i) => {
    const at = 9.36 + (2 - Math.floor(i / 3) + (i % 3)) * 0.07;
    to(at, cell, { opacity: 1, duration: 0.1, ease: "none" });
    to(at, cell, { scale: 1, duration: 0.36, ease: "expo.out" });
  });
  view(9.56, { x: (starAt.x + coreAt.x) / 2 + 10, y: (starAt.y + coreAt.y) / 2 + 14 }, 1.55, 0.56);

  // ---- 6. All set (10.2 to 11.8) ----
  view(10.16, MID, 1, 0.5);
  scroll(10.18, atResults, 0.6);
  tickPart(10.4, 5);
  to(10.5, line, { scaleX: 1, duration: 0.42, ease: "sine.inOut" });
  doneTicks.forEach((tick, i) => {
    pop(10.5 + i * 0.13, tick);
    to(10.5 + i * 0.13, doneSteps[i], { color: GREEN, duration: 0.16 });
  });
  tickPart(10.88, 6);
  pop(10.96, q("tick-all"), q("dot-all"));
  to(10.98, timelines, { backgroundColor: BLUE, color: "#FFFFFF", duration: 0.14 });
  set(10.9, cursor, { x: timelinesAt.x + 60, y: timelinesAt.y - 120 });
  to(10.94, cursor, { opacity: 1, duration: 0.14 });
  glide(11.0, { x: timelinesAt.x - 4, y: timelinesAt.y + 5 }, 0.44);
  view(11.0, { x: 622, y: (timelinesAt.y + processAt.y) / 2 + 2 }, 1.5, 0.52);
  press(11.52, timelines, timelinesAt);

  // ---- 7. The result, for Groww (11.8 to 14.1) ----
  fromTo(11.84, page, { filter: "blur(0px)" }, { opacity: 0, filter: "blur(6px)", duration: 0.32, ease: "power2.in" });
  fromTo(11.84, menu, { filter: "blur(0px)" }, { opacity: 0, filter: "blur(6px)", duration: 0.32, ease: "power2.in" });
  to(11.84, cursor, { opacity: 0, duration: 0.2 });
  to(11.9, bloom, { "--ar": "0px", "--ax": `${orbAt.x}px`, "--ay": `${orbAt.y}px`, duration: 0.6, ease: "power3.inOut" });
  const far = tiles.map((t) => Math.hypot(parseFloat(t.style.left) + 43 - orbAt.x, parseFloat(t.style.top) + 43 - orbAt.y) / 1100);
  fromTo(11.95, tiles, { opacity: 0.2, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out", stagger: (i: number) => far[i] * 0.5 });
  fromTo(12.15, orb, { opacity: 0, scale: 2.6 }, { opacity: 1, scale: 1, duration: 0.34, ease: "power3.out" });
  to(12.43, growwMark, { opacity: 1, duration: 0.12 });
  to(12.49, orb, { opacity: 0, duration: 0.14 });
  fromTo(12.49, growwName, { clipPath: "inset(0% 69% 0% 31%)", x: -8 }, { clipPath: "inset(0% 0% 0% 31%)", x: 0, duration: 0.5, ease: "expo.out" });
  fromTo(12.58, by, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" });
  fromTo(12.6, number, { opacity: 0, y: 14, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "expo.out" });
  fromTo(12.68, of, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });
  tl.fromTo(percent, { n: 5 }, { n: 15, duration: 0.44, ease: "power1.inOut", immediateRender: false, onUpdate: showPercent }, 12.8);
  const shown = [growwMark, growwName, by, number, of];
  fromTo(13.88, shown, { filter: "blur(0px)" }, { opacity: 0, y: "-=8", filter: "blur(6px)", duration: 0.22, stagger: 0.01, ease: "power2.in" });

  // Back to the first picture while none of it can be seen.
  still.forEach(([target, vars]) => set(12.75, target, vars));
  set(12.75, create, { opacity: 0 });
  tl.to(people, { n: 0, duration: 0.01, ease: "steps(1)", onUpdate: showPeople }, 12.75);
  set(13.0, blobs, { x: 0, y: 0, scale: 1 });
  set(13.0, streak, { x: 0 });
  set(13.0, bloom, { "--ax": `${MID.x}px`, "--ay": `${MID.y}px`, "--ar": "0px" });

  // ---- 8. The name, and back into the button (14.1 to 15.0) ----
  const big = 42 / 36;
  fromTo(
    14.1,
    fly,
    { opacity: 0, x: slotAt.x + 4.2, y: slotAt.y + 4.2, scale: big * 0.8, width: 36, borderRadius: 9 },
    { opacity: 1, x: slotAt.x, y: slotAt.y, scale: big, width: 36, borderRadius: 9, duration: 0.32, ease: "back.out(2)" },
  );
  fromTo(14.14, name, { opacity: 0, x: -8, filter: "blur(6px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.38, ease: "expo.out" });
  fromTo(14.2, maker, { opacity: 0, x: -6, filter: "blur(6px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.38, ease: "expo.out" });
  to(14.46, [name, maker], { opacity: 0, x: -6, filter: "blur(4px)", duration: 0.14, ease: "power2.in" });
  to(14.52, fly, { x: createBox.x, y: createBox.y, scale: LIST_S, width: BUTTON_W, borderRadius: 4, duration: 0.36, ease: "power3.inOut" });
  to(14.57, flyMark, { opacity: 0, duration: 0.14, ease: "power1.inOut" });
  to(14.62, flyLabel, { opacity: 1, duration: 0.18, ease: "power1.inOut" });
  fromTo(14.58, list, { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3, ease: "power2.out" });
  set(14.89, create, { opacity: 1 });
  set(14.89, fly, { opacity: 0 });

  // Exactly fifteen seconds, so the last picture hands straight over to the first.
  tl.set({}, {}, SCENE_SECONDS);
}
