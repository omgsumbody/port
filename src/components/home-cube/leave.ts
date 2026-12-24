/*
 * On to another page of the site. This page goes white, the next one is put in its place behind that, and comes out of it
 * once it is there: nobody sees the change itself, or this page's graphics being cleared away. If the next one never comes,
 * this one is back, and stays.
 */

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let leaving = false;

export async function leave(to: string, go: (to: string) => void, stay: () => void) {
  if (leaving) return;
  const white = document.createElement("div");
  // As a popover it is above everything else, an open popup too.
  if (!white.showPopover) return go(to);
  leaving = true;
  white.popover = "manual";
  white.style.cssText = "position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:0;background:#fff;opacity:0";
  document.body.append(white);
  white.showPopover();
  await white.animate({ opacity: [0, 1] }, { duration: 240, easing: "ease-out", fill: "forwards" }).finished;
  go(to);
  for (const from = performance.now(); location.pathname !== to && performance.now() - from < 10000; ) await frame();
  // Two frames for it to be painted, and its type, if that is quick.
  await frame();
  await frame();
  await Promise.race([document.fonts.ready, wait(400)]);
  await white.animate({ opacity: [1, 0] }, { duration: 320, easing: "ease-in-out", fill: "forwards" }).finished;
  white.remove();
  leaving = false;
  if (location.pathname !== to) stay();
}
