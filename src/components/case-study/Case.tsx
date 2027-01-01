"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { leave } from "@/components/home-cube/leave";
import { HOME } from "@/components/home-cube/pages";
import { UNITS } from "@/components/home-cube/units";
import Cookies from "@/components/track/Cookies";
import { useReading } from "@/components/track/reading";
import s from "./case.module.css";
import { BackIcon } from "./icons";
import { still, useReached } from "./watch";

const elsewhere = (e: MouseEvent) => e.ctrlKey || e.metaKey || e.shiftKey || e.altKey; // the browser opens it somewhere else

type Name = { id: string; name: string };
/** A long part has headers of its own. They stand under its name as long as you are in it. */
export type Names = Name & { subs?: Name[] };

/** The page around a case study: the way back home, the names of its parts, and the parts themselves. */
export default function Case({ title, parts, children }: { title: string; parts: Names[]; children: ReactNode }) {
  const router = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  const part = useReached(mainRef, "[data-part]", 0.4);
  const sub = useReached(mainRef, "[data-sub]", 0.4);
  const [aim, setAim] = useState<string | null>(null); // the name that was pressed, until the page has got there
  const at = aim ? parts.findIndex(({ id, subs }) => id === aim || subs?.some((one) => one.id === aim)) : part;
  const under = aim ?? parts.flatMap(({ subs = [] }) => subs)[sub]?.id;
  useReading(title, mainRef, parts, aim);

  const back = (e: MouseEvent) => {
    if (elsewhere(e)) return;
    e.preventDefault();
    leave(HOME, router.push, () => {});
  };

  const jump = (e: MouseEvent, id: string) => {
    if (elsewhere(e)) return;
    e.preventDefault();
    const place = document.getElementById(id)!;
    const there = () => {
      window.clearTimeout(late);
      window.removeEventListener("scrollend", there);
      setAim(null);
    };
    const late = window.setTimeout(there, 1500); // where the browser doesn't say so, or is there already
    window.addEventListener("scrollend", there);
    setAim(id);
    window.history.replaceState(null, "", `#${id}`);
    place.focus({ preventScroll: true });
    place.scrollIntoView({ behavior: still() ? "auto" : "smooth" });
  };
  const link = ({ id, name }: Name, here: boolean) => (
    <a key={id} href={`#${id}`} aria-current={here ? "location" : undefined} onClick={(e) => jump(e, id)}>
      {name}
    </a>
  );

  return (
    <div className={`${UNITS} ${s.case}`} data-clarity-unmask="true">
      <Cookies />
      <a href={HOME} className={s.home} aria-label="Back to the home page" onClick={back} onPointerEnter={() => router.prefetch(HOME)}>
        <BackIcon />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="" width={69} height={69} />
      </a>
      <nav aria-label="Parts of this case study" className={s.where}>
        {parts.map(({ subs, ...name }, i) => (
          <div key={name.id}>
            {link(name, i === at)}
            {subs && (
              <div className={s.fold} data-shut={i !== at || undefined}>
                <div inert={i !== at}>
                  <div className={s.under}>{subs.map((one) => link(one, one.id === under))}</div>
                </div>
              </div>
            )}
          </div>
        ))}
      </nav>
      <main ref={mainRef}>{children}</main>
    </div>
  );
}
