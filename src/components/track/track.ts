import { pageview } from "@vercel/analytics";
import { ABOUT } from "@/components/home-cube/pages";
import { cookies, counts } from "./visitor";

/*
 * What gets counted, and by whom.
 *
 * Clarity has the case studies and About. It records the visit there, and gets a named event for everything worth knowing;
 * most of them come from reading.ts. The home page is left to Vercel, so that nothing runs beside the cube. What is pressed
 * there is told to it as a visit to a page that doesn't exist, /home/pressed/maven, because those it counts for free.
 *
 * Clarity isn't even asked for before the visitor has said yes to its cookies. What it should hear of waits on the page until
 * then, and goes away with it if they don't. Everything counts once per visit, if the visit does (visitor.ts).
 */

/** Clarity's project, from clarity.microsoft.com: Settings, Overview. Without one Clarity stays away. It is no secret. */
const CLARITY: string = "zzglktxzr1";

const CASES: Record<string, string> = { "/review-settings": "review-settings", "/mesh-ai": "maven", "/rabbit": "rabbit" };
const WATCHED = [...Object.keys(CASES), ABOUT];
const watched = () => WATCHED.includes(location.pathname);

const said = new Set<string>();
const first = (what: string) => !said.has(what) && !!said.add(what);

/** To Vercel. */
export function count(page: string) {
  const path = page.toLowerCase().replaceAll(" ", "-");
  if (counts() && first(path)) pageview({ route: path, path });
}
/** To Clarity. Until it is there, this waits for it. */
export function track(event: string) {
  if (counts() && CLARITY && cookies() !== "no" && first(event)) clarity("event", event);
}

/* Clarity itself */

type Clarity = { (...all: unknown[]): void; q?: IArguments[]; /** Only while it runs. */ v?: string };
declare global {
  interface Window {
    clarity?: Clarity;
  }
}
function clarity(...all: unknown[]) {
  window.clarity ??= function () {
    // eslint-disable-next-line prefer-rest-params -- it wants them like this
    (window.clarity!.q ??= []).push(arguments);
  };
  window.clarity(...all);
}

const goodbyes = new Set<() => void>();
/** For what can only be said once the visitor leaves the page, whichever way. */
export function atGoodbye(say: () => void) {
  goodbyes.add(say);
  return () => {
    goodbyes.delete(say);
  };
}
const goodbye = () => goodbyes.forEach((say) => say());

let link: string | undefined; // that they came by
let wanted = false;
let there = false;
let asked = false;
let heeded = false;

/** Whether Clarity looks on from now on. */
function look(on: boolean) {
  wanted = on && !!CLARITY && cookies() === "yes";
  if (wanted && !asked) load();
  settle();
}
function settle() {
  const runs = !!window.clarity?.v;
  there ||= runs;
  if (!there || runs === wanted) return;
  if (wanted) clarity("start", {}); // without the {} it complains in the console
  else clarity("stop");
}
/** Notices when they go to another page. */
function heed() {
  heeded = true;
  // As soon as the address changes Clarity starts anew by itself. Where it isn't wanted it has to have stopped before that.
  let page = location.pathname;
  const go = (to: string) => {
    if (to === page) return;
    page = to;
    goodbye();
    if (!WATCHED.includes(to)) look(false);
  };
  for (const change of ["pushState", "replaceState"] as const) {
    const really = history[change];
    history[change] = function (...all) {
      if (all[2]) go(new URL(all[2], location.href).pathname);
      really.apply(this, all);
    };
  }
  window.addEventListener("popstate", () => go(location.pathname));
  window.addEventListener("pagehide", goodbye, true);
}
function load() {
  asked = true;
  clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  if (link) clarity("set", "link", link);
  const timer = window.setInterval(() => {
    settle(); // the visitor may be somewhere else by the time it is there
    if (there) window.clearInterval(timer);
  }, 300);
  const script = Object.assign(document.createElement("script"), { async: true, src: `https://www.clarity.ms/tag/${CLARITY}` });
  script.onerror = () => window.clearInterval(timer); // they block it
  document.head.append(script);
}

const SOON = 400; // milliseconds a page has for itself first
const LATEST = 2000; // and how long it may take after that until the browser has nothing else to do

/** The page they are on now, and again once they have answered. */
export function visit(path: string) {
  if (CASES[path]) opened.add(CASES[path]);
  if (!WATCHED.includes(path)) return;
  if (!heeded) heed();
  let idle = 0;
  const begin = () => look(true);
  const timer = window.setTimeout(() => {
    if (window.requestIdleCallback) idle = window.requestIdleCallback(begin, { timeout: LATEST });
    else begin();
  }, SOON);
  return () => {
    window.clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
  };
}

/* What is counted anywhere */

/** Someone who came by a link of their own, ?utm_source=acme at its end. */
export function welcome() {
  const name = new URLSearchParams(location.search).get("utm_source")?.toLowerCase();
  if (!name || !/^[\w.-]{1,40}$/.test(name)) return;
  link = name;
  count(`/link/${name}`);
}

const opened = new Set<string>(); // the case studies they have looked at

/** On a phone the case studies are stories. The first slide is 1. */
export function onSlide(story: string, nth: number) {
  opened.add(story);
  count(`/home/story/${story}/slide-${nth}`);
}

let owed = false; // Clarity still has to hear of a Resume

/** A Resume, wherever it is pressed. */
export function onPress(e: MouseEvent) {
  const resume = (e.target as Element).closest?.('a[href="/Harsha_Peddinti.pdf"]');
  if (!resume || e.button > 1) return;
  const place = resume.closest('[role="dialog"]') ? "phone-story" : watched() ? location.pathname.slice(1) : "home";
  count(`/resume/from-${place}`);
  for (const name of opened.size ? opened : ["nothing"]) count(`/resume/after/${name}`);
  track(`Resume opened from ${place}`);
  owed = !watched();
}
/** On the home page Clarity hears of it while the Resume is in front, and is gone when they are back at the cube. */
export function onTurn() {
  if (watched()) return;
  look(owed && document.hidden);
  owed = false;
}
