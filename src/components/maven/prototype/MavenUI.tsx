"use client";

import { Fragment, useEffect, useId, useRef } from "react";
import { SAMPLE } from "@/components/maven/content";
import { toneName, type Block, type MavenApi, type MavenState } from "./useMaven";

// The Maven prototype, rebuilt from the Figma exports at 1:1 (a 1056 x 600 stage, the goal
// card at 24, 24). Product colours and type are Mesh's, not the portfolio's.

const FONT = '"SF Pro Text","SF Pro",-apple-system,BlinkMacSystemFont,var(--font-inter),"Segoe UI",sans-serif';
const BLUE = "#1565BC";
const BLUE_DARK = "#104F95";
const PALE = "#99D2F9";
const RAINBOW = "linear-gradient(90deg,#008EF0 0%,#EC3B64 33.6%,#FFC200 64.9%,#5CC461 100%)";
const RAINBOW_EDGE = "linear-gradient(90deg,#008EF0 1.84%,#EC3B64 34.86%,#FFC200 65.54%,#5CC461 100%)";
const PLACEHOLDER =
  "Write at least 15 characters about what they did, then let Maven help shape it. You can also copy from the Mesh generated summary.";

export const STAGE_W = 1056;
export const STAGE_H = 600;

export default function MavenUI({ s, api, interactive = true }: { s: MavenState; api: MavenApi; interactive?: boolean }) {
  const enabled = s.used || s.comments.trim().length >= 15;
  const loading = !!s.loading;
  const canUse = !loading && s.draft !== s.comments;
  const canAnalyze = !loading && s.draft !== s.lastAnalyzed && s.draft.trim().length > 0;
  const showDot = s.used && s.mode === "form" && s.draft !== s.comments;
  const lastAnalysisId = [...s.blocks].reverse().find((b) => b.type === "coin2" || b.type === "coin4")?.id;
  const press = (name: string) => (s.pressed === name ? "scale(0.96)" : "none");
  // The page shows three prototypes, so field ids are unique per instance.
  const uid = useId();
  const commentsId = `${uid}-comments`;
  const draftId = `${uid}-draft`;

  // Follow new responses: scroll the panel to the end when one arrives or Maven starts working.
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = panelRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [s.blocks.length, loading, s.mode]);

  return (
    <div
      className="maven-ui"
      style={{
        width: STAGE_W,
        height: STAGE_H,
        position: "relative",
        overflow: "hidden",
        background: "#F5F7F9",
        color: "#333333",
        fontFamily: FONT,
        fontSize: 14,
        lineHeight: "20px",
        pointerEvents: interactive ? "auto" : "none",
      }}
    >
      <div style={{ position: "absolute", left: 24, top: 24, width: 1008, height: 552 }}>
        {/* The goal card, as it is before Maven opens */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#FFFFFF",
            borderRadius: 8,
            boxShadow: "0 0 0 1px #DDE3E9, 0 1px 2px rgba(16,24,40,.05)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1008,
              height: 60,
              borderBottom: "1px solid #CFD7DF",
              display: "flex",
              alignItems: "center",
              padding: "0 16px 0 20px",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={BLUE} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="8" cy="8" r="7.2" />
              <path d="M5.3 6.9 8 9.6l2.7-2.7" />
            </svg>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#7651BC" strokeWidth="1.4" aria-hidden="true" style={{ marginLeft: 16 }}>
              <circle cx="8" cy="8" r="6.6" />
              <circle cx="8" cy="8" r="3.4" />
              <circle cx="8" cy="8" r=".9" fill="#7651BC" />
            </svg>
            <span style={{ marginLeft: 12, flex: 1, fontWeight: 590 }}>{SAMPLE.goal}</span>
            <span style={{ height: 20, padding: "0 8px", borderRadius: 2, background: "#EBEFF3", display: "flex", alignItems: "center", gap: 4, fontSize: 12, lineHeight: "16px", fontWeight: 590 }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#44812F" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="6" cy="6" r="5.3" />
                <path d="M3.8 6.1 5.3 7.6 8.2 4.6" />
              </svg>
              Exceeds Expectations
            </span>
          </div>

          {/* Left: the evidence rail and the Mesh Generated Summary */}
          <div aria-hidden="true" style={{ position: "absolute", left: 2, top: 76, width: 48, height: 48, background: "#EEF2F6" }} />
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={BLUE} strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true" style={{ position: "absolute", left: 17, top: 91 }}>
            <path d="M4 1.8h6.8L14 5v11.2H4z" />
            <path d="M10.6 1.8V5.2H14M6.4 9h5.2M6.4 12h5.2" />
          </svg>
          {[135, 184, 233].map((top) => (
            <div key={top} aria-hidden="true" style={{ position: "absolute", left: 14, top, width: 24, height: 24, borderRadius: "50%", background: "#C9D3DD" }} />
          ))}
          {[171, 220, 489].map((top) => (
            <div key={top} aria-hidden="true" style={{ position: "absolute", left: 2, top, width: 48, height: 1, background: "#EBEFF3" }} />
          ))}
          <div aria-hidden="true" style={{ position: "absolute", left: 50, top: 68, width: 408, height: 470, background: "#F5F7F9" }} />
          <div
            style={{
              position: "absolute",
              left: 66,
              top: 89,
              width: 360,
              height: 372,
              borderRadius: 8,
              border: "1px solid transparent",
              background: `linear-gradient(#FFFFFF,#FFFFFF) padding-box, ${RAINBOW} border-box`,
              overflow: "hidden",
            }}
          >
            <div style={{ height: 39, display: "flex", alignItems: "center", gap: 8, padding: "0 8px 0 7px" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/maven/mesh-mark.svg" alt="" width={20} height={20} style={{ display: "block" }} />
              <span style={{ fontWeight: 590 }}>Mesh Generated Summary</span>
            </div>
            <div aria-hidden="true" style={{ height: 1, background: RAINBOW }} />
            <ul style={{ height: 287, overflow: "hidden", margin: 0, padding: "15px 16px 0 36px", display: "flex", flexDirection: "column", gap: 12, listStyle: "disc" }}>
              {SAMPLE.summary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <div aria-hidden="true" style={{ height: 1, background: RAINBOW }} />
            <div style={{ height: 42, display: "flex", alignItems: "center", gap: 18, padding: "0 12px", color: "#666666" }}>
              <span>Is this useful?</span>
              <ThumbUp size={18} />
              <ThumbDown size={18} />
            </div>
          </div>
          <div aria-hidden="true" style={{ position: "absolute", left: 442, top: 86, width: 8, height: 131, borderRadius: 4, background: "#CFD7DF" }} />
          <div aria-hidden="true" style={{ position: "absolute", left: 66, top: 477, width: 360, height: 1, background: "#EBEFF3" }} />
          <span style={{ position: "absolute", left: 66, top: 496, fontWeight: 590 }}>Goal Summary</span>
          <span style={{ position: "absolute", left: 324, top: 494, width: 102, height: 24, border: `1px solid ${BLUE}`, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: BLUE, fontWeight: 590 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={BLUE} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8.5 1.5h4v4M12.5 1.5 6.8 7.2M11 8.5v3.2a.8.8 0 0 1-.8.8H2.3a.8.8 0 0 1-.8-.8V3.8a.8.8 0 0 1 .8-.8h3.2" />
            </svg>
            Open Goal
          </span>

          {/* Right: the question */}
          <p style={{ position: "absolute", left: 482, top: 69, margin: 0 }}>{SAMPLE.question}</p>
          <span style={{ position: "absolute", left: 482, top: 105, fontSize: 12, lineHeight: "16px", fontWeight: 590, color: "#666666" }}>Assessment*</span>
          <div style={{ position: "absolute", left: 482, top: 125, width: 502, height: 42, border: "1px solid #999999", borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px 0 11px" }}>
            <span>Exceeds Expectations</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#333333" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </div>
          <label htmlFor={commentsId} style={{ position: "absolute", left: 482, top: 183, fontSize: 12, lineHeight: "16px", fontWeight: 590, color: "#666666" }}>
            Comments*
          </label>
          <div data-target="comments" style={{ position: "absolute", left: 482, top: 203, width: 502, height: 271, border: "1px solid #999999", borderRadius: 4, background: "#FFFFFF" }}>
            <div style={{ position: "absolute", left: 11, top: 11, right: 11, bottom: 56 }}>
              <textarea
                id={commentsId}
                spellCheck={false}
                className="maven-ta"
                placeholder={PLACEHOLDER}
                value={s.comments}
                onChange={(e) => api.setComments(e.target.value)}
              />
            </div>
            <Toolbar bottom={8} />
            <Grip />
            <button
              type="button"
              data-target="bird"
              aria-label={showDot ? "Improve with Maven, a draft is in progress" : "Improve with Maven"}
              aria-disabled={!enabled}
              onClick={() => api.open()}
              onMouseEnter={() => api.setTip(true)}
              onMouseLeave={() => api.setTip(false)}
              onFocus={() => api.setTip(true)}
              onBlur={() => api.setTip(false)}
              className="maven-bird"
              style={{
                position: "absolute",
                right: 8,
                bottom: 6,
                height: 40,
                minWidth: 40,
                borderRadius: 4,
                background: "#FFFFFF",
                boxShadow: "0 4px 4px rgba(0,0,0,.08)",
                display: "flex",
                alignItems: "center",
                gap: enabled ? 8 : 0,
                padding: enabled ? "0 12px 0 8px" : "0 8px",
                opacity: enabled ? 1 : 0.4,
                cursor: enabled ? "pointer" : "not-allowed",
                transform: press("bird"),
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/maven/bird-button.svg" alt="" width={24} height={24} style={{ display: "block", flex: "none" }} />
              <span
                className="maven-bird-label"
                style={{ maxWidth: enabled ? 160 : 0, opacity: enabled ? 1 : 0, color: BLUE, fontWeight: 590, whiteSpace: "nowrap", overflow: "hidden" }}
              >
                Improve with Maven
              </span>
              {showDot && (
                <span aria-hidden="true" style={{ position: "absolute", right: -3, top: -3, width: 10, height: 10, borderRadius: "50%", background: "#EC3B64", boxShadow: "0 0 0 2px #FFFFFF" }} />
              )}
            </button>
          </div>
          {!enabled && s.tip && s.mode === "form" && (
            <div role="tooltip" style={{ position: "absolute", left: 650, top: 384, width: 350, padding: 8, borderRadius: 4, background: "#595E6A", color: "#FFFFFF", fontSize: 12, lineHeight: "16px" }}>
              To improve the quality of your review and rephrase it using Mesh AI, please enter a minimum of 15 characters.
            </div>
          )}
          <span style={{ position: "absolute", left: 857, top: 486, width: 127, height: 40, border: `1px solid ${BLUE}`, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: BLUE, fontWeight: 590 }}>
            Next Goal
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 2.5 4.5 4.5L5 11.5" />
            </svg>
          </span>
        </div>

        {s.mode === "maven" && (
          <div
            role="dialog"
            aria-label="Maven"
            className={s.anim === "open" ? "maven-open" : s.anim === "close" ? "maven-close" : ""}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 8,
              border: "1px solid transparent",
              background: `linear-gradient(#FFFFFF,#FFFFFF) padding-box, ${RAINBOW_EDGE} border-box`,
              overflow: "hidden",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/maven/bird-header.svg" alt="" width={24} height={24} style={{ position: "absolute", left: 15, top: 13, display: "block" }} />
            <span style={{ position: "absolute", left: 51, top: 15, fontSize: 16, lineHeight: "20px", fontWeight: 590 }}>Maven</span>
            <span style={{ position: "absolute", left: 113, top: 15, color: "#666666" }}>· {SAMPLE.question}</span>
            <button
              type="button"
              data-target="close"
              className="maven-icon"
              aria-label="Close Maven"
              onClick={() => api.close(false)}
              style={{ position: "absolute", left: 963, top: 11, width: 32, height: 32, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", transform: press("close") }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#666666" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 51, width: 1006, height: 1, background: RAINBOW_EDGE, opacity: 0.14 }} />

            {/* Left: Maven's responses */}
            <div
              data-target="panel"
              className="maven-panel"
              style={{
                position: "absolute",
                left: 0,
                top: 52,
                width: 399,
                height: 498,
                overflowY: "auto",
                padding: "15px 24px 16px 23px",
                background: "linear-gradient(103deg,rgba(0,142,240,.03) 0%,rgba(236,59,100,.03) 34%,rgba(255,194,0,.03) 65%,rgba(92,196,97,.03) 100%)",
              }}
              ref={panelRef}
            >
              <div aria-live="polite">
                {s.blocks.map((b, i) => (
                  <Fragment key={b.id}>
                    {i > 0 && <Divider />}
                    <BlockView b={b} s={s} api={api} isLast={b.id === lastAnalysisId} />
                  </Fragment>
                ))}
              </div>
              {loading && (
                <div style={{ minHeight: 467, display: "flex", flexDirection: "column" }}>
                  {s.blocks.length > 0 && <Divider />}
                  <p role="status" className="maven-shimmer" style={{ margin: 0, fontWeight: 590 }}>
                    {s.loading?.label}
                  </p>
                  <div aria-hidden="true" style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                    {["94%", "86%", "62%"].map((w, i) => (
                      <div key={w} className="maven-pulse" style={{ height: 10, width: w, borderRadius: 5, background: "#E7ECF1", animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: the manager's draft */}
            <label htmlFor={draftId} style={{ position: "absolute", left: 415, top: 59, fontSize: 12, lineHeight: "16px", fontWeight: 590 }}>
              Your final draft
            </label>
            <div data-target="draft" style={{ position: "absolute", left: 415, top: 83, width: 576, height: 412, borderRadius: 4, overflow: "hidden", background: loading ? "transparent" : "#CCCCCC" }}>
              {loading && <div aria-hidden="true" className="maven-spin" />}
              <div style={{ position: "absolute", inset: loading ? 2 : 1, borderRadius: 3, background: "#FFFFFF" }}>
                <div style={{ position: "absolute", left: 11, top: 7, right: 11, bottom: 44 }}>
                  <textarea
                    id={draftId}
                    spellCheck={false}
                    className="maven-ta"
                    value={s.draft}
                    readOnly={loading}
                    onChange={(e) => api.setDraft(e.target.value)}
                    style={s.draftSelected ? { background: "rgba(21,101,188,.16)" } : undefined}
                  />
                </div>
                <Toolbar bottom={6} />
                <Grip />
              </div>
            </div>

            <div style={{ position: "absolute", right: 15, top: 507, height: 32, display: "flex", alignItems: "center", gap: 24 }}>
              <button
                type="button"
                data-target="tone"
                className="maven-link"
                disabled={loading}
                aria-expanded={s.popover}
                onClick={() => api.togglePopover()}
                style={{ height: 32, fontWeight: 590, color: loading ? PALE : s.popover ? BLUE_DARK : BLUE, transform: press("tone") }}
              >
                Change Tone
              </button>
              <button
                type="button"
                data-target="rephrase"
                className="maven-link"
                disabled={loading}
                onClick={() => api.rephrase()}
                style={{ height: 32, fontWeight: 590, color: loading ? PALE : BLUE, transform: press("rephrase") }}
              >
                Rephrase
              </button>
              <button
                type="button"
                data-target="analyze"
                className="maven-link"
                disabled={!canAnalyze}
                onClick={() => api.analyze()}
                style={{ height: 32, fontWeight: 590, color: canAnalyze ? BLUE : PALE, transform: press("analyze") }}
              >
                Analyze
              </button>
              {loading ? (
                <button
                  type="button"
                  data-target="stop"
                  onClick={() => api.stop()}
                  style={{ width: 92, height: 32, borderRadius: 4, background: BLUE, color: "#FFFFFF", fontWeight: 590, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transform: press("stop") }}
                >
                  <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 2, background: "#FFFFFF" }} />
                  Stop
                </button>
              ) : (
                <button
                  type="button"
                  data-target="use"
                  disabled={!canUse}
                  onClick={() => api.useThis()}
                  style={{ width: 92, height: 32, borderRadius: 4, background: canUse ? BLUE : PALE, color: "#FFFFFF", fontWeight: 590, transition: "background-color .2s", transform: press("use") }}
                >
                  Use This
                </button>
              )}
            </div>

            {s.popover && !loading && <TonePopover s={s} api={api} press={press} />}
          </div>
        )}
      </div>
    </div>
  );
}

function BlockView({ b, s, api, isLast }: { b: Block; s: MavenState; api: MavenApi; isLast: boolean }) {
  if (b.type === "coin2" || b.type === "coin4") {
    const full = b.type === "coin4";
    const stale = isLast && b.analyzed !== undefined && b.analyzed !== s.draft;
    return (
      <div className="maven-in" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div>
          <p style={{ margin: 0, fontWeight: 590 }}>{full ? "Well done, your draft is perfect!" : "Points to make the draft better"}</p>
          <p style={{ margin: "2px 0 0", fontSize: 12, lineHeight: "16px", color: stale ? "#8A5A00" : "#666666" }}>
            {isLast ? (stale ? "Your draft changed since this analysis" : "Last analyzed · just now") : "Earlier analysis"}
          </p>
        </div>
        <p style={{ margin: 0 }}>
          {full ? "Your feedback covers all four parts:" : `Well done, ${SAMPLE.manager}! Our analysis shows that your feedback includes:`}
        </p>
        <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
          <Check ok>
            the <strong style={{ fontWeight: 590, color: "#014F14" }}>context</strong> of what {SAMPLE.employee} worked on
          </Check>
          <Check ok>
            what you <strong style={{ fontWeight: 590, color: "#014F14" }}>observed</strong> about his actions
          </Check>
          {full && (
            <>
              <Check ok>
                the <strong style={{ fontWeight: 590, color: "#014F14" }}>impact</strong> of his work
              </Check>
              <Check ok>
                suggestions for <strong style={{ fontWeight: 590, color: "#014F14" }}>next steps</strong>
              </Check>
            </>
          )}
        </ul>
        {!full && (
          <>
            <p style={{ margin: 0 }}>To make the most of this feedback, you can add:</p>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
              <Check>
                the <strong style={{ fontWeight: 590, color: "#500000" }}>impact</strong> of his work
              </Check>
              <Check>
                suggestions for <strong style={{ fontWeight: 590, color: "#500000" }}>next steps</strong>
              </Check>
            </ul>
          </>
        )}
      </div>
    );
  }
  if (b.type === "stopped") return <p className="maven-in" style={{ margin: 0, color: "#666666" }}>You stopped this response.</p>;
  if (b.type === "fail" || b.type === "timeout") {
    return (
      <div className="maven-in" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <p style={{ margin: 0, fontWeight: 590, color: "#A12626" }}>Maven couldn&rsquo;t finish this</p>
        <p style={{ margin: 0, color: "#666666" }}>{b.text}</p>
        <button type="button" className="maven-link" onClick={() => api.retry(b)} style={{ alignSelf: "flex-start", height: 28, color: BLUE, fontWeight: 590 }}>
          Retry
        </button>
      </div>
    );
  }
  const vote = s.votes[b.id];
  const copied = s.copied === b.id;
  const selected = s.selectedBlock === b.id;
  return (
    <div className="maven-in" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ alignSelf: "flex-start", height: 20, padding: "0 8px", borderRadius: 10, background: "#EEF2F6", color: BLUE_DARK, fontSize: 12, lineHeight: "20px", fontWeight: 590 }}>
        {b.tag}
      </span>
      <p style={{ margin: 0, fontWeight: 590 }}>{b.type === "tone" ? "Tonality has been changed" : "Here is your rephrased draft"}</p>
      <p data-target={`text-${b.id}`} style={{ margin: 0, background: selected ? "rgba(21,101,188,.16)" : "transparent", transition: "background-color .25s" }}>
        <Highlighted source={b.source ?? ""} text={b.text ?? ""} />
      </p>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 4, margin: "4px -4px 0 0" }}>
        <IconButton label="Good response" pressed={vote === "up"} onClick={() => api.vote(b.id, "up")} color={vote === "up" ? BLUE : "#666666"}>
          <ThumbUp size={16} />
        </IconButton>
        <IconButton label="Bad response" pressed={vote === "down"} onClick={() => api.vote(b.id, "down")} color={vote === "down" ? BLUE : "#666666"}>
          <ThumbDown size={16} />
        </IconButton>
        <IconButton target={`copy-${b.id}`} label={copied ? "Copied" : "Copy response"} onClick={() => api.copy(b.id)} color={copied ? "#158F24" : "#666666"}>
          {copied ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="8" y="8" width="14" height="14" rx="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
          )}
        </IconButton>
      </div>
    </div>
  );
}

/** Marks the words a response added or changed against the draft it was made from. */
function Highlighted({ source, text }: { source: string; text: string }) {
  const parts = diffWords(source, text);
  return (
    <>
      {parts.map((p, i) =>
        p.added ? (
          <mark key={i} style={{ background: "rgba(255,194,0,.28)", color: "inherit", borderRadius: 2, padding: "0 1px" }}>
            {p.text}
          </mark>
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        ),
      )}
    </>
  );
}

function diffWords(source: string, text: string) {
  const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9%]/g, "");
  const a = source.split(/\s+/).filter(Boolean).map(norm);
  const words = text.split(/(\s+)/);
  const b = words.filter((w) => w.trim()).map(norm);
  // Longest common subsequence on words.
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const kept = new Set<number>();
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) {
      kept.add(j);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const out: { text: string; added: boolean }[] = [];
  let wi = 0;
  for (const w of words) {
    if (!w.trim()) {
      const last = out[out.length - 1];
      if (last) last.text += w;
      else out.push({ text: w, added: false });
      continue;
    }
    const added = !kept.has(wi++);
    const last = out[out.length - 1];
    if (last && last.added === added) last.text += w;
    else out.push({ text: w, added });
  }
  return out;
}

function TonePopover({ s, api, press }: { s: MavenState; api: MavenApi; press: (n: string) => string }) {
  const moved = s.tone !== 2;
  const stops = [8.5, 69.25, 130, 190.75, 251.5];
  return (
    <div
      role="dialog"
      aria-label="Change tone"
      className="maven-in"
      style={{ position: "absolute", left: 427, top: 417, width: 290, height: 130, borderRadius: 8, background: "#FFFFFF", border: "1px solid #E8F0F7", boxShadow: "0 8px 24px rgba(16,24,40,.12)" }}
    >
      <div style={{ position: "absolute", left: 11, top: 9, right: 11, display: "flex", justifyContent: "space-between" }}>
        <span>Direct</span>
        <span>Diplomatic</span>
      </div>
      <div data-target="slider" style={{ position: "absolute", left: 11, top: 40, width: 266, height: 24 }}>
        <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 6, width: 266, height: 12, borderRadius: 6, background: "#E8F0F7" }} />
        {stops.map((left) => (
          <span key={left} aria-hidden="true" style={{ position: "absolute", left, top: 9, width: 6, height: 6, borderRadius: 3, background: "#FFFFFF" }} />
        ))}
        <input
          className="maven-range"
          type="range"
          min={0}
          max={4}
          step={1}
          value={s.tone}
          onChange={(e) => api.setTone(Number(e.target.value))}
          aria-label="Tone, from direct to diplomatic"
          aria-valuetext={toneName(s.tone)}
        />
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 80, width: 288, height: 1, background: "#E8F0F7" }} />
      <button type="button" data-target="cancel" className="maven-link" onClick={() => api.togglePopover()} style={{ position: "absolute", left: 11, top: 89, height: 32, color: BLUE, fontWeight: 590 }}>
        Cancel
      </button>
      <button
        type="button"
        data-target="apply"
        disabled={!moved}
        onClick={() => api.applyTone()}
        style={{ position: "absolute", left: 226, top: 90, width: 56, height: 32, borderRadius: 4, border: `1px solid ${moved ? BLUE : PALE}`, color: moved ? BLUE : PALE, fontWeight: 590, transform: press("apply") }}
      >
        Apply
      </button>
    </div>
  );
}

function Divider() {
  return <div aria-hidden="true" style={{ height: 1, margin: "16px -8px", background: RAINBOW, opacity: 0.14 }} />;
}

function Check({ ok = false, children }: { ok?: boolean; children: React.ReactNode }) {
  return (
    <li style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
      {ok ? (
        <svg width="13" height="13" viewBox="24 95.5 13 13" role="img" aria-label="Included" style={{ flex: "none", marginTop: 3.5 }}>
          <rect x="24" y="95.5" width="13" height="13" rx="6.5" fill="#CDFFCD" />
          <path
            d="M32.8577 99.6811L29.2177 103.321L28.0539 102.157C27.8125 101.916 27.4225 101.916 27.1811 102.157C26.9396 102.399 26.9396 102.789 27.1811 103.03L28.7844 104.633C29.0258 104.875 29.4158 104.875 29.6573 104.633L33.7368 100.554C33.9782 100.312 33.9782 99.9225 33.7368 99.6811C33.4954 99.4396 33.0992 99.4396 32.8577 99.6811Z"
            fill="#158F24"
          />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="24 195.5 13 13" role="img" aria-label="Missing" style={{ flex: "none", marginTop: 3.5 }}>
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

function IconButton({
  label,
  pressed,
  onClick,
  color,
  target,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  color: string;
  target?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className="maven-icon"
      data-target={target}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      style={{ width: 28, height: 28, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color }}
    >
      {children}
    </button>
  );
}

function Toolbar({ bottom }: { bottom: number }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: 12, bottom, height: 24, display: "flex", alignItems: "center", gap: 12, color: "#666666" }}>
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
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#666666" strokeWidth="1.3" strokeLinecap="round">
        <path d="M7 4.5h9M7 9h9M7 13.5h9M2.6 3.4 3.4 3v3M2.4 10.4c.4-.9 1.8-.7 1.6.2l-1.6 1.6H4.1" />
      </svg>
    </div>
  );
}

function Grip() {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="#999999" strokeWidth="1" aria-hidden="true" style={{ position: "absolute", right: 2, bottom: 2 }}>
      <path d="M7.5 1 1 7.5M7.5 4.5 4.5 7.5" />
    </svg>
  );
}

function ThumbUp({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </svg>
  );
}

function ThumbDown({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 14V2" />
      <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
    </svg>
  );
}
