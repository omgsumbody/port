"use client";

import { useEffect, useState, type ReactNode } from "react";
import a from "./analytics.module.css";
import { BirdHead, ChartIcon, DoneIcon, Rainbow } from "./bits";
import m from "./mesh.module.css";

// The page where the finished reviews are counted, and Maven next to it: today it says what to do, one day it does it.

type Bar = [name: string, share: number, says: string, meant?: boolean];
type Tip = { title: string; says: string; chart: string; bars: Bar[] };
type Page = { counts: [string, string][]; tips: Tip[] };

const TEAMS = ["Product", "Design", "Engineering", "Marketing", "Sales", "Support", "Finance"];
export const FINISHED: Bar[] = [94, 90, 86, 78, 47, 44, 38].map((share, i) => [TEAMS[i], share, `${share}%`, share < 50]);
const counted = (counts: Record<string, number>, most: number): Bar[] => TEAMS.map((team) => [team, ((counts[team] ?? 0) / most) * 100, String(counts[team] ?? 0), team in counts]);
const PEOPLE = ["Harshal", "Meera", "Kavya", "Rohan", "Zoya", "Arjun", "Dev"];
const people = (says: string[], shares: number[], meant: string[]): Bar[] => PEOPLE.map((who, i) => [who, shares[i], says[i], meant.includes(who)]);

const COMPANY: Page = {
  counts: [
    ["Reviews finished", "68%"],
    ["With a next step", "81%"],
    ["Average rating", "3.8"],
  ],
  tips: [
    { title: "Three teams are behind", says: "Sales, Support and Finance are under half. Remind their managers before Friday.", chart: "Reviews finished, by team", bars: FINISHED },
    {
      title: "Four top ratings have no example",
      says: "Ask those managers for one before the ratings are final.",
      chart: "Top ratings with no example, by team",
      bars: counted({ Product: 1, Engineering: 2, Sales: 1 }, 4),
    },
    { title: "Nine reviews have no next step", says: "Add one now, so it can go into their next 1:1.", chart: "Reviews with no next step, by team", bars: counted({ Engineering: 4, Marketing: 3, Sales: 2 }, 5) },
  ],
};
const TEAM: Page = {
  counts: [
    ["Reviews finished", "5 of 7"],
    ["With a next step", "4 of 5"],
    ["Average rating", "3.9"],
  ],
  tips: [
    {
      title: "Harshal has no next step yet",
      says: "In his last 1:1 he asked for a bigger launch. Add it to his review.",
      chart: "COIN parts covered, by finished review",
      bars: people(["3 of 4", "4 of 4", "4 of 4", "4 of 4", "4 of 4", "Open", "Open"], [75, 100, 100, 100, 100, 0, 0], ["Harshal"]),
    },
    {
      title: "Meera’s peers rate her higher",
      says: "Your rating is more than a point lower. Read their feedback before you submit.",
      chart: "Gap between your rating and their peers’",
      bars: people(["0.2", "1.3", "0.1", "0.3", "0.2", "Open", "Open"], [10, 65, 5, 15, 10, 0, 0], ["Meera"]),
    },
    {
      title: "Two reviews are paused halfway",
      says: "Arjun’s and Dev’s. You have until Friday to finish them.",
      chart: "Questions answered, by review",
      bars: people(["Done", "Done", "Done", "Done", "Done", "Half", "A quarter"], [100, 100, 100, 100, 100, 50, 25], ["Arjun", "Dev"]),
    },
  ],
};

export const Bars = ({ bars, tag }: { bars: Bar[]; tag?: string }) =>
  bars.map(([name, share, says, meant]) => (
    <p key={name} className={a.bar} data-meant={meant || undefined}>
      <span>{name}</span>
      <i>
        <i style={{ transform: `scaleX(${share / 100})` }} />
      </i>
      <span>
        {tag && meant && <em>{tag}</em>}
        {says}
      </span>
    </p>
  ));

function Counted({ page, at, tag, right, name, children }: { page: Page; at: number; tag?: string; right?: ReactNode; name: string; children: ReactNode }) {
  const { chart, bars } = page.tips[at];
  return (
    <div className={a.page}>
      <div className={a.top}>
        <ChartIcon />
        <strong>Review analytics</strong>
        <span>Annual review</span>
        {right}
      </div>
      <div className={a.counts}>
        {page.counts.map(([what, says]) => (
          <p key={what}>
            <span className={m.small}>{what}</span>
            <strong>{says}</strong>
          </p>
        ))}
      </div>
      <div className={a.chart}>
        <strong>{chart}</strong>
        <Bars bars={bars} tag={tag} />
      </div>
      <div className={a.maven}>
        <div>
          <BirdHead size={20} />
          <strong>{name}</strong>
        </div>
        <Rainbow />
        {children}
      </div>
    </div>
  );
}

