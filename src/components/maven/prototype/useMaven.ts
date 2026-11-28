"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SAMPLE } from "@/components/maven/content";

// State and behaviour of the Maven prototype. The same api drives the autoplay tour and
// the visitor's own clicks, so what the tour shows is exactly what a person can do.

export type BlockType = "coin2" | "coin4" | "rephrase" | "tone" | "stopped" | "fail" | "timeout";
export type RunKind = "analyze" | "rephrase" | "tone";

export type Block = {
  id: number;
  type: BlockType;
  /** Response text for rephrase and tone blocks. */
  text?: string;
  /** Short label of what produced a response ("Rephrased", "More diplomatic"). */
  tag?: string;
  /** The draft the response was generated from, for change highlights. */
  source?: string;
  /** The draft an analysis was run on. */
  analyzed?: string;
  retry?: { kind: RunKind; dir?: "direct" | "diplomatic" };
};

export type MavenState = {
  mode: "form" | "maven";
  anim: "open" | "close" | null;
  comments: string;
  draft: string;
  /** The comment text the draft was last synced from. */
  base: string;
  used: boolean;
  blocks: Block[];
  loading: null | { kind: RunKind; label: string };
  popover: boolean;
  tone: number;
  lastAnalyzed: string | null;
  votes: Record<number, "up" | "down">;
  copied: number | null;
  tip: boolean;
  /** Tour-only visuals: a response being selected, the draft selected before a paste, a control being pressed. */
  selectedBlock: number | null;
  draftSelected: boolean;
  pressed: string | null;
  nextOutcome: "ok" | "fail";
};

export type Preset = "empty" | "returning" | "open";

const TONE_NAMES = ["Most direct", "More direct", "As written", "More diplomatic", "Most diplomatic"];
export const toneName = (v: number) => TONE_NAMES[v] ?? "As written";

