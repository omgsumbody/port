"use client";

import { useSyncExternalStore } from "react";
import { OutIcon } from "@/components/case-study/icons";
import { UNITS } from "@/components/home-cube/units";
import s from "./cookies.module.css";
import { count } from "./track";
import { answer, asks, onAnswer } from "./visitor";

/** Asks for a yes to Clarity's cookies, on the pages it records, until they have answered. */
export default function Cookies({ hushed = false }: { /** Something on the page wants all eyes. */ hushed?: boolean }) {
  const asking = useSyncExternalStore(onAnswer, asks, () => false);
  const say = (yes: boolean) => {
    answer(yes);
    count(`/cookies/${yes ? "yes" : "no"}`);
  };

  return (
    <div role="region" aria-label="Cookies" inert={!asking || hushed} data-own="" data-nosnippet="" className={`${UNITS} ${s.cookies}`}>
      <b>Are cookies okay?</b>
      <div>
        <button type="button" onClick={() => say(true)}>
          Yes
        </button>
        <button type="button" onClick={() => say(false)}>
          No
        </button>
      </div>
      <p>
        <a href="https://www.microsoft.com/privacy/privacystatement" target="_blank" rel="noopener noreferrer">
          Microsoft Clarity
          <OutIcon />
        </a>{" "}
        uses them to record your visit, so I can see where people stop reading.
      </p>
    </div>
  );
}
