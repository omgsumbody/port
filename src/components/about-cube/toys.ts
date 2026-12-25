import { sound } from "@/components/sound/play";
import s from "./about.module.css";

/*
 * What some of About's words do when they are pointed at. Slideshows, fonts and floor plans turn into what they are called,
 * copying copies itself, and instinct tests yours. Everything around them stays as it is, or makes way in its own line.
 *
 * At rest they are plain text. Whatever else they need is there only while they play.
 *
 * Without a pointer a tap sets them off for a while. Only those play then that need no room beside their word.
 */

type Play = {
  enter: (e: PointerEvent) => void;
  leave: () => void;
  move?: (e: PointerEvent) => void;
  click?: () => void;
};
/** `el` is what gets pointed at, and `word` the text in it. */
type Toy = (el: HTMLElement, word: HTMLElement) => Play;
export type ToyName = keyof typeof TOYS;

const [RED, AMBER, DARK] = ["#f2542d", "#fba531", "#262626"];
const INK = "rgb(0 0 0 / .85)";

const wait = (ms: number) => new Promise<void>((go) => setTimeout(go, ms));
const emOf = (el: Element) => parseFloat(getComputedStyle(el).fontSize);

/** Something that is only to be looked at. */
function add(to: Element, look: string, text = "") {
  const made = document.createElement("span");
  made.setAttribute("aria-hidden", "true");
  made.style.cssText = look;
  made.textContent = text;
  to.append(made);
  return made;
}

/** Its letters one by one, each exactly where it was, until `whole` makes them plain text again. */
function takeApart(word: HTMLElement) {
  const text = word.firstChild as Text;
  const range = document.createRange();
  const wide = [...text.data].map((_, i) => {
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    return range.getBoundingClientRect().width;
  });
  const all = [...text.data].map((letter, i) => {
    const made = document.createElement("span");
    made.className = s.letter;
    made.style.width = `${wide[i]}px`;
    made.textContent = letter;
    return made;
  });
  word.replaceChildren(...all);
  return { letters: all.filter((letter) => letter.textContent !== " "), whole: () => word.replaceChildren(text) };
}

/** The rest of the line moves so many pixels to the right. */
const makeWay = (el: HTMLElement, by: number) => {
  el.closest(`.${s.line}`)!.querySelector<HTMLElement>(`.${s.after}`)!.style.transform = by ? `translateX(${by}px)` : "";
};

// ─── Slideshows: one slide after the other, each with its own way of coming in ───
const SLIDES: [paper: string, ink: string, comes: PropertyIndexedKeyframes, ms: number][] = [
  [RED, "#fff", { transform: ["translateX(100%)", "none"] }, 300],
  [AMBER, DARK, { clipPath: ["inset(0 100% 0 0)", "inset(0)"] }, 340],
  ["#ffde34", DARK, { clipPath: ["inset(50%)", "inset(0)"] }, 300],
  [DARK, "#fff", { transform: ["translateY(-100%)", "none"] }, 260],
];

// ─── Fonts: the letters try on others, one at a time ───
const FACES = ["Georgia", "'Courier New'", "Impact", "'Comic Sans MS'", "'Times New Roman'", "'Segoe Script'", "'Trebuchet MS'"];

// ─── Copying: every copy is a little further from the first, and the last is something of its own ───
const COPIES: [face: string, colour: string, weight: number][] = [
  ["inherit", "#4d4d4d", 500],
  ["Georgia, serif", "#6f6f6f", 500],
  ["'Trebuchet MS'", "#8a8a8a", 500],
  ["'Courier New', monospace", "#a49f97", 500],
  ["Georgia, serif", RED, 700],
];

