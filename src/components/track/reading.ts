import { useEffect, useRef, type RefObject } from "react";
import type { Names } from "@/components/case-study/Case";
import { atGoodbye, track } from "./track";

/*
 * How far somebody gets in a case study: which of its sections they come to, which they stay in for as long as it takes to
 * read them, what they try there, and where they are when they have had enough.
 */

const LINE = 60; // percent of the window below it: a section has been come to once its top is above
const WORD = 125; // milliseconds: half of what reading one takes, because nobody reads all of them
const [LEAST, MOST] = [4000, 20000]; // for a whole section
const GLANCE = 1000; // whoever is gone from a section before that has only come through

const THINGS = 'button, input, textarea, [role="slider"], [tabindex="0"]';

const two = (n: number) => String(n).padStart(2, "0");
const words = (one: Element) => one.textContent!.trim().split(/\s+/).length;
const takes = (section: Element) => {
  const own = [...section.querySelectorAll("[data-sub]")].reduce((left, sub) => left - words(sub), words(section));
  return Math.min(MOST, Math.max(LEAST, own * WORD));
};

function read(title: string, main: HTMLElement, parts?: Names[]) {
  const sections = [...main.querySelectorAll("[data-part], [data-sub]")];
  const names = parts
    ? parts.flatMap(({ name, subs = [] }, i) => [`${two(i + 1)} ${name}`, ...subs.map((sub, n) => `${two(i + 1)}.${two(n + 1)} ${sub.name}`)])
    : sections.map((one, i) => `${two(i + 1)} ${one.getAttribute("aria-label")}`);
  const say = (what: string, i: number) => track(`${title} ${what} ${names[i]}`);

  const spent = sections.map(() => 0);
  let here = -1; // the section that has come up
  let at = -1; // and the one they are in, which is another one while the page is on its way to a name that was pressed
  let since = 0; // when they came to that, or back to it; 0 while they look at something else
  let timer = 0;
  let furthest = -1;
  let aimed = false;
  let leapt = !!location.hash;

  const rest = () => {
    window.clearTimeout(timer);
    if (!since) return;
    spent[at] += performance.now() - since;
    since = 0;
    if (spent[at] >= GLANCE) furthest = Math.max(furthest, at);
  };
  const goOn = () => {
    if (at < 0 || since || aimed || document.hidden) return;
    since = performance.now();
    timer = window.setTimeout(() => {
      say("read", at);
      if (at === sections.length - 1) track(`${title} finished`);
    }, Math.max(0, takes(sections[at]) - spent[at]));
  };
  const come = () => {
    if (here < 0 || aimed) return;
    if (here !== at) {
      rest();
      // Scrolled quickly, the ones in between never have a turn of their own.
      for (let i = leapt ? here : Math.min(at + 1, here); i <= here; i++) say("got to", i);
      at = here;
    }
    leapt = false;
    goOn();
  };

  // On a phone some of them are there, and something else is shown in their place. Then none ever comes up.
  const above = new Set<Element>();
  const find = () => {
    // In a tall window the page ends before the last one has come that far up.
    const end = above.size && window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 2;
    here = end ? sections.length - 1 : sections.findLastIndex((one) => above.has(one));
    come();
  };
  const watch = new IntersectionObserver(
    (all) => {
      for (const { isIntersecting, target } of all) above[isIntersecting ? "add" : "delete"](target);
      find();
    },
    { rootMargin: `100000px 0px -${LINE}% 0px` },
  );
  for (const one of sections) watch.observe(one);

  const looks = () => (document.hidden ? rest() : goOn());
  const press = (e: Event) => {
    const on = e.target as Element;
    const section = on.closest?.("[data-part], [data-sub]");
    if (!e.isTrusted || !section) return; // a drawing that shows how it works presses its own buttons
    if (on.closest('a[href*="linkedin.com"]')) return track(`LinkedIn opened from ${title}`);
    const thing = on.closest(THINGS);
    if (!thing) return;
    const sums = thing.matches('[data-does="summarize"]');
    if (sums && thing.getAttribute("aria-pressed") === "true") return; // that is Elaborate
    say(sums ? "summarized" : "tried", sections.indexOf(section));
  };
  window.addEventListener("scrollend", find);
  document.addEventListener("visibilitychange", looks);
  main.addEventListener("click", press, true);
  const forget = atGoodbye(() => {
    rest();
    if (furthest >= 0) say("stopped at", furthest);
  });

  return {
    /** The page is on its way to the section with this id, or there. */
    aim(id: string | null) {
      aimed = !!id;
      if (!id) return come();
      rest();
      leapt = true;
      say("jumped to", sections.findIndex((one) => one.id === id));
    },
    end() {
      rest();
      forget();
      watch.disconnect();
      window.removeEventListener("scrollend", find);
      document.removeEventListener("visibilitychange", looks);
      main.removeEventListener("click", press, true);
    },
  };
}

/** Counts it, for sections marked with data-part and data-sub. Without `parts` they go by their aria-label. */
export function useReading(title: string, main: RefObject<HTMLElement | null>, parts?: Names[], aim: string | null = null) {
  const reading = useRef<ReturnType<typeof read>>(null);
  useEffect(() => {
    const started = (reading.current = read(title, main.current!, parts));
    return started.end;
  }, [title, main, parts]);
  useEffect(() => reading.current!.aim(aim), [aim]);
}
