import { busy } from "@/components/home-cube/calm";
import { CUBE, START, type Home } from "@/components/home-cube/CubeHome";
import { LOGO_POSE } from "@/components/home-cube/cube-shape";
import { onPhone, textSize, unit, windowSize } from "@/components/home-cube/units";
import { sound } from "@/components/sound/play";
import { BEHIND, HEAD, PUSH, WIDE, WORD } from "./measures";
import { createPlainCube, createWordCube, type Turn, type WordCube } from "./word-cube";

/*
 * The one cube that the home page and About share.
 *
 * At home it drifts about, and is the home page's own (home-cube/cube.ts). On About it stands in the text, which makes room for
 * it, opened into the word for what is there, and turns to the next one while the white between two parts goes by. At the end it
 * closes and goes to the middle. From one page to the other it flies, and for that time it follows both of them, first more the
 * one and then more the other: so it sets out at the speed it had, and arrives at the speed it goes on with.
 *
 * On a phone it stands behind the text instead, as wide as the screen, and turns where the text leaves a gap.
 *
 * It only draws while something moves.
 */

type Spot = { x: number; y: number; half: number; turn: Turn };
/** What it has to know of About. */
type Sheet = {
  /** Where the second and the third part and the end begin, in CSS pixels from the top. */
  tops: () => number[];
  /** It has closed at the end of the page, in the middle, or it has left again. */
  end: (on: boolean) => void;
  /** It is ready, and moves in a moment. Until then nobody notices if something takes long. */
  soon: () => void;
  /** It is there, so nothing has to stand in for it. */
  drawn: () => void;
  /** What the visitor can take hold of it by. */
  grip: HTMLElement;
};

// Yaw and pitch at which it shows CREATE, DELIVER, INSPIRE and, closed, the logo.
const TIP = (Math.atan(Math.SQRT1_2) * 180) / Math.PI;
const POSES = [[0, 0], [90, 0], [90, 90], [45, TIP]];
const FULL = 0.985; // how much of its square the word fills
const PULL = 7; // how hard the page it goes to pulls: it is there after about a second
const OPENS = 0.8; // seconds for the word to open…
const CLOSES = 0.4; // …and to close
const NOTCH = 0.86; // how far it has turned towards the next word when it is heard dropping into place
const TWINS: Turn[] = [[0, 0, 0, 1], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]]; // opposite sides are alike, so it looks the same turned over like this
const HANDS_OVER = 0.12; // seconds in which one cube gives way to the other