/** Maven Recommends: it points at what needs attention, and says what to do next. */
export function Recommends() {
  const [mine, setMine] = useState(false);
  const [at, setAt] = useState(0);
  const page = mine ? TEAM : COMPANY;
  const pick = (to: boolean) => {
    setMine(to);
    setAt(0);
  };
  return (
    <Counted
      page={page}
      at={at}
      name="Maven Recommends"
      right={
        <div role="group" aria-label="Whose reviews" className={a.whose}>
          <button type="button" data-go="company" aria-pressed={!mine} onClick={() => pick(false)}>
            Whole company
          </button>
          <button type="button" data-go="team" aria-pressed={mine} onClick={() => pick(true)}>
            My team
          </button>
        </div>
      }
    >
      <div className={a.tips}>
        {page.tips.map(({ title, says }, i) => (
          <div key={title} data-on={i === at || undefined}>
            <strong>{title}</strong>
            <p>{says}</p>
            <button type="button" className={m.link} data-go={`show-${i}`} aria-pressed={i === at} onClick={() => setAt(i)}>
              {i === at ? "Showing it" : "Show me"}
            </button>
          </div>
        ))}
      </div>
    </Counted>
  );
}

const WISHES = [
  {
    say: "Remind the three late teams, and give them until Friday",
    steps: ["Write to the 14 managers in Sales, Support and Finance", "Move their deadline from Wednesday to Friday"],
    yes: "Send it",
    done: "I wrote to 14 managers. Their new deadline is Friday.",
    tag: "Reminded",
    means: /remind|late|behind|deadline/,
  },
  {
    say: "Get an example for the four top ratings",
    steps: ["Show each manager the review that needs one", "Suggest a fact from the person’s goals"],
    yes: "Ask them",
    done: "I asked four managers. Their examples will show up here.",
    tag: "Asked",
    means: /example|rating/,
  },
  {
    say: "Give every review a next step",
    steps: ["Draft one for the nine reviews that need it", "Send each draft to its manager, who decides if it goes in"],
    yes: "Draft them",
    done: "Nine drafts are with their managers.",
    tag: "Drafted",
    means: /next step/,
  },
];

/** Ask Maven: say what should happen, look at the steps, say yes. */
export function Ask() {
  const [step, setStep] = useState<"ask" | "thinks" | "plan" | "does" | "done">("plan");
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState("");
  const [lost, setLost] = useState(false);
  useEffect(() => {
    if (step !== "thinks" && step !== "does") return;
    const timer = window.setTimeout(() => setStep(step === "thinks" ? "plan" : "done"), 1300);
    return () => window.clearTimeout(timer);
  }, [step]);
  const wish = (i: number) => {
    setAt(i);
    setTyped("");
    setStep("thinks");
  };
  const again = () => setStep("ask");
  const { say, steps, yes, done, tag } = WISHES[at];
  return (
    <Counted page={COMPANY} at={step === "ask" ? 0 : at} tag={step === "done" ? tag : undefined} name="Ask Maven">
      <div className={a.ask} aria-live="polite">
        {step === "ask" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const meant = WISHES.findIndex(({ means }) => means.test(typed.toLowerCase()));
              if (meant >= 0) wish(meant);
              else setLost(typed.trim() !== "");
            }}
          >
            <strong>What do you want done?</strong>
            {WISHES.map((one, i) => (
              <button key={one.say} type="button" className={a.wish} data-go={`wish-${i}`} onClick={() => wish(i)}>
                {one.say}
              </button>
            ))}
            {lost && <p className={a.lost}>This prototype only knows the three above.</p>}
            <div>
              <input
                type="text"
                aria-label="Tell Maven what to do"
                placeholder="Or type it here"
                value={typed}
                onChange={(e) => {
                  setTyped(e.target.value);
                  setLost(false);
                }}
              />
              <button type="submit" className={m.main}>
                Go
              </button>
            </div>
          </form>
        ) : (
          <p className={a.said}>{say}</p>
        )}
        {(step === "thinks" || step === "does") && <p className={m.working}>{step === "does" ? "Doing it…" : "Working out the steps…"}</p>}
        {step === "plan" && (
          <>
            <strong>Here’s what I’ll do</strong>
            <ol>
              {steps.map((one) => (
                <li key={one}>{one}</li>
              ))}
            </ol>
            <div className={a.yes}>
              <button type="button" className={m.main} data-go="yes" onClick={() => setStep("does")}>
                {yes}
              </button>
              <button type="button" className={m.link} onClick={again}>
                Cancel
              </button>
            </div>
            <p className={m.small}>Nothing happens until you say yes.</p>
          </>
        )}
        {step === "done" && (
          <>
            <p className={a.did}>
              <span>
                <DoneIcon size={12} width={3.4} />
              </span>
              {done}
            </p>
            <button type="button" className={m.link} data-go="again" onClick={again}>
              Ask for something else
            </button>
          </>
        )}
      </div>
    </Counted>
  );
}
