"use client";

import { useState, type ReactNode } from "react";
import s from "@/components/case-study/case.module.css";
import { Part, Picks, Sub } from "@/components/case-study/pieces";
import c from "./maven.module.css";
import { Recommends } from "./mesh/Analytics";
import type { Tour } from "./mesh/hand";
import Playable from "./mesh/Playable";
import { createReview, type Outcome, type Review, type Start } from "./mesh/review";
import ReviewScreen from "./mesh/ReviewScreen";
import { BETTER, ROUGH } from "./mesh/sample";
import { checking, recommending, rephrasing, suggesting, toning } from "./mesh/tours";

type DemoProps = { start: Start; label: string; tour: (review: Review) => Tour; more?: (review: Review) => ReactNode };
function Demo({ start, label, tour, more }: DemoProps) {
  const [review] = useState(() => createReview(start));
  return (
    <Playable label={label} tour={tour(review)} reset={review.reset} more={more?.(review)}>
      {(theirs) => <ReviewScreen review={review} theirs={theirs} />}
    </Playable>
  );
}

const Fill = ({ name, onPress }: { name: string; onPress: () => void }) => (
  <button type="button" className={s.tool} onClick={onPress}>
    {name}
  </button>
);

const OUTCOMES: Outcome[] = ["works", "fails", "slow"];
function Next({ review }: { review: Review }) {
  const [at, setAt] = useState(0);
  return (
    <span className={c.next}>
      Maven’s next answer
      <Picks
        names={["Works", "Fails", "Takes too long"]}
        at={at}
        onPick={(i) => {
          setAt(i);
          review.next(OUTCOMES[i]);
        }}
      />
    </span>
  );
}

function Counts() {
  const [round, setRound] = useState(0);
  return (
    <Playable label="The page with all finished reviews, and Maven Recommends next to it" tour={recommending} reset={() => setRound((n) => n + 1)}>
      {() => <Recommends key={round} />}
    </Playable>
  );
}

type FlowProps = { id: string; name: string; demo: ReactNode; tries: string; children: ReactNode };
const Flow = ({ id, name, demo, tries, children }: FlowProps) => (
  <Sub id={id}>
    {demo}
    <div>
      <h3>{name}</h3>
      <p>{children}</p>
    </div>
    <p>
      <b>Try it.</b> {tries}
    </p>
  </Sub>
);

export const FLOWS = [
  { id: "maven-suggests", name: "Maven Suggests" },
  { id: "coin-framework", name: "COIN framework" },
  { id: "rephrase", name: "Rephrase" },
  { id: "change-tone", name: "Change tone" },
  { id: "maven-recommends", name: "Maven Recommends" },
];

export default function FlowsPart() {
  return (
    <Part id="flows">
      <h2 className="sr-only">Playable flows</h2>
      <Flow
        {...FLOWS[0]}
        tries="Type a few words, or press Type a review. Then press Improve with Maven."
        demo={
          <Demo
            start="suggests"
            label="An empty review of Harshal, with Maven Suggests next to it"
            tour={suggesting}
            more={(review) => <Fill name="Type a review" onPress={() => !review.now().open && review.write("comments", ROUGH)} />}
          />
        }
      >
        It helps managers remember what the person did, and write the first line. Before they type anything, Maven shows what Mesh already knows.
        Each note says where it comes from, and can be copied.
      </Flow>
      <Flow
        {...FLOWS[1]}
        tries="Copy a suggestion into your draft, or press Add what’s missing. Then press Analyze."
        demo={
          <Demo
            start="coin"
            label="Maven, with the four parts of a good review checked"
            tour={checking}
            more={(review) => (
              <Fill
                name="Add what’s missing"
                onPress={() => {
                  if (!review.now().open) review.open();
                  if (review.now().working === null) review.write("draft", BETTER);
                }}
              />
            )}
          />
        }
      >
        It helps them say something specific, and say what should happen next. Maven checks for four things: context, observation, impact and next
        steps. If one is missing, it suggests facts to write about.
      </Flow>
      <Flow
        {...FLOWS[2]}
        tries="Copy a few words into your draft and press Use This. Then press Undo."
        demo={<Demo start="rephrase" label="Maven, with a reworded draft next to the manager’s own" tour={rephrasing} more={(review) => <Next review={review} />} />}
      >
        It helps them find the right words. Maven rewords the draft and marks what’s new. The manager takes the words they like, and leaves the
        rest.
      </Flow>
      <Flow {...FLOWS[3]} tries="Move the slider and press Apply." demo={<Demo start="tone" label="Maven, with the slider for the tone open" tour={toning} />}>
        It helps them find the right tone. The same review, more direct or more diplomatic. It always starts at neutral, which is the manager’s own
        tone.
      </Flow>
      <Flow {...FLOWS[4]} tries="Press Show me on any card. Then switch to My team." demo={<Counts />}>
        It helps once the reviews are in. It sits on the analytics page, for managers and buyers. Maven points at what needs attention, and says
        what to do next.
      </Flow>
    </Part>
  );
}
