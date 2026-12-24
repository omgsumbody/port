"use client";

import { useSyncExternalStore } from "react";

// Which slides this visitor has watched, so circles turn grey once a story is done and a story
// reopens on its first unwatched slide. Kept in this browser only; if storage is blocked it
// lives in memory for the visit.

export type SeenEntry = { upTo: number; done: boolean };
export type SeenMap = Record<string, SeenEntry>;

const KEY = "hp-stories-seen";
const EVENT = "hp-stories-seen";
const EMPTY: SeenMap = {};

let cache: SeenMap = EMPTY;
let cacheRaw: string | null = null;
let memoryOnly = false;

function read(): SeenMap {
  if (memoryOnly || typeof window === "undefined") return cache;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    memoryOnly = true;
    return cache;
  }
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  try {
    cache = raw ? (JSON.parse(raw) as SeenMap) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(map: SeenMap) {
  cache = map;
  if (!memoryOnly) {
    try {
      const raw = JSON.stringify(map);
      window.localStorage.setItem(KEY, raw);
      cacheRaw = raw;
    } catch {
      memoryOnly = true;
    }
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Records that a slide has started playing. Seeing the last slide's start counts as done. */
export function markSeen(storyId: string, slide: number, total: number) {
  const map = read();
  const before = map[storyId];
  const upTo = Math.max(before?.upTo ?? -1, slide);
  const done = upTo >= total - 1;
  if (before && before.upTo === upTo && before.done === done) return;
  write({ ...map, [storyId]: { upTo, done } });
}

/** The slide a story should open on: its first unwatched one, or the start once it's done. */
export function startSlideFor(storyId: string, total: number) {
  const entry = read()[storyId];
  if (!entry || entry.done) return 0;
  return Math.min(entry.upTo + 1, total - 1);
}

export function clearSeen() {
  write({});
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** What this visitor has watched; re-renders when it changes. */
export function useSeen() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
