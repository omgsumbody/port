"use client";

import { useState } from "react";
import s from "@/components/case-study/case.module.css";
import { cx, Facts, Part, Text } from "@/components/case-study/pieces";
import Summarize from "@/components/case-study/Summarize";
import Led from "./Led";
import c from "./maven.module.css";
import { Recommends } from "./mesh/Analytics";
import { Bird, CoinLine } from "./mesh/bits";
import m from "./mesh/mesh.module.css";
import Piece from "./mesh/Piece";
import Playable, { Screen } from "./mesh/Playable";
import { createReview } from "./mesh/review";
import ReviewScreen from "./mesh/ReviewScreen";
import { FIRST } from "./mesh/sample";
import { everything } from "./mesh/tours";

function Opening() {
  const [review] = useState(() => createReview("coin"));
  return (
    <Playable label="A review of Harshal, with Maven open inside the question" say="Playable prototype" tour={everything(review)} reset={review.reset}>
      {(theirs) => <ReviewScreen review={review} theirs={theirs} />}
    </Playable>
  );
}

/** Three weeks and two months, one next to the other, with what was built in them. */
const Time = () => (
  <span className={c.time}>
    <span className={s.small}>
      Rephrase
      <br />
      Change tone
    </span>
    <span className={s.small}>
      COIN framework
      <br />
      Maven Suggests
      <br />
      Maven Recommends
    </span>
  </span>
);

function Moments() {
  const [form] = useState(() => createReview("suggests", { comments: FIRST, met: true, nudge: "asked" }));
  const [open] = useState(() => createReview("rephrase", { popover: true, tone: 3 }));
  return (
    <Led
      name="Maven at three moments of a review"
      height={529}
      gap="four"
      slides={[
        {
          show: (
            <Screen>
              <ReviewScreen review={form} />
            </Screen>
          ),
          say: "The review form",
          title: "While they write.",
          text: "Maven Suggests sits next to the question. It shows what Mesh already knows about the person.",
        },
        {
          show: (
            <Screen>
              <ReviewScreen review={open} />
            </Screen>
          ),
          say: "Maven, open inside the question",
          title: "When they want it better.",
          text: "Maven opens inside the question. It checks what’s missing, rewords the draft, or changes the tone.",
        },
        {
          show: (
            <Screen>
              <Recommends />
            </Screen>
          ),
          say: "The analytics page",
          title: "Once the reviews are in.",
          text: "Maven Recommends sits with the analytics. It tells managers and buyers what to do next.",
        },
      ]}
      around={(points) => (
        <Text>
          <h2>What Maven does</h2>
          <p className={s.none}>It shows up at three moments of a review.</p>
          {points}
        </Text>
      )}
    />
  );
}

const MENU = [
  ["Home", "M4 11 12 4l8 7v9h-5v-6H9v6H4z"],
  ["Performance", "M4 13a8 8 0 1 0 16 0 8 8 0 0 0-16 0Zm8 0 3-4M12 2v3"],
  ["Engagement", "M12 20s-8-5-8-11a4.4 4.4 0 0 1 8-2.5A4.4 4.4 0 0 1 20 9c0 6-8 11-8 11z"],
  ["Coaching", "M4 5h16v11h-8l-4 4v-4H4z"],
];

const Decisions = () => (
  <Led
    name="The five decisions"
    height={360}
    gap="four"
    slides={[
      {
        show: (
          <Piece by={1.7}>
            <div className={c.menu}>
              {MENU.map(([name, d], i) => (
                <span key={name} data-on={i === 1 || undefined}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d={d} />
                  </svg>
                  {name}
                </span>
              ))}
            </div>
          </Piece>
        ),
        say: "Mesh’s own menu, with reviews open",
        title: "Put the co-pilot in reviews.",
        text: "Reviews are the selling point. They’re why companies buy Mesh.",
      },
      {
        show: (
          <Piece by={1.55}>
            <div className={c.answer}>
              <strong>Well done, your draft is perfect!</strong>
              {[0, 1, 2, 3].map((at) => (
                <CoinLine key={at} at={at} there />
              ))}
            </div>
          </Piece>
        ),
        say: "A review that has all four parts",
        title: "Aim for saved time and better reviews.",
        text: "That saves the buyer money, so it helps sell Mesh.",
      },
      {
        show: (
          <Piece by={1.7}>
            <div className={c.actions}>
              <span className={m.link}>Change Tone</span>
              <span className={m.link}>Rephrase</span>
              <span className={m.link} style={{ color: "var(--pale)" }}>
                Analyze
              </span>
              <span className={m.main}>Use This</span>
            </div>
          </Piece>
        ),
        say: "The two that worked in the demo",
        title: "Show two features that work, and three ideas.",
        text: "Engineering could finish two in three weeks.",
      },
      {
        show: (
          <Piece by={1.55}>
            <div className={c.sheet}>
              <p className={c.field}>This quarter, Harshal led the onboarding project and kept the team moving.</p>
              <p>
                Your draft is in the review. <strong style={{ color: "var(--blue)" }}>Undo</strong>
              </p>
            </div>
          </Piece>
        ),
        say: "The draft is in, with Undo beside it",
        title: "Leave every word to the manager.",
        text: "A review can decide someone’s pay, and it has the manager’s name on it.",
      },
      {
        show: (
          <Piece by={1.5}>
            <div className={c.sheet}>
              <div className={c.field} style={{ height: 148 }}>
                {FIRST}
                <span className={cx(m.corner, m.bird)}>
                  <Bird />
                  Improve with Maven
                </span>
              </div>
            </div>
          </Piece>
        ),
        say: "The button sits in the question’s corner",
        title: "Open Maven inside the question.",
        text: "The page was already full. There was no room for one more panel.",
      },
    ]}
    around={(points) => (
      <Summarize
        title="The five decisions that mattered"
        short="Put the co-pilot in reviews, because that’s what companies buy. Save time, make reviews better, and leave every word to the manager."
      >
        <div className={s.below}>{points}</div>
      </Summarize>
    )}
  />
);

export default function SummaryPart() {
  return (
    <Part id="summary">
      <Opening />
      <Summarize
        first
        title="Maven, an AI co-pilot for performance reviews"
        short="Maven is an AI co-pilot that helps managers write better reviews in less time. Two features were ready for investors in three weeks, and all five were in the product two months later."
      >
        <p>
          Companies buy Mesh.ai to run their performance reviews. Leadership wanted an AI co-pilot inside it, and a demo for investors in three
          weeks. I designed Maven. It helps managers write better reviews in less time, and every word stays their choice.
        </p>
        <p>We showed two features that worked, and three ideas for what came next. Two months later, all five were in the product.</p>
      </Summarize>
      <Facts
        numbers
        gap="two"
        rows={[
          ["60%", "less time on each review"],
          ["215%", "better feedback"],
          ["$5,000", "saved per manager, at most"],
        ]}
      />
      <p className={cx(s.small, c.source)}>Mesh.ai published these results for its customer DANA.</p>
      <Facts
        gap="two"
        rows={[
          ["My role", "Lead Product Designer, and the only designer"],
          ["The team", "One product lead, six engineers and the ML team"],
          ["I also worked with", "Leadership, sales and customer success"],
          ["Who uses it", "Managers, and the companies that buy Mesh"],
          [
            "The time",
            <>
              Three weeks to the demo, two months for the rest
              <Time />
            </>,
          ],
        ]}
      />
      <Moments />
      <Decisions />
    </Part>
  );
}