export function isComplete(text: string) {
  const impact = /(as a result|rose|increased|grew|reached|led to|resulted|so that)/i.test(text);
  const next = /(next quarter|going forward|next step|i’d like|i'd like|i would like)/i.test(text);
  return impact && next;
}

function responseFor(kind: "rephrase" | "tone", dir: "direct" | "diplomatic" | undefined, text: string) {
  const better = isComplete(text);
  if (kind === "rephrase") return better ? SAMPLE.improvedRephrase : SAMPLE.roughRephrase;
  if (dir === "direct") return better ? SAMPLE.improvedDirect : SAMPLE.roughDirect;
  return better ? SAMPLE.improvedDiplomatic : SAMPLE.roughDiplomatic;
}

function initial(preset: Preset): MavenState {
  const base: MavenState = {
    mode: "form",
    anim: null,
    comments: "",
    draft: "",
    base: "",
    used: false,
    blocks: [],
    loading: null,
    popover: false,
    tone: 2,
    lastAnalyzed: null,
    votes: {},
    copied: null,
    tip: false,
    selectedBlock: null,
    draftSelected: false,
    pressed: null,
    nextOutcome: "ok",
  };
  if (preset === "empty") return base;
  const analysis: Block = { id: 1, type: "coin2", analyzed: SAMPLE.rough };
  const started = {
    ...base,
    comments: SAMPLE.rough,
    draft: SAMPLE.rough,
    base: SAMPLE.rough,
    used: true,
    blocks: [analysis],
    lastAnalyzed: SAMPLE.rough,
  };
  if (preset === "open") return { ...started, mode: "maven" };
  // Came back to a question with a draft still in progress in Maven: the bird shows a dot.
  return {
    ...started,
    draft: SAMPLE.roughRephrase,
    blocks: [analysis, { id: 2, type: "rephrase", tag: "Rephrased", text: SAMPLE.roughRephrase, source: SAMPLE.rough }],
  };
}

export type MavenApi = ReturnType<typeof useMaven>[1];

export function useMaven(preset: Preset = "empty") {
  const [state, setState] = useState<MavenState>(() => initial(preset));
  // Mirrors state synchronously so timers and the tour read the latest values.
  const ref = useRef(state);
  const timers = useRef<number[]>([]);
  const runTimers = useRef<number[]>([]);
  const nextId = useRef(10);
  /** Generation speed: 1 for visitors, faster during the tour. */
  const speed = useRef(1);

  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    runTimers.current.forEach(clearTimeout);
  }, []);

  const api = useMemo(() => {
    // Every change goes through here, so the ref is always the latest state and a call
    // that follows (run reading the draft open just set) sees it straight away.
    const set = (patch: Partial<MavenState> | ((s: MavenState) => Partial<MavenState>)) => {
      const s = ref.current;
      const next = { ...s, ...(typeof patch === "function" ? patch(s) : patch) };
      ref.current = next;
      setState(next);
    };
    const later = (fn: () => void, ms: number, run = false) => {
      const id = window.setTimeout(fn, ms * speed.current);
      (run ? runTimers : timers).current.push(id);
      return id;
    };
    const clearRun = () => {
      runTimers.current.forEach(clearTimeout);
      runTimers.current = [];
    };
    const addBlock = (b: Omit<Block, "id">) =>
      set((s) => ({ loading: null, blocks: [...s.blocks, { ...b, id: nextId.current++ }] }));

    const run = (kind: RunKind, dir?: "direct" | "diplomatic") => {
      const text = ref.current.draft;
      const outcome = ref.current.nextOutcome;
      const label =
        kind === "rephrase"
          ? "Rephrasing your draft..."
          : kind === "tone"
            ? dir === "direct"
              ? "Being more direct..."
              : "Being more diplomatic..."
            : "Analyzing your draft...";
      clearRun();
      set({ popover: false, loading: { kind, label }, nextOutcome: "ok", selectedBlock: null });
      if (outcome === "fail") {
        later(
          () =>
            addBlock({
              type: "fail",
              text: "Something went wrong on our side. Your draft hasn’t changed.",
              retry: { kind, dir },
            }),
          1600,
          true,
        );
        return;
      }
      later(
        () => {
          if (kind === "analyze") {
            set({ lastAnalyzed: text });
            addBlock({ type: isComplete(text) ? "coin4" : "coin2", analyzed: text });
          } else if (kind === "rephrase") {
            addBlock({ type: "rephrase", tag: "Rephrased", text: responseFor("rephrase", undefined, text), source: text });
          } else {
            addBlock({ type: "tone", tag: dir === "direct" ? "More direct" : "More diplomatic", text: responseFor("tone", dir, text), source: text });
          }
        },
        kind === "analyze" ? 1500 : 2200,
        true,
      );
    };

    const self = {
      get: () => ref.current,
      setSpeed: (v: number) => {
        speed.current = v;
      },
      reset: (p: Preset) => {
        clearRun();
        timers.current.forEach(clearTimeout);
        timers.current = [];
        const s = initial(p);
        ref.current = s;
        setState(s);
      },
      setComments: (comments: string) => set({ comments }),
      setDraft: (draft: string) => set({ draft, draftSelected: false }),
      setTip: (tip: boolean) => set({ tip }),
      setVisual: (v: Partial<Pick<MavenState, "selectedBlock" | "draftSelected" | "pressed">>) => set(v),
      failNext: () => set({ nextOutcome: "fail" }),
      open: () => {
        const s = ref.current;
        if (s.mode === "maven") return;
        if (!s.used && s.comments.trim().length < 15) return;
        later(() => set({ anim: null }), 380);
        if (s.used) {
          const fresh = s.draft === s.base;
          set({ mode: "maven", anim: "open", tip: false, draft: fresh ? s.comments : s.draft, base: fresh ? s.comments : s.base });
          return;
        }
        set({ mode: "maven", anim: "open", tip: false, used: true, draft: s.comments, base: s.comments, blocks: [], popover: false, tone: 2 });
        run("analyze");
      },
      close: (apply = false) => {
        clearRun();
        const s = ref.current;
        const draft = s.draft;
        const wasLoading = !!s.loading;
        set({ anim: "close", popover: false });
        later(() => {
          set((q) => ({
            mode: "form",
            anim: null,
            loading: null,
            selectedBlock: null,
            draftSelected: false,
            blocks: wasLoading ? [...q.blocks, { id: nextId.current++, type: "stopped" as const }] : q.blocks,
            ...(apply ? { comments: draft, base: draft } : {}),
          }));
        }, 260);
      },
      useThis: () => {
        const s = ref.current;
        if (s.loading || s.draft === s.comments) return;
        self.close(true);
      },
      rephrase: () => {
        if (!ref.current.loading) run("rephrase");
      },
      analyze: () => {
        const s = ref.current;
        if (s.loading || s.draft === s.lastAnalyzed || !s.draft.trim()) return;
        run("analyze");
      },
      togglePopover: () => set((s) => ({ popover: !s.popover, tone: 2 })),
      setTone: (tone: number) => set({ tone }),
      applyTone: () => {
        const t = ref.current.tone;
        if (t !== 2) run("tone", t < 2 ? "direct" : "diplomatic");
      },
      stop: () => {
        clearRun();
        addBlock({ type: "stopped" });
      },
      retry: (b: Block) => {
        if (!ref.current.loading && b.retry) run(b.retry.kind, b.retry.dir);
      },
      vote: (id: number, dir: "up" | "down") =>
        set((s) => {
          const votes = { ...s.votes };
          if (votes[id] === dir) delete votes[id];
          else votes[id] = dir;
          return { votes };
        }),
      copy: (id: number) => {
        const b = ref.current.blocks.find((x) => x.id === id);
        try {
          if (b?.text && navigator.clipboard) navigator.clipboard.writeText(b.text).catch(() => {});
        } catch {
          /* clipboard unavailable: the tick still shows */
        }
        set({ copied: id });
        later(() => set((s) => (s.copied === id ? { copied: null } : {})), 1600);
      },
    };
    return self;
  }, []);

  return [state, api] as const;
}
