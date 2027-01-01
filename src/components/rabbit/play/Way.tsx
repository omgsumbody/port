"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Box, Picks } from "@/components/case-study/pieces";
import { still } from "@/components/case-study/watch";
import r from "../rabbit.module.css";
import { Person, Tag } from "../ui";
import { useOnce } from "./once";

const PLACES = ["Goals", "Reviews", "Feedback", "1:1s", "Insights"];
const STATIONS = ["Pod", "My audit", "Director of design", "Published"];
const CHECKS = ["naming", "token architecture", "variant architecture", "cross dependencies", "areas of effect"];
const [SYNC, IN] = [CHECKS.length + 1, CHECKS.length + 2];

type Way = { used: boolean[]; big: boolean; step: number };
const START: Way = { used: [true, true, false, false, false], big: false, step: 0 };
const count = (used: boolean[]) => used.filter(Boolean).length;
const next = ({ big, step }: Way) => (step === CHECKS.length && !big ? IN : step + 1);

/** A component on its way into Rabbit: three features have to use it, then it is audited, and only an organism goes by the director. */
export default function WayIn() {
  const [way, setWay] = useState(START);
  const { used, big, step } = way;
  const many = count(used);
  const box = useRef<HTMLDivElement>(null);
  const use = useCallback((i: number) => {
    setWay((was) => {
      const now = was.used.map((one, j) => one !== (i === j));
      return { ...was, used: now, step: count(now) < 3 ? 0 : was.step };
    });
  }, []);
  const press = useOnce(box, use, 2);

  useEffect(() => {
    if (many < 3 || step === IN) return;
    const wait = setTimeout(() => setWay((was) => ({ ...was, step: still() ? IN : next(was) })), step === 0 ? 700 : step === SYNC ? 1500 : 680);
    return () => clearTimeout(wait);
  }, [many, step, big]);

  const at = step === 0 ? 0 : step < SYNC ? 1 : step === SYNC ? 2 : 3;
  const say =
    many < 3
      ? ["No feature uses it yet. It takes three", "One feature uses it. It takes three", "Two features use it. Put it into a third"][many]
      : step === 0
        ? `${["Three", "Four", "Five"][many - 3]} features use it, so it comes to me`
        : step < SYNC
          ? `I audit its ${CHECKS[step - 1]}`
          : step === SYNC
            ? "An organism, so a final sync with the director of design"
            : big
              ? "Published to the library, for every screen to use"
              : "Published. An atom needs no final sync";
  return (
    <Box height={286} say={say} right={<Picks names={["Atom", "Organism"]} at={big ? 1 : 0} onPick={(i) => setWay({ ...way, big: i === 1, step: 0 })} />}>
      <div ref={box} className={r.way} data-own="">
        <div className={r.places} role="group" aria-label="Which features use the component">
          {PLACES.map((name, i) => (
            <button key={name} type="button" aria-pressed={used[i]} onClick={() => press(i)}>
              <span>
                <span className={r.bar} style={{ width: `${[52, 66, 44, 60, 50][i]}%` }} />
                <span className={r.bar} style={{ width: `${[84, 58, 76, 40, 88][i]}%` }} />
                <i data-big={big || undefined} />
              </span>
              {name}
            </button>
          ))}
        </div>
        <div className={r.stations}>
          {STATIONS.map((name, i) => (
            <span key={name} data-skip={(i === 2 && !big) || undefined}>
              <b>{i === 1 && CHECKS.map((check, c) => <i key={check} data-on={step > c || undefined} />)}</b>
              {name}
            </span>
          ))}
          <span className={r.travels} style={{ "--at": at } as CSSProperties}>
            {big ? (
              <span className={r.bigPart}>
                <Person size={15} />
                <span className={r.bar} />
                <span className={r.state} />
              </span>
            ) : (
              <Tag ink="#1A5724" paper="#BFE8C6">
                Completed
              </Tag>
            )}
          </span>
        </div>
      </div>
    </Box>
  );
}
