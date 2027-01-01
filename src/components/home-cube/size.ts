/*
 * How the name changes. The moment it is hit, all of it at once swells up, fades into what it turns
 * into and springs up a size about its own middle; later it goes back the same way. Either takes 0.3
 * seconds, about as long as people take to react. This goes for whatever it turns into, so the
 * materials only have to draw it as full and as big as they are told.
 */

const BIGGER = 0.08; // how much bigger it gets: from 0.1 on, its letters run into the blocks
const DAMP = 13.5; // the spring: it goes a tenth too far and is still again after 0.3 seconds
const SWING = 19.5;
const BACK = 0.3; // seconds to go back
const TORN = 0.07; // and to let go of its size when it bursts, so nothing shows from under the foil before it is torn

const up = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-DAMP * t) * (Math.cos(SWING * t) + (DAMP / SWING) * Math.sin(SWING * t)));
const down = (t: number) => {
  const k = Math.min(Math.max(t / BACK, 0), 1);
  return 1 - k * k * (3 - 2 * k);
};

/** As big as it ever gets, at the top of its swing. */
export const BIGGEST = 1 + BIGGER * (1 + Math.exp((-DAMP * Math.PI) / SWING));

export function createSize() {
  let latest = { hit: -Infinity, gone: -Infinity };
  let before = latest; // still on its way back when it was hit again
  let burst = -Infinity;
  const share = ({ hit, gone }: typeof latest, now: number) => (hit === -Infinity ? 0 : up(now - hit) * down(now - gone));
  /** How far it has changed: 0 at rest, 1 when it is full, a little more at the top of its swing. */
  const air = (now: number) => 1 - (1 - share(latest, now)) * (1 - share(before, now));

  return {
    /** False if it is up already. */
    hit(now: number) {
      if (latest.gone === Infinity) return false;
      before = latest;
      latest = { hit: now, gone: Infinity };
      return true;
    },
    /** It bursts: whatever comes next swells up from nothing. */
    burst(now: number) {
      before = { hit: -Infinity, gone: -Infinity };
      latest = { hit: now, gone: Infinity };
      burst = now;
    },
    /** Seconds since it last began to change. */
    since: (now: number) => now - latest.hit,
    release(now: number) {
      if (latest.gone === Infinity) latest = { ...latest, gone: now };
    },
    air,
    /** Whether it has come to rest, changed or not. */
    steady: (now: number) => now - latest.hit > 0.6 && (latest.gone === Infinity || now - latest.gone > BACK),
    /** How many times its own size it is. */
    at(now: number) {
      const k = Math.min((now - burst) / TORN, 1);
      return 1 + BIGGER * Math.max(air(now), 1 - k * k * (3 - 2 * k));
    },
  };
}
