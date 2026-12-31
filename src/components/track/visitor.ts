/*
 * Whose visit counts, and what they have said to cookies.
 *
 * Only visits to the live address count, and never Harsha's own: a browser that has opened the site with ?me at the end once
 * is left out from then on. Clarity sets cookies, so it has to wait until somebody says yes to them. Vercel sets none.
 */

const LIVE = /(^|\.)harshapeddinti\.in$/;
const MINE = "not-counted";
const COOKIES = "cookies"; // "yes" or "no", once they have answered

let counted: boolean | undefined;
/** Whether this visit counts. */
export const counts = () => (counted ??= isCounted());
function isCounted() {
  if (!LIVE.test(location.hostname)) return false;
  try {
    if (new URLSearchParams(location.search).has("me")) localStorage.setItem(MINE, "1");
    return !localStorage.getItem(MINE);
  } catch {
    return true; // nothing can be remembered here
  }
}

declare global {
  interface Navigator {
    /** Set by whoever wants their browser to say no to every site. Clarity goes by it too. */
    globalPrivacyControl?: boolean;
  }
}

let said: string | null = null; // the answer on this page, for where nothing can be remembered
/** What they have said to cookies, "yes" or "no", or nothing yet. */
export function cookies() {
  if (navigator.globalPrivacyControl) return "no";
  try {
    return localStorage.getItem(COOKIES) ?? said;
  } catch {
    return said;
  }
}
/** Whether they still have to be asked. While the site is being made too, or nobody could look at the question. */
export const asks = () => !cookies() && (counts() || process.env.NODE_ENV === "development");

const waiting = new Set<() => void>();
export function answer(yes: boolean) {
  said = yes ? "yes" : "no";
  try {
    localStorage.setItem(COOKIES, said);
  } catch {}
  waiting.forEach((then) => then());
}
/** They may also answer in another tab. */
export function onAnswer(then: () => void) {
  waiting.add(then);
  window.addEventListener("storage", then);
  return () => {
    waiting.delete(then);
    window.removeEventListener("storage", then);
  };
}