const TOYS = {
  slides(el, word) {
    let turn = 0; // goes up with every coming and going, so whatever is still under way knows that it is over
    let next = 0;
    let screen: HTMLElement | null = null;
    return {
      async enter() {
        const mine = ++turn;
        sound.tick(0);
        screen?.remove();
        const on = (screen = add(el, "position:absolute;inset:-.14em -.34em;z-index:4;overflow:hidden;border-radius:.2em;pointer-events:none"));
        while (mine === turn) {
          const [paper, ink, comes, ms] = SLIDES[next++ % SLIDES.length];
          const slide = add(on, `position:absolute;inset:0;display:grid;place-items:center;background:${paper};color:${ink}`, word.textContent!);
          slide.animate(comes, { duration: ms, easing: "cubic-bezier(.3,.9,.3,1)" });
          await wait(760);
          if (on.children.length > 2) on.firstChild!.remove();
        }
      },
      leave() {
        turn++;
        const old = screen;
        old?.animate({ clipPath: ["inset(0)", "inset(0 0 0 100%)"] }, { duration: 200, easing: "ease-in", fill: "forwards" }).finished.then(() => old.remove());
      },
    };
  },

  fonts(_, word) {
    let turn = 0;
    let parts: ReturnType<typeof takeApart> | null = null;
    return {
      async enter() {
        const mine = ++turn;
        sound.tick(1);
        const { letters } = (parts ??= takeApart(word));
        for (const { style } of letters) [style.textAlign, style.lineHeight] = ["center", "0"];
        for (let n = 0; mine === turn; n++) {
          const letter = letters[n % letters.length];
          letter.style.fontFamily = FACES[Math.floor(Math.random() * FACES.length)];
          letter.style.color = ["", RED, "", "#c97a10"][n % 4];
          letter.animate({ transform: ["translateY(-.22em)", "none"] }, { duration: 160, easing: "ease-out" });
          await wait(n < 12 ? 62 : 150);
        }
      },
      async leave() {
        const mine = ++turn;
        for (const { style } of parts?.letters ?? []) {
          style.fontFamily = style.color = "";
          await wait(28);
          if (mine !== turn) return;
        }
        parts?.whole();
        parts = null;
      },
    };
  },

  // A wall runs round the words and ends in a door that swings open. The one between the two rooms goes with the pointer, from
  // letter to letter, and those on both sides make way for it.
  plans(el, word) {
    const line = el.closest(`.${s.line}`)!;
    const [before, after] = [line.querySelector<HTMLElement>(`.${s.before}`)!, line.querySelector<HTMLElement>(`.${s.after}`)!];
    let parts: ReturnType<typeof takeApart> | null = null;
    let plan: SVGSVGElement | null = null;
    let wall: SVGGElement;
    let moves: Animation[] = [];
    let gaps: { x: number; room: number }[] = []; // between one letter and the next
    let at = -1; // the one with the wall in it
    let em = 0;
    let gone = 0;

    const make = (tag: string, look: Record<string, string | number>, into: Element = plan!) => {
      const made = document.createElementNS("http://www.w3.org/2000/svg", tag) as SVGGraphicsElement;
      for (const name in look) made.setAttribute(name, String(look[name]));
      into.append(made);
      return made;
    };
    const put = (e: PointerEvent) => {
      const x = e.clientX - el.getBoundingClientRect().left;
      const nearest = gaps.reduce((best, gap, i) => (Math.abs(gap.x - x) < Math.abs(gaps[best].x - x) ? i : best), 0);
      if (nearest === at) return;
      at = nearest;
      const aside = Math.max((0.44 * em - gaps[at].room) / 2, 0);
      wall.style.transform = `translateX(${gaps[at].x}px)`;
      parts!.letters.forEach((letter, i) => (letter.style.transform = `translateX(${i <= at ? -aside : aside}px)`));
    };

    return {
      enter(e) {
        sound.tick(2);
        clearTimeout(gone);
        plan?.remove();
        if (!parts) {
          em = emOf(el);
          parts = takeApart(word);
          const { left } = el.getBoundingClientRect();
          const boxes = parts.letters.map((letter) => letter.getBoundingClientRect());
          gaps = boxes.slice(1).map((box, i) => ({ x: (boxes[i].right + box.left) / 2 - left, room: box.left - boxes[i].right }));
        }
        plan = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        plan.setAttribute("aria-hidden", "true");
        plan.setAttribute("fill", "none");
        plan.style.cssText = "position:absolute;top:0;left:0;z-index:4;width:1px;height:1px;overflow:visible";
        el.append(plan);

        const [left, right, top, foot] = [-0.5 * em, el.offsetWidth + 0.5 * em, -0.14 * em, 1.74 * em];
        const [opening, hinge, thick] = [0.3 * em, 1.3 * em, 0.125 * em]; // of the door
        make("rect", { x: left, y: top, width: right - left, height: foot - top, "pointer-events": "all" });
        wall = make("g", {});
        const inner = make("path", { d: `M0 ${top}V${foot}`, stroke: RED, "stroke-width": thick }, wall);
        inner.style.transformOrigin = `0 ${top}px`;
        const drawn = { pathLength: 1, "stroke-dasharray": "1 2", stroke: INK };
        const outer = make("path", { ...drawn, d: `M${right} ${hinge}V${foot}H${left}V${top}H${right}V${opening}`, "stroke-width": thick });
        const swing = make("path", { ...drawn, d: `M${right} ${opening}A${em} ${em} 0 0 1 ${right + em} ${hinge}`, "stroke-width": thick / 2 });
        const door = make("path", { d: `M${right} ${hinge}V${opening}`, stroke: INK, "stroke-width": thick });
        door.style.transformOrigin = `${right}px ${hinge}px`;

        const glide = "cubic-bezier(.5,0,.25,1)";
        const move = (what: Element, how: PropertyIndexedKeyframes, duration: number, delay: number, easing = glide) => what.animate(how, { duration, delay, easing, fill: "both" });
        moves = [
          move(outer, { strokeDashoffset: [1, 0] }, 380, 0),
          move(door, { opacity: [0, 1, 1], transform: ["rotate(0deg)", "rotate(0deg)", "rotate(90deg)"], offset: [0, 0.01, 1] }, 300, 330, "cubic-bezier(.3,1.45,.5,1)"),
          move(swing, { strokeDashoffset: [1, 0] }, 220, 350),
          move(inner, { transform: ["scaleY(0)", "scaleY(1)"] }, 200, 210),
        ];
        before.style.transform = `translateX(${-0.62 * em}px)`;
        after.style.transform = `translateX(${1.7 * em}px)`; // as far as the door needs
        at = -1;
        put(e);
        void wall.getBoundingClientRect(); // there it begins, and only from there on it slides
        wall.style.transition = "transform .2s cubic-bezier(.3,1.35,.5,1)";
      },
      move: (e) => plan && put(e),
      leave() {
        if (!plan) return;
        for (const one of moves) {
          one.updatePlaybackRate(-1.9);
          one.play();
        }
        for (const letter of parts!.letters) letter.style.transform = "";
        before.style.transform = after.style.transform = "";
        gone = window.setTimeout(() => {
          plan!.remove();
          parts!.whole();
          plan = parts = null;
        }, 340);
      },
    };
  },

  copying(el, word) {
    let turn = 0;
    let copies: HTMLElement[] = [];
    let hush = () => {};
    return {
      async enter() {
        const mine = ++turn;
        hush = sound.copies();
        const em = emOf(el);
        const wide = el.offsetWidth;
        let x = wide;
        for (const [i, [face, colour, weight]] of COPIES.entries()) {
          const copy = add(el, `position:absolute;top:0;left:0;white-space:nowrap;pointer-events:none;font-family:${face};font-weight:${weight};color:${colour};transform-origin:0 70%`, word.textContent!);
          copies.push(copy);
          const off = (i + 1) ** 2;
          copy.animate(
            { opacity: [0, 1], transform: [`translate(${x - copy.offsetWidth}px, 0)`, `translate(${x + 0.3 * em}px, ${off * 0.012}em) rotate(${off * -0.18}deg)`] },
            { duration: 260, easing: "cubic-bezier(.3,1.25,.45,1)", fill: "forwards" },
          );
          x += 0.3 * em + copy.offsetWidth;
          makeWay(el, x - wide);
          await wait(78);
          if (mine !== turn) return;
        }
      },
      async leave() {
        turn++;
        hush();
        makeWay(el, 0);
        const old = copies.reverse();
        copies = [];
        for (const copy of old) {
          copy.animate({ opacity: 0, transform: "none" }, { duration: 190, easing: "ease-in", fill: "forwards" }).finished.then(() => copy.remove());
          await wait(22);
        }
      },
    };
  },

  instinct(el, word) {
    let turn = 0;
    let red = 0; // since when it is
    let over = false;
    let note: HTMLElement | null = null;
    const say = (what: string) => {
      note ??= add(el, `position:absolute;top:0;left:calc(100% + .3em);font-weight:400;color:${INK};white-space:nowrap;opacity:0;transition:opacity .15s;pointer-events:none`);
      note.textContent = what;
      void note.offsetWidth; // so it fades in from nothing
      note.style.opacity = "1";
      makeWay(el, note.offsetWidth + 0.34 * emOf(el));
    };
    const look = (colour = "", size = "") => {
      word.style.transition = "color .06s, transform .2s cubic-bezier(.3,1.7,.5,1)";
      [word.style.color, word.style.transform] = [colour, size];
    };
    const start = async () => {
      const mine = ++turn;
      red = 0;
      say("click when it turns red");
      look("rgb(0 0 0 / .45)");
      await wait(900 + Math.random() * 1500);
      if (mine !== turn) return;
      red = performance.now();
      look(RED, "scale(1.06)");
    };
    return {
      enter() {
        over = true;
        start();
      },
      async leave() {
        over = false;
        turn++;
        look();
        await wait(500);
        if (over || !note) return;
        note.style.opacity = "0";
        makeWay(el, 0);
        await wait(150);
        if (over) return;
        note?.remove();
        note = null;
      },
      async click() {
        const took = Math.round(performance.now() - red);
        if (red) sound.tick();
        turn++;
        look();
        say(red ? `${took} ms` : "too early");
        red = 0;
        await wait(1500);
        if (over) start();
      },
    };
  },
} satisfies Record<string, Toy>;

const BY_TAP: ToyName[] = ["slides", "fonts"];
const PLAYS = 3000; // milliseconds after a tap

/** From now on it plays. Returns what stops it. */
export function play(el: HTMLElement, name: ToyName) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const byTap = window.matchMedia("(hover: none)").matches;
  if (byTap && !BY_TAP.includes(name)) return;
  const { enter, leave, move, click }: Play = TOYS[name](el, el.firstElementChild as HTMLElement);
  if (byTap) {
    let timer = 0;
    el.onclick = (e) => {
      if (!timer) enter(e as PointerEvent);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = 0;
        leave();
      }, PLAYS);
    };
    return () => {
      window.clearTimeout(timer);
      el.onclick = null;
      leave();
    };
  }
  [el.onpointerenter, el.onpointerleave, el.onpointermove, el.onclick] = [enter, leave, move ?? null, click ?? null];
  return () => {
    el.onpointerenter = el.onpointerleave = el.onpointermove = el.onclick = null;
    leave();
  };
}
