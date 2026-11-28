"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import MavenUI, { STAGE_H, STAGE_W } from "@/components/maven/prototype/MavenUI";
import { useMaven, type MavenApi, type MavenState, type Preset } from "@/components/maven/prototype/useMaven";
import type { FlowCopy } from "@/components/maven/content";
import { StarIcon } from "@/components/v2/Summarize";
import { useFlowProgress } from "@/components/maven/progress";

// One flow of the case study: the live prototype playing its own tour, with the decision
// behind each step shown underneath as it happens. Any click on the prototype hands over control.

export type Tour = {
  api: MavenApi;
  get: () => MavenState;
  note: (i: number) => void;
  wait: (ms: number) => Promise<void>;
  move: (target: string, at?: { x?: number; y?: number }) => Promise<void>;
  click: (target: string, action?: () => void, at?: { x?: number; y?: number }) => Promise<void>;
  type: (write: (text: string) => void, base: string, add: string, cps?: number) => Promise<void>;
  until: (ready: (s: MavenState) => boolean, timeout?: number) => Promise<void>;
};

export type Script = (t: Tour) => Promise<void>;

const CANCELLED = new Error("tour cancelled");

const MOTION = "(prefers-reduced-motion: reduce)";
const prefersReduced = () => window.matchMedia(MOTION).matches;
const subscribeMotion = (cb: () => void) => {
  const m = window.matchMedia(MOTION);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

export default function FlowSection({ flow, preset, script }: { flow: FlowCopy; preset: Preset; script: Script }) {
  const [s, api] = useMaven(preset);
  // With reduced motion the tour doesn't start by itself; the prototype is simply the visitor's.
  const reduced = useSyncExternalStore(subscribeMotion, prefersReduced, () => false);
  const [chosen, setMode] = useState<"tour" | "user" | null>(null);
  const mode = chosen ?? (reduced ? "user" : "tour");
  const [active, setActive] = useState(0);
  const [cursor, setCursor] = useState({ x: 640, y: 420, visible: false, ms: 600, click: 0 });
  const [scale, setScale] = useState(1);
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const runId = useRef(0);
  const timers = useRef<number[]>([]);
  const visible = useRef(false);
  const modeRef = useRef<"tour" | "user">(typeof window !== "undefined" && prefersReduced() ? "user" : "tour");
  const { setProgress } = useFlowProgress();

  // Fit the 1056 x 600 stage to the column, never larger than 1:1.
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / STAGE_W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const note = useCallback(
    (i: number) => {
      setActive(i);
      setProgress(flow.id, (i + 1) / flow.notes.length);
    },
    [flow.id, flow.notes.length, setProgress],
  );

  const cancel = useCallback(() => {
    runId.current += 1;
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const start = useCallback(async () => {
    cancel();
    const run = runId.current;
    const alive = () => runId.current === run;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const id = window.setTimeout(() => (alive() ? resolve() : reject(CANCELLED)), ms);
        timers.current.push(id);
      });
    const point = (target: string, at?: { x?: number; y?: number }) => {
      const root = stage.current;
      const el = root?.querySelector<HTMLElement>(`[data-target="${target}"]`);
      if (!root || !el) return null;
      const r = el.getBoundingClientRect();
      const o = root.getBoundingClientRect();
      const k = o.width / STAGE_W;
      return {
        x: (r.left - o.left) / k + (at?.x ?? r.width / k / 2),
        y: (r.top - o.top) / k + (at?.y ?? r.height / k / 2),
      };
    };
    let pos = { x: 640, y: 420 };
    const move = async (target: string, at?: { x?: number; y?: number }) => {
      const p = point(target, at);
      if (!p) return;
      const ms = Math.min(900, Math.max(380, 280 + Math.hypot(p.x - pos.x, p.y - pos.y) * 0.7));
      pos = p;
      setCursor((c) => ({ ...c, x: p.x, y: p.y, visible: true, ms }));
      await wait(ms + 60);
    };
    const tour: Tour = {
      api,
      get: () => api.get(),
      note,
      wait,
      move,
      click: async (target, action, at) => {
        await move(target, at);
        api.setVisual({ pressed: target });
        setCursor((c) => ({ ...c, click: c.click + 1 }));
        await wait(150);
        api.setVisual({ pressed: null });
        action?.();
        await wait(260);
      },
      type: async (write, base, add, cps = 46) => {
        for (let i = 1; i <= add.length; i++) {
          write(base + add.slice(0, i));
          const ch = add[i - 1];
          await wait(ch === "." || ch === "," ? 1000 / cps + 90 : 1000 / cps);
        }
      },
      until: async (ready, timeout = 9000) => {
        const t0 = Date.now();
        while (!ready(api.get())) {
          if (Date.now() - t0 > timeout) return;
          await wait(80);
        }
      },
    };
    try {
      while (alive()) {
        api.setSpeed(0.7);
        api.reset(preset);
        note(0);
        setCursor((c) => ({ ...c, visible: false }));
        await wait(700);
        await script(tour);
        await wait(2600);
      }
    } catch (e) {
      if (e !== CANCELLED) throw e;
    }
  }, [api, cancel, note, preset, script]);

  // Play while on screen; stop when scrolled away; start again from the top next time.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        if (modeRef.current !== "tour") return;
        if (entry.isIntersecting) start();
        else cancel();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancel();
    };
  }, [cancel, start]);

  const takeOver = () => {
    if (modeRef.current !== "tour") return;
    cancel();
    modeRef.current = "user";
    setMode("user");
    api.setSpeed(1);
    api.setVisual({ pressed: null, selectedBlock: null, draftSelected: false });
    setCursor((c) => ({ ...c, visible: false }));
  };

  const replay = () => {
    modeRef.current = "tour";
    setMode("tour");
    start();
  };

  const n = flow.notes[active];

  return (
    <section ref={section} id={flow.id} aria-label={`Flow ${flow.n}: ${flow.name}`} className="scroll-mt-24">
      {/* Numbers sit beside the title only when the column is wide enough to keep it on two lines */}
      <header className="flex flex-col gap-6 pb-8 min-[1360px]:flex-row min-[1360px]:items-end min-[1360px]:justify-between min-[1360px]:gap-12">
        <div className="flex max-w-[62ch] flex-col gap-3">
          <p className="font-ui text-xs leading-[1.5] tracking-[0.06em] text-ashen uppercase">
            Flow {flow.n} · {flow.name}
          </p>
          <h2 className="font-editorial text-[34px] leading-[1.1] font-normal text-balance text-ink lg:text-[40px]">{flow.title}</h2>
          <p className="font-ui text-base leading-[1.6] text-graphite">{flow.intro}</p>
        </div>
        <dl className="grid shrink-0 grid-cols-3 gap-6 lg:gap-8">
          {flow.metrics.map((m) => (
            <div key={m.label} className="flex max-w-[150px] flex-col gap-1.5">
              <dd className="order-1 font-editorial text-[30px] leading-none text-ink tabular-nums">{m.value}</dd>
              <dt className="order-2 font-ui text-[13px] leading-[1.4] text-ashen">{m.label}</dt>
            </div>
          ))}
        </dl>
      </header>

      <div ref={frame} className="relative w-full overflow-hidden rounded-card-lg bg-stone" style={{ height: STAGE_H * scale }}>
        <div
          ref={stage}
          onPointerDownCapture={takeOver}
          onKeyDownCapture={takeOver}
          className="absolute top-0 left-0 origin-top-left"
          style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
        >
          <MavenUI s={s} api={api} />
          <Cursor {...cursor} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
        <p className="flex items-center gap-2 font-ui text-sm leading-[1.4] text-graphite">
          <span className={`size-2 rounded-full ${mode === "tour" ? "animate-pulse bg-clay" : "bg-gain"}`} aria-hidden="true" />
          {mode === "tour" ? "Playing the tour. Click anywhere in it to take over." : "Your turn. Everything in the prototype works."}
        </p>
        <div className="flex items-center gap-5">
          {/* Lets a visitor see the failure state without waiting for a real one. */}
          <button
            type="button"
            onClick={() => {
              takeOver();
              api.failNext();
            }}
            disabled={s.nextOutcome === "fail"}
            className="font-ui text-sm leading-[1.4] font-medium text-graphite transition-colors hover:text-ink disabled:cursor-default disabled:text-ashen"
          >
            {s.nextOutcome === "fail" ? "The next response will fail" : "Simulate a failure"}
          </button>
          <button
            type="button"
            onClick={replay}
            className="inline-flex items-center gap-1.5 font-ui text-sm leading-[1.4] font-medium text-graphite transition-colors hover:text-ink"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.5v3h3" />
            </svg>
            {mode === "tour" ? "Restart tour" : "Replay the tour"}
          </button>
        </div>
      </div>

      {/* What the tour is showing right now, and why */}
      <div className="mt-6 grid grid-cols-1 gap-6 border-t border-chalk pt-6 lg:grid-cols-[200px_minmax(0,1fr)_minmax(0,300px)] lg:gap-10">
        <div className="flex flex-col gap-3">
          <p className="font-ui text-xs leading-[1.5] tracking-[0.06em] text-ashen uppercase tabular-nums">
            Step {String(active + 1).padStart(2, "0")} / {String(flow.notes.length).padStart(2, "0")}
          </p>
          <ol className="flex gap-1" aria-label="Steps in this flow">
            {flow.notes.map((x, i) => (
              <li key={x.title} className="flex-1">
                <button
                  type="button"
                  onClick={() => {
                    takeOver();
                    setActive(i);
                  }}
                  aria-label={`Step ${i + 1}: ${x.title}`}
                  aria-current={i === active ? "step" : undefined}
                  className="block h-6 w-full cursor-pointer py-2.5"
                >
                  <span className={`block h-1 rounded-full transition-colors duration-300 ${i < active ? "bg-ink" : i === active ? "bg-clay" : "bg-chalk"}`} />
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div key={active} className="flex min-w-0 animate-[maven-in_.35s_ease-out] flex-col gap-2">
          <h3 className="font-editorial text-[24px] leading-[1.3] font-normal text-ink">{n.title}</h3>
          <p className="font-ui text-base leading-[1.6] text-graphite">{n.body}</p>
        </div>
        <div key={`why-${active}`} className="flex animate-[maven-in_.35s_ease-out] flex-col gap-3">
          {n.iteration && <Aside label="Iteration">{n.iteration}</Aside>}
          {n.basis && <Aside label="Why">{n.basis}</Aside>}
        </div>
      </div>
    </section>
  );
}

function Aside({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-card bg-parchment px-4 py-3">
      <p className="flex items-center gap-1.5 font-ui text-xs leading-[1.5] tracking-[0.06em] text-ashen uppercase">
        <StarIcon size={11} />
        {label}
      </p>
      <p className="font-ui text-[14px] leading-[1.55] text-graphite">{children}</p>
    </div>
  );
}

function Cursor({ x, y, visible, ms, click }: { x: number; y: number; visible: boolean; ms: number; click: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-10"
      style={{
        transform: `translate(${x}px, ${y}px)`,
        transition: `transform ${ms}ms cubic-bezier(.45,.05,.25,1), opacity .3s`,
        opacity: visible ? 1 : 0,
      }}
    >
      {click > 0 && <span key={click} className="maven-click absolute top-0 left-0 size-9 rounded-full bg-[#1565BC]/30" />}
      <svg width="22" height="22" viewBox="0 0 22 22" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.28))", transform: "translate(-3px,-2px)" }}>
        <path d="M3 2.2 18 11l-6.6 1.4L8.2 19z" fill="#121212" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
