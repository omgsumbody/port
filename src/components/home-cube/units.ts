import { useSyncExternalStore } from "react";

/*
 * The home page is measured in units of 1/2000 of a 16:9 screen, --u, sized by whichever of the window's sides is shorter
 * for it. The menu goes by them on every page that has it.
 *
 * On a phone a unit is about as big as on a small laptop, and so are the menu, the cube and the text. It only goes by the
 * phone's width there: so everything is in the same place on all of them, and only the room for the cube is taller or not.
 */

/** Where --u is set, for both. */
export const UNITS = "[--u:min(100vw/2000,100dvh/1125)] max-md:[--u:min(100vw/610,100dvh/880)]";
export const u = (n: number) => `calc(var(--u) * ${n})`;
// Whole pixels, so edges are sharp and every gap comes out the same.
export const px = (n: number) => `round(${u(n)}, 1px)`;

const PHONE = "(width < 48rem)"; // the same as max-md
let narrow: MediaQueryList | undefined;
const asked = () => (narrow ??= window.matchMedia(PHONE));
export const onPhone = () => asked().matches;
const subscribe = (changed: () => void) => {
  asked().addEventListener("change", changed);
  return () => asked().removeEventListener("change", changed);
};
/** The same for what is rendered. Null until it is known, which the server can't. */
export const usePhone = () => useSyncExternalStore<boolean | null>(subscribe, onPhone, () => null);

/** The window in CSS pixels, however far somebody has zoomed in with two fingers. */
export const windowSize = () => {
  const w = document.documentElement.clientWidth;
  return [w, window.innerHeight * (w / window.innerWidth)];
};
/** How many pixels a unit is. */
export const unit = () => {
  const [w, h] = windowSize();
  return onPhone() ? Math.min(w / 610, h / 880) : Math.min(w / 2000, h / 1125);
};

/** The size of the menu's text, which is also that of all the text on About. */
export const TEXT = `clamp(14px, ${u(25)}, 34px)`;
/** The same in pixels. */
export const textSize = () => Math.min(Math.max(25 * unit(), 14), 34);
