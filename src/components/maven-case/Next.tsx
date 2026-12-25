"use client";

import { useState } from "react";
import s from "@/components/case-study/case.module.css";
import { OutIcon } from "@/components/case-study/icons";
import { Drawn, Part, Sub, Table } from "@/components/case-study/pieces";
import Loop from "./drawings/Loop";
import { Ask } from "./mesh/Analytics";
import Playable from "./mesh/Playable";
import { asking } from "./mesh/tours";

export const NEXT = [
  { id: "easier", name: "First, find out if it got easier" },
  { id: "say-it", name: "Then, let people just say it" },
];

function AskDemo() {
  const [round, setRound] = useState(0);
  return (
    <Playable label="The page with all finished reviews, where you can ask Maven to do something" tour={asking} reset={() => setRound((n) => n + 1)}>
      {() => <Ask key={round} />}
    </Playable>
  );
}

export default function NextPart() {
  return (
    <Part id="next">
      <h2 className="sr-only">Things to look forward to</h2>
      <Sub id={NEXT[0].id}>
        <Drawn say="The first step is the one we never measured" label="The same loop of five steps. The first one, making it easier to write reviews, is still empty.">
          <Loop open={0} was={[1, 2, 3, 4]} />
        </Drawn>
        <div>
          <h3>{NEXT[0].name}</h3>
          <p>The demo ended with what comes next, so I’ll end the same way.</p>
        </div>
        <p>
          The goals were easier, faster and better. We measured faster and better, but never easier. So I’d start there, with three parts of HEART,
          Google’s framework for how well a product works for people.
        </p>
        <Table
          gap="two"
          heads={["What", "The question", "How I’d measure it"]}
          rows={[
            ["Adoption", "Do managers open Maven?", "How many press Improve with Maven on their first review."],
            ["Task success", "Can they finish a review in one go?", "How many reviews get paused halfway. Before Maven, it was 64%."],
            ["Happiness", "Did it feel easy?", "One question after every review: how hard was that?"],
          ]}
        />
      </Sub>
      <Sub id={NEXT[1].id}>
        <AskDemo />
        <div>
          <h3>{NEXT[1].name}</h3>
          <p>
            Today buyers get a huge analytics page, and Maven tells them do this, look at that. They still have to do the work. I want a system that
            does it when they ask. The rule stays the same: Maven shows the steps first, and a person says yes.
          </p>
        </div>
        <p>
          <b>Try it.</b> Press Send it. Then ask for something else.
        </p>
        <p className={s.two}>Maven started as two buttons. The next version might not need any.</p>
        <p>
          <a className={s.act} href="https://www.linkedin.com/in/harshapeddinti/" target="_blank" rel="noopener noreferrer">
            I did. Will you?
            <OutIcon />
          </a>
        </p>
      </Sub>
    </Part>
  );
}
