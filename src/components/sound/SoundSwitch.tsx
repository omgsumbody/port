"use client";

import { useSyncExternalStore, type PointerEvent, type Ref } from "react";
import { sound } from "./play";

const HELD = 90; // milliseconds it stays down at least, or a quick tap wouldn't be seen
const SOFT = "cubic-bezier(.23, 1, .32, 1)";

/** What comes out of the speaker, or goes back into it, `after` so many milliseconds. */
const comes = (there: boolean, after: number) => ({
  className: `origin-[12px_12px] ${there ? "" : "opacity-0 motion-safe:[transform:translateX(-3px)_scale(.6)]"}`,
  style: { transition: `opacity 160ms ${SOFT} ${there ? after : 0}ms, transform 240ms ${SOFT} ${there ? after : 0}ms` },
});

/**
 * Switches all sounds off, and on again, also for the next visit. It is the last one in the menu, as far from Resume as the
 * others are from each other, counted from the speaker itself. On a phone it is behind the burger, which is `open` or not.
 */
export default function SoundSwitch({ ref, open }: { ref: Ref<HTMLButtonElement>; open: boolean }) {
  const on = useSyncExternalStore(sound.heed, sound.isOn, () => null); // only the browser knows

  const press = ({ currentTarget: button }: PointerEvent<HTMLElement>) => {
    button.dataset.down = "";
    const seen = new Promise((done) => setTimeout(done, HELD));
    const up = new Promise((done) => ["pointerup", "pointercancel"].forEach((sign) => window.addEventListener(sign, done, { once: true })));
    Promise.all([seen, up]).then(() => delete button.dataset.down);
  };
  return (
    <button
      ref={ref}
      type="button"
      aria-label="Sound"
      aria-pressed={on ?? true}
      onPointerEnter={(e) => e.pointerType !== "touch" && sound.tick()} // like the others up there
      onPointerDown={press}
      onClick={() => sound.switch(!on)}
      className={`group pointer-events-auto relative mx-[calc(var(--size)*-.12)] size-(--size) cursor-pointer self-center rounded-full outline-offset-4 outline-current [--size:round(1.44em,1px)] before:absolute before:-inset-3 focus-visible:outline-2 motion-safe:hover:scale-107 motion-safe:data-down:scale-84
        max-md:absolute max-md:top-[calc(var(--u)*258.5-var(--size)/2)] max-md:right-[calc(var(--u)*58+var(--moved))] max-md:mx-0 max-md:[--size:calc(var(--u)*40)] ${open ? "" : "max-md:invisible max-md:opacity-0"}`}
      style={{ transition: `opacity 150ms, visibility 150ms, scale 220ms cubic-bezier(.34, 1.56, .64, 1)` }}
    >
      {on !== null && (
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="block size-full opacity-70 transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-100 starting:opacity-0">
          <path d="M4 9.6h3L11 6.2v11.6l-4-3.4H4z" fill="currentColor" />
          <path d="M15.2 9.3a4 4 0 0 1 0 5.4" {...comes(on, 30)} />
          <path d="M18.1 6.6a8 8 0 0 1 0 10.8" {...comes(on, 80)} />
          <path d="m15.4 9.6 4.8 4.8m0-4.8-4.8 4.8" {...comes(!on, 40)} />
        </svg>
      )}
    </button>
  );
}
