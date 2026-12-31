"use client";

import { useEffect, useState, type ReactNode } from "react";
import s from "./case.module.css";
import { StarIcon } from "./icons";
import { cx, Text } from "./pieces";
import { still } from "./watch";

const LETTER = 14; // milliseconds

/** Types a text as long as it is on. */
export function useTyped(text: string, on: boolean, letter = LETTER) {
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (!on) return;
    const from = performance.now();
    let frame = requestAnimationFrame(function type(now) {
      const letters = still() ? text.length : Math.min(text.length, Math.max(0, Math.floor((now - from) / letter)));
      setTyped(letters);
      if (letters < text.length) frame = requestAnimationFrame(type);
    });
    return () => cancelAnimationFrame(frame);
  }, [text, on, letter]);
  return { typed: text.slice(0, typed), typing: on && typed < text.length };
}

type Props = {
  title: string;
  /** It is the name of the page, */
  first?: boolean;
  /** or stands under the heading of a part. */
  sub?: boolean;
  /** A small line under it that stays. */
  note?: string;
  short: string;
  children: ReactNode;
};

/** A heading with Summarize at its right end. Pressed, the text under it folds away and a short one types itself in its place. */
export default function Summarize({ title, first, sub, note, short, children }: Props) {
  const [brief, setBrief] = useState(false);
  const { typed, typing } = useTyped(short, brief);
  const Head = first ? "h1" : sub ? "h3" : "h2";
  return (
    <div>
      <div className={s.title}>
        <Head>{title}</Head>
        <button type="button" className={s.tool} data-does="summarize" aria-pressed={brief} onClick={() => setBrief(!brief)}>
          <StarIcon />
          <span className="min-w-[5.35em] text-left">{brief ? "Elaborate" : "Summarize"}</span>
        </button>
      </div>
      {note && <p className={cx(s.small, s.note)}>{note}</p>}
      <div className={s.fold} data-shut={brief || undefined}>
        <div inert={brief}>
          <Text>{children}</Text>
        </div>
      </div>
      <div className={s.fold} data-shut={!brief || undefined}>
        <div aria-live="polite">
          <p className={s.hidden}>{short}</p>
          <p aria-hidden="true" className={s.typed}>
            {typed}
            {typing && <span className={s.caret}>|</span>}
          </p>
        </div>
      </div>
    </div>
  );
}
