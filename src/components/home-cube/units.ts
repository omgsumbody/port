/*
 * The home page is measured in units of 1/2000 of a 16:9 screen, --u, sized by whichever of the window's sides is shorter
 * for it. The menu goes by them on every page that has it.
 */

export const UNIT = "min(100vw / 2000, 100dvh / 1125)";
export const u = (n: number) => `calc(var(--u) * ${n})`;
// Whole pixels, so edges are sharp and every gap comes out the same.
export const px = (n: number) => `round(${u(n)}, 1px)`;

/** How many pixels a unit is. */
export const unit = () => Math.min(window.innerWidth / 2000, window.innerHeight / 1125);

/** The size of the menu's text, which is also that of all the text on About. */
export const TEXT = `clamp(14px, ${u(25)}, 34px)`;
/** The same in pixels. */
export const textSize = () => Math.min(Math.max(25 * unit(), 14), 34);
