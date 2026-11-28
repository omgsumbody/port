"use client";

import Link from "next/link";
import { useFlowProgressValues } from "@/components/maven/progress";

// The case study's left nav: the overview, the three playable flows with how far each tour
// has played, then the seven stages of the story.

export type NavEntry = { id: string; label: string; kind?: "flow" } | { group: string; id: string };

export const NAV: NavEntry[] = [
  { id: "overview", label: "Overview" },
  { group: "Play the flows", id: "flow-1" },
  { id: "flow-1", label: "Rephrase", kind: "flow" },
  { id: "flow-2", label: "Change tone", kind: "flow" },
  { id: "flow-3", label: "Analyze", kind: "flow" },
  { group: "The story", id: "story" },
  { id: "stage-1", label: "Frame the opportunity" },
  { id: "stage-2", label: "Foundational research" },
  { id: "stage-3", label: "Define the AI’s role" },
  { id: "stage-4", label: "Prototype and test" },
  { id: "stage-5", label: "Responsible AI" },
  { id: "stage-6", label: "Staged rollout" },
  { id: "stage-7", label: "Measure and iterate" },
];

/** Section ids the page tracks, in order. */
export const NAV_IDS = NAV.filter((e): e is { id: string; label: string; kind?: "flow" } => !("group" in e)).map((e) => e.id);

export function navLabel(id: string) {
  const e = NAV.find((x) => !("group" in x) && x.id === id);
  return e && !("group" in e) ? e.label : "";
}

export default function MavenNav({ active, onJump }: { active: string; onJump: (e: React.MouseEvent, id: string) => void }) {
  const progress = useFlowProgressValues();
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-nav-rule bg-parchment lg:flex">
      <div className="flex h-24 shrink-0 items-center">
        <Link href="/" aria-label="Home" className="ml-7 flex items-center transition-opacity hover:opacity-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logofull.svg" alt="Harsha Peddinti" className="h-12 w-auto" />
        </Link>
      </div>
      <nav aria-label="Case study sections" className="no-scrollbar flex flex-col overflow-y-auto pb-8">
        {NAV.map((e) => {
          if ("group" in e) {
            return (
              <a
                key={e.group}
                href={`#${e.id}`}
                onClick={(ev) => onJump(ev, e.id)}
                className="px-6 pt-7 pb-2 font-ui text-[11px] leading-[1.5] tracking-[0.08em] text-pebble uppercase transition-colors hover:text-nav-active"
              >
                {e.group}
              </a>
            );
          }
          const on = active === e.id;
          const p = e.kind === "flow" ? (progress[e.id] ?? 0) : 0;
          return (
            <a
              key={e.id}
              href={`#${e.id}`}
              onClick={(ev) => onJump(ev, e.id)}
              aria-current={on ? "location" : undefined}
              className={`flex w-64 items-center gap-3 px-6 py-2.5 text-[15px] leading-5 transition-colors duration-200 ${
                on ? "font-semibold text-nav-active" : "font-normal text-nav-idle hover:text-nav-active"
              }`}
            >
              <span className="min-w-0 flex-1">{e.label}</span>
              <span className="flex shrink-0 justify-end">
                {e.kind === "flow" ? (
                  // How far this flow's tour has played. The bar stays where the visitor took over.
                  <span
                    className={`relative h-1 w-6 overflow-hidden rounded-[2px] bg-nav-rule transition-opacity duration-300 ${on || p > 0 ? "opacity-100" : "opacity-0"}`}
                    aria-hidden="true"
                  >
                    <span
                      className="absolute inset-y-0 left-0 rounded-[2px] bg-nav-mark transition-[width] duration-500 ease-[var(--ease-editorial)]"
                      style={{ width: `${Math.round(p * 100)}%` }}
                    />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className={`h-1 rounded-[2px] bg-nav-mark transition-[width,opacity] duration-300 ease-[var(--ease-editorial)] ${on ? "w-6 opacity-100" : "w-0 opacity-0"}`}
                  />
                )}
              </span>
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