const clamp = (v: number, lo = 0, hi = 1) => Math.min(Math.max(v, lo), hi);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** First b, then a. */
const then = (b: Turn, a: Turn): Turn => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const about = (axis: 0 | 1, degrees: number): Turn => {
  const half = (degrees * Math.PI) / 360;
  return axis ? [0, Math.sin(half), 0, Math.cos(half)] : [Math.sin(half), 0, 0, Math.cos(half)];
};
const alike = (a: Turn, b: Turn) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
const between = (a: Turn, b: Turn, t: number): Turn => {
  const cos = alike(a, b);
  const angle = Math.acos(Math.min(Math.abs(cos), 1));
  const [p, q] = angle < 1e-4 ? [1 - t, t] : [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
  const s = Math.sign(cos) || 1;
  const c = [0, 1, 2, 3].map((i) => a[i] * p + b[i] * q * s);
  const l = Math.hypot(...c);
  return [c[0] / l, c[1] / l, c[2] / l, c[3] / l];
};
/** How far a cube turned like this reaches from its middle, in half-cubes. */
const reach = ([x, y, z, w]: Turn) =>
  Math.max(
    Math.abs(1 - 2 * (y * y + z * z)) + Math.abs(2 * (x * y - z * w)) + Math.abs(2 * (x * z + y * w)),
    Math.abs(2 * (x * y + z * w)) + Math.abs(1 - 2 * (x * x + z * z)) + Math.abs(2 * (y * z - x * w)),
  );

/** Where it stands on About, half its size there, and from where to where the next part comes up while it turns, in ems from the top. */
function room() {
  const [w, h] = windowSize();
  const em = textSize();
  const behind = onPhone();
  const { word, head } = behind ? BEHIND : { word: WORD, head: HEAD };
  const half = (word / 2) * FULL * em;
  return { w, h, em, half, behind, x: behind ? w / 2 : w / 2 - (WIDE / 2 + PUSH) * em + half, y: (head + word / 2) * em, turns: behind ? [50, 30] : [36, 18.4] };
}

function createFlow() {
  let canvas: HTMLCanvasElement | null = null;
  let box: HTMLElement | null = null; // the home page, all of it
  let cube: WordCube | null = null;
  let making: Promise<void> | null = null;
  let home: Home | null = null;
  let sheet: Sheet | null = null;
  let calmly = false; // the visitor wants less motion

  let to = 0; // the page we are on: 0 is home and 1 About
  let f = 0; // how far the cube is on its way there, and how fast
  let speed = 0;
  let away = false; // it is not the home page that shows it
  let late = false; // it wasn't ready when we left home
  let asleep = false; // the home page stands still
  let twin = TWINS[0];
  let landed = 0; // seconds since it came home

  let open = 0; // how far the word has opened
  let holds = 0; // seconds until it does
  let p = 0; // where About has got to: 0 CREATE, 1 DELIVER, 2 INSPIRE, 3 closed in the middle
  let place = 0; // the last one of those it was heard at
  let atEnd = false;
  let tilt = { x: 0, y: 0, vx: 0, vy: 0 }; // what the pointer does to it, in degrees
  let held: { x: number; y: number; from: typeof tilt } | null = null;

  let shown = ""; // what is on the canvas
  let raf = 0;
  let last = 0;
  let isOpen = () => {};
  const opened = new Promise<void>((resolve) => (isOpen = resolve));

  /** It turns to a part's word while that part is on its way up, and then stands still until the next one is. */
  const want = () => {
    const { h, em, turns } = room();
    const y = window.scrollY;
    const [second, third, end] = sheet!.tops();
    const turn = (top: number) => clamp((turns[0] * em - (top - y)) / ((turns[0] - turns[1]) * em));
    const at = turn(second) + turn(third) + clamp(1 - (end - y) / (0.53 * Math.min(h, 45 * em)));
    return calmly ? Math.round(at) : at;
  };

  /** How it stands on About. */
  const beside = (): Spot & { cut: number } => {
    const { w, h, x, y, half, behind } = room();
    const i = Math.min(Math.floor(p), 2);
    const t = smooth(p - i);
    const [a, b] = [POSES[i], POSES[i + 1]];
    const e = smooth(open);
    const yaw = mix(POSES[3][0], mix(a[0], b[0], t), e);
    const pitch = mix(POSES[3][1], mix(a[1], b[1], t), e);
    const straight = then(about(1, -yaw), about(0, pitch));
    const turn = then(then(straight, about(0, tilt.y)), about(1, tilt.x));
    // Closed it is no bigger than its word, and turned by hand it reaches no further than without: so it never touches the text.
    // On a phone it steps back as it turns, or it would reach out of the screen.
    const size = behind ? half / reach(turn) : (half * mix(1 / reach(LOGO_POSE), 1, e) * reach(straight)) / reach(turn);
    // In the end it is as big as the picture of the logo there.
    const end = i < 2 ? 0 : t;
    const cut = (1 - smooth(clamp((p - 2) * 1.7 - 0.7))) * smooth(clamp(e * 1.4));
    return { x: mix(x, w / 2 - h * 0.0009, end), y: mix(y, h * 0.46, end), half: mix(size, h * 0.1476, end), turn, cut };
  };
  /** And at home. Until the home page has its own, where that will set out from. */
  const drifting = (): Spot => {
    const u = unit();
    return home?.cube() ?? { x: window.innerWidth - START.x * u, y: START.y * u, half: CUBE * u, turn: LOGO_POSE };
  };

  const fade = (el: HTMLElement, on: boolean, seconds: number, after = 0) => {
    el.style.transition = `opacity ${seconds}s ${after}s ease-out`;
    el.style.opacity = on ? "" : "0";
  };
  /** The home page comes or goes. */
  const show = (on: boolean) => {
    if (!box) return;
    box.inert = !on;
    if (on) box.style.visibility = "";
    box.getBoundingClientRect(); // so it fades from where it is
    fade(box, on, on ? 0.45 : 0.25, on ? 0.15 : 0);
  };

  const wake = () => {
    asleep = false;
    home!.run();
    show(true);
  };

  /** Everything moves on by so many seconds. Says whether it has all come to rest. */
  const step = (dt: number) => {
    if (to === 1 && !cube) return true; // it goes on once there is one

    // ─── From page to page ───
    if (to === 1 && !away) {
      away = true;
      landed = 0;
      home?.own(false);
      if (late) f = 1;
      else show(false);
      if (canvas) canvas.style.cssText += ";visibility:visible;opacity:1;transition:none";
      if (canvas && late) canvas.animate({ opacity: [0, 1] }, 250);
      late = false;
    }
    if (away && f !== to && (to === 1 || (open < 0.5 && home))) {
      if (f === 0 || f === 1) {
        const [here, there] = [drifting().turn, beside().turn];
        twin = TWINS.reduce((best, t) => (Math.abs(alike(then(t, here), there)) > Math.abs(alike(then(best, here), there)) ? t : best));
      }
      speed += ((to - f) * PULL * PULL - 2 * PULL * speed) * dt;
      f = calmly ? to : f + speed * dt;
      if (Math.abs(to - f) < 5e-4 && Math.abs(speed) < 5e-3) [f, speed] = [to, 0];
    }
    if (to === 1 && f > 0.98 && !asleep) {
      asleep = true;
      home?.rest();
      if (box) box.style.visibility = "hidden";
    }
    // It has arrived at home, and that shows its own again.
    if (away && f === 0 && to === 0 && home) {
      if (landed === 0) {
        home.own(true);
        if (canvas) canvas.style.cssText += `;opacity:0;transition:opacity ${HANDS_OVER}s linear`;
      }
      landed += dt;
      if (landed > HANDS_OVER) {
        away = false;
        if (canvas) canvas.style.visibility = "hidden";
      }
    }

    // ─── On About ───
    if (to === 1 && f > 0.8 && holds > 0) holds -= dt;
    const wide = to === 1 && f > 0.8 && holds <= 0 ? 1 : 0;
    open = calmly ? wide : clamp(open + clamp(wide - open, -dt / CLOSES, dt / OPENS));
    if (open === 1) isOpen();
    let settled = true;
    if (sheet && to === 1) {
      const next = want();
      p = calmly || open === 0 ? next : p + (next - p) * (1 - Math.exp(-dt * 15));
      if (Math.abs(next - p) < 5e-4) p = next;
      settled = p === next;
      const last = place;
      while (p > place + NOTCH) place++;
      while (p < place - NOTCH) place--;
      if (place !== last && open === 1) sound.turn(place);
    }
    if (!held) {
      tilt.vx += (-tilt.x * 90 - tilt.vx * 11) * dt;
      tilt.vy += (-tilt.y * 90 - tilt.vy * 11) * dt;
      tilt.x += tilt.vx * dt;
      tilt.y += tilt.vy * dt;
      if (Math.hypot(tilt.x, tilt.y) < 0.02 && Math.hypot(tilt.vx, tilt.vy) < 0.05) tilt = { x: 0, y: 0, vx: 0, vy: 0 };
    }
    const end = to === 1 && f === 1 && open === 1 && p > 2.975;
    if (end !== atEnd) {
      atEnd = end;
      sheet?.end(end);
    }
    if (sheet) sheet.grip.style.pointerEvents = f === 1 && p < 2.1 ? "" : "none";

    const upright = !tilt.x && !tilt.y && !tilt.vx && !tilt.vy;
    if (to === 0 && away && !home) return open === 0 && upright; // closed, it waits for the home page
    return settled && f === to && open === wide && holds <= 0 && upright && (to === 1 || !away);
  };

  const paint = (still: boolean) => {
    if (!cube || !canvas || !away) return;
    const pixels = window.devicePixelRatio || 1;
    const { h, half: big, behind } = room();
    const fine = Math.min(pixels, still ? (behind ? 2 : Infinity) : 1.5); // sharper once it stands still
    const side = Math.ceil((Math.max(big * (behind ? 2.1 : 2.9), h * 0.5) + 16) * fine);
    if (canvas.width !== side) {
      canvas.width = canvas.height = side;
      canvas.style.width = canvas.style.height = `${side / fine}px`;
    }
    const at = beside();
    let { x, y, half, turn } = at as Spot;
    if (cube.plain) [half, turn] = [(half * reach(turn)) / reach(LOGO_POSE), LOGO_POSE];
    if (f < 1) {
      const from = drifting();
      [x, y] = [mix(from.x, x, f), mix(from.y, y, f)];
      half = from.half * (half / from.half) ** f;
      turn = between(then(twin, from.turn), turn, f);
    }
    // The canvas always lands on whole pixels, and the cube makes up the difference in it, so it glides without shimmering.
    const [left, top] = [x, y].map((v) => Math.round((v - side / fine / 2) * pixels) / pixels);
    canvas.style.transform = `translate(${left}px, ${top}px)`;
    canvas.style.zIndex = f === 1 || behind ? "20" : "40";
    const view = { x: (x - left) * fine, y: (y - top) * fine, half: half * fine, turn, cut: at.cut, looks: still ? 2 : 1 };
    const now = JSON.stringify([side, view]);
    if (now !== shown) cube.draw(view); // while the page scrolls past a word, that stays as it is
    shown = now;
    // At first the picture of the logo stands in for it, until it begins to move.
    if (canvas.style.visibility === "hidden" && holds <= 0) canvas.style.visibility = "visible";
    if (canvas.style.visibility === "hidden") sheet?.soon();
    else sheet?.drawn();
  };

  const tick = (now: number) => {
    raf = 0;
    const dt = clamp((now - last) / 1000, 0, 1 / 30);
    last = now;
    const still = step(dt);
    paint(still);
    busy("the cube", !still);
    if (!still) raf = requestAnimationFrame(tick);
  };
  const kick = () => {
    if (raf || !canvas) return;
    busy("the cube", true);
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  /** A canvas of its own every time: one keeps its WebGL for life. */
  const fresh = (look: string) => {
    const made = document.createElement("canvas");
    made.setAttribute("aria-hidden", "true");
    made.style.cssText = look;
    made.addEventListener("webglcontextlost", () => {
      if (canvas !== made) return;
      renew();
      prepare();
    });
    return made;
  };
  const renew = () => {
    const old = canvas!;
    canvas = fresh(old.style.cssText);
    old.replaceWith(canvas);
    cube = making = null;
    shown = "";
    return canvas;
  };
  /** The visitor can take hold of it and turn it, and it springs back. */
  const hold = (grip: HTMLElement) => {
    grip.onpointerdown = (e) => {
      held = { x: e.clientX, y: e.clientY, from: tilt };
      grip.setPointerCapture(e.pointerId);
    };
    grip.onpointermove = (e) => {
      if (!held || calmly) return;
      tilt = { x: held.from.x + (e.clientX - held.x) * 0.5, y: held.from.y + (e.clientY - held.y) * 0.5, vx: 0, vy: 0 };
      kick();
    };
    grip.onpointerup = grip.onpointercancel = () => {
      held = null;
      kick();
    };
  };
  const prepare = () => {
    const on = canvas;
    if (!on) return Promise.resolve();
    making ??= createWordCube(on)
      .catch(() => (canvas === on ? createPlainCube(renew()) : null)) // without WebGL it stays the logo
      .then((made) => {
        if (!canvas) return made?.dispose();
        if (!made || cube) return;
        cube = made;
        // The first drawing takes longest, so that is done before anyone waits for it, and nobody sees it.
        if (!away) made.draw({ x: canvas.width / 2, y: canvas.height / 2, half: canvas.width / 4, turn: LOGO_POSE, cut: 1 });
        kick();
      }, isOpen);
    return making;
  };

  return {
    /** Its canvas goes in there. `box` is the home page, and `on` whether About is where we begin. */
    mount(host: HTMLElement, all: HTMLElement, on: boolean) {
      box = all;
      calmly = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      [to, f, away, asleep, open, speed, atEnd] = on ? [1, 1, true, true, 0, 0, false] : [0, 0, false, false, 0, 0, false];
      holds = on ? 0.35 : 0;
      canvas = fresh("position:fixed;left:0;top:0;pointer-events:none;visibility:hidden");
      host.append(canvas);
      if (on) requestAnimationFrame(() => setTimeout(prepare)); // the page itself comes first
      window.addEventListener("scroll", kick, { passive: true });
      window.addEventListener("resize", kick);
      if (process.env.NODE_ENV !== "production") (window as unknown as Record<string, unknown>).__flow = { get now() { return { to, f, open, p, away, asleep, atEnd, ready: !!cube, tilt, spot: beside() }; } };
      return () => {
        cancelAnimationFrame(raf);
        raf = 0;
        busy("the cube", false);
        window.removeEventListener("scroll", kick);
        window.removeEventListener("resize", kick);
        const [was, had] = [canvas, cube];
        canvas = cube = making = box = null;
        shown = "";
        had?.dispose();
        was?.remove();
      };
    },
    /** Gets the word cube ready, if that isn't done yet. */
    prepare,
    /** When the word has opened for the first time, or it is clear that it never will. */
    opened,
    home(page: Home | null) {
      home = page;
      if (page && away) page.own(false);
      if (page && asleep) {
        if (to === 0) wake();
        else page.rest();
      }
      kick();
    },
    sheet(page: Sheet | null) {
      sheet = page;
      atEnd = false;
      held = null;
      if (page) hold(page.grip);
      kick();
    },
    /** The page has moved, or something on it. */
    kick,
    /** On to a page. */
    go(on: boolean) {
      if (to === +on) return;
      to = +on;
      if (on) {
        if (!away) p = 0; // About begins at its top, unless it says otherwise
        late = !cube && !away;
        if (late) show(false);
        prepare();
      } else {
        if (p > 2.9) open = 0; // it is closed already
        if (canvas) canvas.style.cssText += ";opacity:1;transition:opacity .15s";
        if (!asleep) show(true);
        else if (home) wake();
      }
      kick();
    },
    /** While the visitor looks at the logo at the end of About, it is out of sight. */
    veil(on: boolean) {
      if (canvas && to === 1) canvas.style.cssText += `;opacity:${on ? 0 : 1};transition:opacity .3s`;
    },
  };
}

export const flow = createFlow();
