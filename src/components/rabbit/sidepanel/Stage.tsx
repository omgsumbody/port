"use client";

import { memo, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/components/case-study/pieces";
import d from "./doc.module.css";
import SidepanelHeader from "./Header";
import { REST, VIEWS, type Mark, type View } from "./marks";
import Sidepanel, { type Rolled } from "./Panel";
import c from "./panel.module.css";
import { GOAL, HEADERS, PARENT, REVIEWS } from "./sample";
import { PAINT } from "./tokens";

/*
 * The right side of the documentation: the Sidepanel itself, standing in the real window as it does in the product, 32 from its
 * top and its right edge. What is read on the left is marked on it.
 */

type Box = { x: number; y: number; w: number; h: number };
type Shown = { rings: Box[]; bands: Box[]; line?: Box; tag?: { x: number; y: number; from: "left" | "right" | "top" | "end" | "over" | "middle"; says: string } };
const NOTHING: Shown = { rings: [], bands: [] };

/** Where something lies in its scene, whatever moves at that moment. */
function boxOf(one: HTMLElement, scene: HTMLElement): Box {
  let [x, y] = [0, 0];
  for (let at: HTMLElement | null = one; at && at !== scene; at = at.offsetParent as HTMLElement | null) {
    x += at.offsetLeft + (at === one ? 0 : at.clientLeft);
    y += at.offsetTop + (at === one ? 0 : at.clientTop);
  }
  return { x, y, w: one.offsetWidth, h: one.offsetHeight };
}
const around = ({ x, y, w, h }: Box, by: number): Box => ({ x: x - by, y: y - by, w: w + by * 2, h: h + by * 2 });

function place(mark: Mark, find: (name: string) => Box, scene: HTMLElement): Shown {
  const { says, side = "right" } = mark;
  const middle = ({ x, y, w, h }: Box): Shown["tag"] => ({ x: x + w / 2, y: y + h / 2, from: "middle", says });
  if (mark.ring) {
    let rings = mark.ring.map(find);
    if (mark.piece) {
      const { x, y, w } = rings[0];
      const k = w / 464;
      rings = [{ x: x + mark.piece[0] * k, y: y + mark.piece[1] * k, w: mark.piece[2] * k, h: mark.piece[3] * k }];
    }
    rings = rings.map((one) => around(one, one.w > 300 ? 0 : 4));
    const { x, y, w, h } = rings[0];
    return { ...NOTHING, rings, tag: side === "top" ? (w > 150 && w < 500 ? { x: x + w - 12, y, from: "end", says } : { x: x + Math.min(14, w / 2), y, from: "top", says }) : side === "left" ? { x: x - 10, y: y + h / 2, from: "left", says } : { x: x + w + 10, y: y + h / 2, from: "right", says } };
  }
  if (mark.edge) {
    const { x, y, w, h } = find(mark.edge);
    const line = { x, y: y + h - 0.5, w, h: 0 };
    return { ...NOTHING, line, tag: middle(line) };
  }
  if (mark.pad) {
    const [name, sides, n] = mark.pad;
    const { x, y, w, h } = find(name);
    const all: Record<string, Box> = { top: { x, y, w, h: n }, bottom: { x, y: y + h - n, w, h: n }, left: { x, y, w: n, h }, right: { x: x + w - n, y, w: n, h } };
    const bands = sides.split(" ").map((one) => all[one]);
    return { ...NOTHING, bands, tag: middle(bands[0]) };
  }
  if (mark.gap) {
    const [a, b] = [find(mark.gap[0]), find(mark.gap[1])];
    const band = mark.gap[2] === "x" ? { x: a.x + a.w, y: Math.max(a.y, b.y), w: b.x - a.x - a.w, h: Math.min(a.h, b.h) } : { x: a.x, y: a.y + a.h, w: a.w, h: b.y - a.y - a.h };
    // In a small gap the number would lie on what is next to it, so it goes over it.
    return { ...NOTHING, bands: [band], tag: band.w < 30 && band.h < 100 ? { x: band.x + band.w / 2, y: band.y, from: "over", says } : middle(band) };
  }
  if (mark.margin) {
    const { x, y, w } = find("panel");
    const band = mark.margin === "top" ? { x, y: 0, w, h: y } : { x: x + w, y: 0, w: scene.offsetWidth - x - w, h: scene.offsetHeight };
    return { ...NOTHING, bands: mark.bare ? [] : [band], tag: middle(band) };
  }
  const { x, y, w, h } = find((mark.wide ?? mark.high)!);
  const line = mark.wide ? { x, y: y - 14, w, h: 0 } : { x: Math.max(x - 14, 14), y, w: 0, h };
  return { ...NOTHING, line, tag: middle(line) };
}

// The numbers of the anatomy: on what, and how far across and down it.
const NUMBERS: [name: string, x: number, y: number][] = [["panel", 1, 0.3], ["panel", 0.5, 0], ["title", 0.9, -0.32], ["item Child Goal Alignment", 0.1, 1], ["head of Overview", 0.22, 0.5], ["text Status", 1.35, 0.5]];
const to = ({ x, y }: Box): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` });
const at = (box: Box): CSSProperties => ({ ...to(box), width: box.w, height: box.h });

const Marks = memo(function Marks({ is, name }: { is: Shown; name: string }) {
  return (
    <div className={d.marks} key={is.rings.length ? "rings" : name}>
      {is.rings.map((box, i) => (
        <i key={i} className={d.ring} style={at(box)} />
      ))}
      {is.bands.map((box, i) => (
        <i key={i} className={d.band} style={at(box)} />
      ))}
      {is.line && <i className={d.line} data-high={!is.line.w || undefined} style={at(is.line)} />}
      {is.tag && (
        <span className={d.tag} style={{ transform: `translate(${is.tag.x}px, ${is.tag.y}px)` }}>
          <b data-from={is.tag.from}>{is.tag.says}</b>
        </span>
      )}
    </div>
  );
});

/** The page behind the panel: a list of goals in grey. */
const Goals = memo(function Goals() {
  const bar = (x: number, y: number, w: number, h: number, is?: string) => <i key={`${x} ${y}`} data-is={is} style={{ left: x, top: y, width: w, height: h }} />;
  return (
    <div className={d.goals}>
      {bar(0, 0, 1120, 54, "white")}
      {bar(22, 17, 88, 20)}
      {bar(132, 14, 210, 26, "light")}
      {bar(1070, 13, 28, 28, "round")}
      {bar(0, 55, 196, 645, "white")}
      {[84, 70, 104, 92, 66, 78].flatMap((w, i) => [bar(22, 86 + i * 40, 15, 15), bar(48, 88 + i * 40, w, 11, i === 1 ? undefined : "light")])}
      {bar(222, 82, 170, 17)}
      {bar(222, 112, 250, 10, "light")}
      {[180, 214, 150, 196, 168, 204, 140].flatMap((w, i) => {
        const y = 146 + i * 72;
        return [bar(216, y, 884, 62, "white"), bar(234, y + 20, 22, 22, "round"), bar(272, y + 17, w, 11), bar(272, y + 37, 110, 8, "light"), bar(560, y + 27, 150, 8, "light")];
      })}
    </div>
  );
});
const TOP: Rolled = { by: 0, thumb: 0.3, read: "Overview" };
const WHOLE: Rolled = { by: 0, thumb: 1 };

/** Two small windows, one above the other: both use cases, or what not to do and what to do. */
const Windows = memo(function Windows({ rule }: { rule?: number }) {
  return [0, 1].map((i) => {
    const wrong = rule !== undefined && !i ? rule : undefined;
    const reviews = rule === undefined && i === 1;
    return (
      <div key={i} className={d.window}>
        <div className={d.screen} data-wrong={wrong} data-rule={rule}>
          {reviews ? <div className={d.reviews} /> : <Goals />}
          <div className={c.scrim} />
          {reviews ? <Sidepanel {...REVIEWS} rolled={WHOLE} /> : <Sidepanel {...GOAL} rolled={rule === 4 ? { ...TOP, by: 260 } : TOP} />}
          {wrong === 5 && (
            <div className={d.second}>
              <div className={c.scrim} />
              <Sidepanel {...PARENT} rolled={WHOLE} />
            </div>
          )}
          {rule !== undefined && <b className={d.verdict}>{i ? "Do" : "Don’t"}</b>}
        </div>
      </div>
    );
  });
});

export default function Stage({ see }: { see: string }) {
  const view: View = VIEWS[see] ?? REST;
  const { mark, first } = view;
  const panelRef = useRef<HTMLDivElement>(null);
  const headersRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<{ panel: Shown; headers: Shown; rolled: Rolled; numbers: Box[] }>({ panel: NOTHING, headers: NOTHING, rolled: TOP, numbers: [] });

  useLayoutEffect(() => {
    const [panel, headers] = [panelRef.current!, headersRef.current!];
    const get = (name: string) => {
      const [, nth, own] = /^(\d) (.*)$/.exec(name) ?? [];
      return nth ? headers.querySelectorAll(`[data-at="header"]`)[+nth].parentElement!.querySelector<HTMLElement>(`[data-at="${own}"]`)! : panel.querySelector<HTMLElement>(`[data-at="${name}"]`)!;
    };
    const measure = () => {
      const [cards, roll] = [get("cards"), get("roll")];
      const [high, all] = [cards.clientHeight, roll.offsetHeight];
      // The card something is in comes to the top, and then as far up as it takes to see it.
      let by = 0;
      const target = view.scene === "panel" && mark?.ring?.[0] !== "thumb" && mark?.ring ? get(mark.ring[0]) : null;
      if (target && roll.contains(target) && !target.matches('[data-at^="card "]')) {
        const card = target.closest<HTMLElement>('[data-at^="card "]')!;
        const end = boxOf(target, roll);
        by = Math.min(all - high, Math.max(card.offsetTop, end.y + end.h + 24 - high));
      }
      // The menu marks the card that is read, by the rule the component has for it.
      const line = by + (high * by) / (all - high);
      const read = GOAL.sections.filter(({ label, icon, content }) => label && icon && content && (label === "Overview" || get(`card ${label}`).offsetTop <= line)).at(-1)!.label;
      const find = (name: string): Box => {
        const one = get(name);
        const scene = view.scene === "headers" ? headers : panel;
        const box = boxOf(one, scene);
        if (roll.contains(one)) box.y -= by;
        // What is longer than the cards can show ends where they end.
        return roll.contains(one) ? { ...box, h: Math.min(box.h, scene.offsetHeight - 8 - box.y) } : box;
      };
      const marked = mark ? place(mark, find, view.scene === "headers" ? headers : panel) : NOTHING;
      setShown({
        panel: view.scene === "panel" ? marked : NOTHING,
        headers: view.scene === "headers" ? marked : NOTHING,
        rolled: { by, thumb: high / all, read },
        numbers: view.numbers ? NUMBERS.map(([name, x, y], i) => { const b = find(name); return { x: b.x + b.w * x + (i ? 0 : 16), y: b.y + b.h * y, w: 0, h: 0 }; }) : [],
      });
    };
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(panel);
    resized.observe(get("roll"));
    return () => resized.disconnect();
  }, [view, mark]);

  return (
    <aside className={cx(d.field, c.kit)} style={PAINT as CSSProperties} data-own="" role="img" aria-label="The Sidepanel, with what is being read marked on it" data-scene={view.scene}>
      <div className={cx(d.scene, d.real)} data-on={view.scene === "panel" || undefined}>
        <div className={d.dim} data-on={view.dim || undefined} />
        <div ref={panelRef} className={d.window32}>
          <Sidepanel {...GOAL} rolled={shown.rolled} hover={view.hover} focus={view.focus} />
          <Marks is={shown.panel} name={see} />
          {shown.numbers.map((box, i) => (
            <b key={i} className={d.number} style={to(box)}>
              {i + 1}
            </b>
          ))}
        </div>
      </div>
      <div className={d.scene} data-on={view.scene === "headers" || undefined}>
        <div ref={headersRef} className={d.headers}>
          {HEADERS.map(({ name, high, ...header }, i) => (
            <div key={name}>
              <p>
                <b>{name}</b>
                {high && `${high}px`}
              </p>
              <SidepanelHeader {...header} {...(!i && first === "empty" && { title: "" })} {...(!i && first === "avatar" && { avatar: "PR" })} />
            </div>
          ))}
          <Marks is={shown.headers} name={see} />
        </div>
      </div>
      <div className={cx(d.scene, d.windows)} data-on={view.scene === "windows" || undefined}>
        <Windows rule={typeof view.windows === "number" ? view.windows : undefined} />
      </div>
    </aside>
  );
}
