"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "@/components/case-study/case.module.css";
import { Box, cx, Drawn, Facts, List, p, Part, q, Sub, Table, Text } from "@/components/case-study/pieces";
import Row from "@/components/case-study/Row";
import Scene from "@/components/case-study/Scene";
import Summarize from "@/components/case-study/Summarize";
import { still, useAfter, useBeat, useSeen } from "@/components/case-study/watch";
import Loop from "./drawings/Loop";
import People from "./drawings/People";
import Places from "./drawings/Places";
import Plan from "./drawings/Plan";
import Recording from "./drawings/Recording";
import Squares from "./drawings/Squares";
import c from "./maven.module.css";
import { Facts as Suggested } from "./mesh/bits";
import m from "./mesh/mesh.module.css";
import { HALF, small, Titled } from "./half";
import Piece from "./mesh/Piece";
import { Ai, Answer, Behind, Between, Finished, Layout, Meet, Notes, Panel, Parts, Reasons, Tone, Tools } from "./mesh/pieces";
import { COIN, ROUGH, rephrased } from "./mesh/sample";

export const STORY = [
  { id: "the-ask", name: "The ask" },
  { id: "stuck", name: "Where managers got stuck" },
  { id: "costing", name: "What it was costing" },
  { id: "concluded", name: "What I concluded" },
  { id: "three-weeks", name: "What we could build in three weeks" },
  { id: "maven-helps", name: "Maven helps, the manager decides" },
  { id: "designed", name: "How I designed it" },
  { id: "first-test", name: "What the first test taught me" },
  { id: "demo", name: "The demo" },
  { id: "coin", name: "The COIN framework" },
  { id: "before-after", name: "Maven Suggests and Maven Recommends" },
  { id: "changed", name: "What it changed" },
  { id: "two-buttons", name: "I came back with two buttons" },
];
const id = (i: number) => STORY[i].id;
const Head = ({ at, children }: { at: number; children?: ReactNode }) => (
  <div>
    <h3>{STORY[at].name}</h3>
    {children}
  </div>
);
/** What a point says: its bold beginning on a line of its own, then the rest. */
const Point = ({ name, children }: { name: string; children: ReactNode }) => (
  <>
    <p>
      <b>{name}</b>
      <br />
      {children}
    </p>
  </>
);

const Ask = () => (
  <Sub id={id(0)}>
    <Scene
      label="The five people I asked, and what each of them said"
      show={(at) => <People at={at} />}
      near
      points={[
        ["Leadership", "Investors will see it live, so it has to work on the day."],
        ["Sales", "Reviews are the selling point. They’re why companies buy Mesh."],
        ["Customer success", "Managers put reviews off, and HR sends the vague ones back."],
        ["ML team", "Rewording text already works well. Saying something new about a person needs more data."],
        ["Product lead", "Find out what it should fix first. Then I’ll write the PRD."],
      ].map(([who, said]) => (
        <Point key={who} name={who}>
          {said}
        </Point>
      ))}
      around={(points) => (
        <Text>
          <Head at={0}>
            <p>Leadership wanted an AI co-pilot inside Mesh. They wanted to show it to investors in three weeks.</p>
          </Head>
          <p>
            That was the whole ask. It didn’t say where the co-pilot should go, or what it should fix. So in the first days I asked leadership, the
            ML team, sales, customer success and the product lead what the demo had to prove.
          </p>
          <div className={s.two}>{points}</div>
          <p className={s.two}>Sales gave me the first answer. If reviews are what companies buy, the co-pilot belongs in reviews.</p>
        </Text>
      )}
    />
  </Sub>
);

const STUCK = [
  ["Remembering what the person did", "They kept leaving the page to look things up.", "64%", "of reviews were paused halfway"],
  ["Writing the first line", "They typed a line, deleted it, and typed it again.", "45 min", "spent on one review, roughly"],
  ["Saying something specific", "They wrote “good work overall” and moved on.", "38%", "of reviews were three sentences or shorter"],
  ["Finding the right words", "They reworded the same sentence, mostly the critical ones.", "3.6", "edits on each question, on average"],
  ["Saying what should happen next", "They stopped after saying what went well.", "74%", "of reviews had no next step"],
];
const Stuck = () => (
  <Sub id={id(1)}>
    <Scene
      label="What managers did in the recordings"
      show={(at) => (
        <>
          <Recording at={at} />
          <p className={cx(s.small, c.under)}>In the recordings</p>
        </>
      )}
      points={STUCK.map(([name, did, number, counts]) => (
        <div key={name}>
          <Point name={name}>{did}</Point>
          <p className={c.half}>
            <b>{number}</b> {counts}
          </p>
        </div>
      ))}
      around={(points) => (
        <Text>
          <Head at={1}>
            <p>
              Next, I looked at what makes a review hard to write. I started with Mixpanel, which records what people do in the product. It showed me
              where managers got stuck, but not why.
            </p>
          </Head>
          <p>
            So I watched 20 Hotjar recordings of managers writing their annual reviews. I tagged what they did, then grouped the tags (affinity
            mapping). They kept getting stuck in the same five places.
          </p>
          <div className={s.two}>{points}</div>
        </Text>
      )}
    />
  </Sub>
);

function Hours() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref, 0.5);
  return (
    <Drawn say="One square is one hour of a manager’s year." label="133 squares, one for each hour">
      <div ref={ref}>
        <Squares dark={seen ? 133 : 0} />
      </div>
    </Drawn>
  );
}
const Costing = () => (
  <Sub id={id(2)}>
    <Hours />
    <Head at={2}>
      <p>
        Then I looked at what all of this cost. One review took about 45 minutes to write, and writing was only one part. Managers also had to look
        things up, write in more than one review period a year, and redo the reviews that HR sent back.
      </p>
    </Head>
    <p>For a manager with ten people, it added up to about 133 hours a year.</p>
    <Facts
      numbers
      gap="two"
      rows={[
        ["$8,300", "a year for each manager, at $62.50 an hour"],
        ["$4.2 million", "a year in a company with 500 managers"],
      ]}
    />
    <p className={cx(s.small, c.source)}>The hours and the dollars are estimates. They use an average manager salary of $125,000.</p>
    <p className={s.two}>That was the discovery. Companies were losing thousands of dollars on every manager, just to get reviews written.</p>
  </Sub>
);

// Word for word, and which of the boxes each line is about.
const PROMPT: [string, number[], number[]][] = [
  ["ask was increase revenue through this co-pilot", [], []],
  ["> how = sell the product more", [], []],
  ["> how = save money to the company buying this", [], []],
  ["> how = make giving reviews easy , spend less time on giving reviews, increase the quality of reviews .", [0, 1, 3], []],
  ["if we build an co-pilot and loop all these into a self improving loop. like if we design something for increasing the quality of reviews", [3], [0, 1]],
  ["> that will make the ai drafting easy", [4], [0, 1, 3]],
  ["> which will in turn make giving the reviews easy", [0], [1, 3, 4]],
  ["> which will reduce the time on giving reviews", [1], [0, 3, 4]],
  ["> which decrease the time spent on entire review period and helps allocate those saved hours more efficiently.", [2], [0, 1, 3, 4]],
];
const ROUND = [1500, 1500, 1500, 1500, 1500] as const;
function Turning({ at }: { at: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref);
  const last = at === PROMPT.length - 1;
  const settled = useAfter(at, 1600, last);
  const beat = useBeat(ROUND, last && settled && seen);
  const [, on, was] = PROMPT[at];
  return (
    <div ref={ref}>
      <Loop on={last && settled && !still() ? [(2 + beat) % 5] : on} was={last ? [0, 1, 2, 3, 4] : was} ways={at > 3} />
    </div>
  );
}
const Concluded = () => (
  <Sub id={id(3)}>
    <Scene
      label="A loop of five steps. Each one makes the next one easier, and the last one leads back to the first."
      show={(at) => <Turning at={at} />}
      near
      points={PROMPT.map(([line]) => (
        <p key={line}>{line}</p>
      ))}
      around={(points) => (
        <Text>
          <Head at={3}>
            <p>The ask was an AI co-pilot, and I made it tangible to revenue. This is how, in my own words:</p>
          </Head>
          {points}
          <p className={s.two}>
            The loop starts with making reviews easier to write. Every review period makes the next one easier. After these were decided, the
            product lead wrote the PRD.
          </p>
        </Text>
      )}
    />
  </Sub>
);

const FEATURES = [
  ["Rephrase", "Finding the right words", "Only the words in the box", "In the demo"],
  ["Change tone", "Finding the right words", "Only the words in the box", "In the demo"],
  ["COIN framework", "Saying something specific, and what should happen next", "Goals, OKRs, competencies and 1:1s", "After the demo"],
  ["Maven Suggests", "Remembering what the person did, and writing the first line", "Goals, past reviews, peer feedback, competencies and 1:1s", "After the demo"],
  ["Maven Recommends", "Knowing what to do once the reviews are in", "All the finished reviews", "Last"],
];
const Weeks = () => (
  <Sub id={id(4)}>
    <Scene
      label="Five features on a line of time: two before the demo, three in the two months after it"
      show={(at) => <Plan at={at} />}
      near
      points={FEATURES.map(([name, helps, needs, when]) => (
        <div key={name}>
          <p>
            <b>{name}</b>
          </p>
          <Facts
            rows={[
              ["What it helps with", helps],
              ["What it needs", needs],
              ["When", when],
            ]}
          />
        </div>
      ))}
      around={(points) => (
        <Text>
          <Head at={4}>
            <p>
              The five places gave us four features. The buyers gave us the fifth, Maven Recommends. Once reviews were in, they had a huge analytics
              page, and nothing that told them what to do next. When we planned the roadmap, engineering told me they could finish two of the five in
              three weeks.
            </p>
          </Head>
          <div className={s.two}>{points}</div>
          <p className={s.two}>
            The first two only reword what the manager already wrote, and the ML team had said that works well. The other three say something new
            about a person, so they have to be right. That takes more data and more time.
          </p>
          <p>
            So I took a deal to the product leaders and the C-suite. We ship the part we can really build, and show the rest as concepts. It was a
            demo for investors, so revenue mattered most, and two features that work would do more for that than five that break. They agreed.
          </p>
          <Facts
            gap="two"
            numbers
            rows={[
              ["3 weeks", "Rephrase and Change tone, then the demo"],
              ["2 months", "The COIN framework and Maven Suggests, then Maven Recommends"],
            ]}
          />
        </Text>
      )}
    />
  </Sub>
);

const RULES = [
  {
    guide: "Help people when they’re responsible for the result (PAIR)",
    does: "It writes next to the draft. It never picks a rating, and never submits a review.",
    show: <Layout rows={[[["Maven", 1], ["Your draft", 1.3]]]} />,
  },
  { guide: "Say what the AI can do (HAX)", does: "A small popup names the three things Maven does. It shows once.", show: <Meet /> },
  { guide: "Say why the AI said it (HAX)", does: "Every suggestion names its source: a goal, a KPI or a 1:1.", show: <Suggested facts={[...COIN[2].facts.slice(0, 2), COIN[3].facts[1]]} /> },
  {
    guide: "Make it easy to fix (HAX)",
    does: "Everything can be edited, and Use This has an undo.",
    show: (
      <div className={c.pile}>
        <div className={c.sheet}>Harshal led the onboarding project this quarter and kept the team moving.</div>
        <p>
          Your draft is in the review. <strong style={{ color: "var(--blue)" }}>Undo</strong>
        </p>
      </div>
    ),
  },
  { guide: "Ask for feedback you can use (HAX)", does: "A thumbs down asks what was wrong.", show: <div className={m.answer}><Reasons /></div> },
];
const Helps = () => (
  <Sub id={id(5)}>
    <Scene
      label="What each rule looks like in Maven"
      show={(at) => (
        <div className={cx(s.tile, s.box)} style={{ height: p(196) }}>
          {RULES.map(({ guide, show }, i) => (
            <div key={guide} className={c.one} data-on={i === at || undefined}>
              <Piece wide={300} by={1.1}>
                {show}
              </Piece>
            </div>
          ))}
        </div>
      )}
      near
      points={RULES.map(({ guide, does }) => (
        <Point key={guide} name={guide}>
          {does}
        </Point>
      ))}
      around={(points) => (
        <Text>
          <Head at={5}>
            <p>
              Before I drew anything, I read two guides on designing with AI: Google’s PAIR guidebook and Microsoft’s HAX guidelines. I turned PAIR
              into a knowledge base we could look things up in.
            </p>
          </Head>
          <p>
            PAIR asks if the AI should do the job for people (automate), or help them do it (augment). It says to help when a person is responsible
            for the result and mistakes are serious. A review is exactly that.
          </p>
          <p>So everything in Maven follows one rule. It helps, and the manager decides.</p>
          <div className={s.two}>{points}</div>
        </Text>
      )}
    />
  </Sub>
);

const Designed = () => (
  <Sub id={id(6)}>
    <Scene
      label="Three places for Maven, the sketches that stayed, four versions side by side, and one set of rules"
      show={(at) => <Places at={at} />}
      near
      points={[
        ["Low-fi sketches", "I drew three places for Maven: inside the question, under it, and beside it."],
        ["Feasibility with engineering", "We went through every sketch together, and dropped what we couldn’t build in three weeks."],
        ["Every version, shown to the C-suite", "I showed all the prototypes side by side, with what was good and bad about each one."],
        ["One design language", "We settled on one set of rules, so every feature after that would feel like one product."],
      ].map(([name, says]) => (
        <Point key={name} name={name}>
          {says}
        </Point>
      ))}
      around={(points) => (
        <Text>
          <Head at={6}>
            <p>
              The review form was already full. It had the goal, the rating and the question, and Maven Suggests needed a place too. So the first
              thing to work out was where Maven could go.
            </p>
          </Head>
          <div className={s.two}>{points}</div>
        </Text>
      )}
    />
    <Row
      name="The design language we settled on"
      each={HALF}
      tall={240}
      gap="four"
      slides={[
        {
          show: small(240, 1.05, <Layout rows={[[["Maven", 1], ["Your draft", 1.3]]]} />),
          say: "The design language we settled on",
          words: <Titled title="Maven opens inside the question">There’s no new page and no extra panel. Maven’s words are on the left, the manager’s are on the right.</Titled>,
        },
        {
          show: small(240, 1.05, <Ai />),
          say: "Its colours",
          words: <Titled title="Rainbow colours mean AI">Everything else looks like normal Mesh, so people always know who wrote what.</Titled>,
        },
        {
          show: small(240, 1.05, <Tools />),
          say: "Its buttons",
          words: <Titled title="Quiet tools, and one real button">The writing is the main thing on the screen. Only the last step, Use This, looks like a button.</Titled>,
        },
      ]}
    />
  </Sub>
);

const TOOK = ["weekly reviews", "quickly and clearly"];
const marked = (text: string, flies?: boolean) =>
  text.split(new RegExp(`(${TOOK.join("|")})`)).map((part, i) =>
    TOOK.includes(part) ? (
      <span key={i} className={c.took} data-flies={flies ? part : undefined} data-from={flies ? undefined : part}>
        {part}
      </span>
    ) : (
      part
    ),
  );
/** Maven's answer and the review that came of it. The few words that were taken go over, once. */
function Test() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useSeen(ref, 0.6);
  const flown = useRef(false);
  useEffect(() => {
    if (!seen || flown.current || still()) return;
    flown.current = true;
    for (const [i, part] of TOOK.entries()) {
      const [from, to] = ["from", "flies"].map((is) => ref.current!.querySelector<HTMLElement>(`[data-${is}="${part}"]`)!);
      const [a, b] = [from.getBoundingClientRect(), to.getBoundingClientRect()];
      const scale = b.width / parseFloat(getComputedStyle(to).width);
      to.animate([{ transform: `translate(${(a.left - b.left) / scale}px, ${(a.top - b.top) / scale}px)` }, { transform: "none" }], {
        duration: 1100,
        delay: 500 + i * 700,
        fill: "backwards",
        easing: "cubic-bezier(.32,.72,0,1)",
      });
    }
  }, [seen]);
  return (
    <figure>
      <div ref={ref} className={cx(s.tile, c.halves)} style={{ height: q(300) }}>
        <Piece by={1.08}>
          <Panel ring>
            <strong>Here is your draft</strong>
            <p>{marked(rephrased(ROUGH, 0))}</p>
          </Panel>
        </Piece>
        <Piece by={1.08}>
          <div className={c.sheet}>
            <p>
              {marked("Harshal took over onboarding when nobody owned it. His weekly reviews got design and engineering to agree quickly and clearly. I trust him with bigger projects now.", true)}
            </p>
          </div>
        </Piece>
      </div>
      <figcaption className={cx(s.small, c.halves, c.labels)}>
        <span>What they took from Maven</span>
        <span>The manager’s review, and what they wrote</span>
      </figcaption>
    </figure>
  );
}
const FirstTest = () => (
  <Sub id={id(7)}>
    <Test />
    <Summarize
      sub
      title={STORY[7].name}
      short="Managers from other teams wrote real reviews with the first version. They took a few words from Maven and wrote the rest themselves. So Maven never changes a review by itself, and the manager decides."
    >
      <p>
        Before the demo, managers from other teams at Mesh wrote real reviews with the first version. I wanted to see how much of Maven’s writing they
        would use.
      </p>
      <p>Almost nobody copied a whole sentence. They took a few words, and wrote the rest themselves.</p>
      <div>
        <p>
          <b>What we did about it</b>
        </p>
        <List
          items={[
            "Copy is the only way Maven’s words get into a review.",
            "The tone always starts at neutral, which is the manager’s own.",
            "Use This got an undo.",
            "Maven never changes a review by itself.",
          ]}
        />
      </div>
      <p>
        A review can decide someone’s pay, and the manager’s name is on it. When your name and someone’s money are involved, you want control over
        every word. So the rule we started with held up: Maven helps, and the manager decides.
      </p>
    </Summarize>
  </Sub>
);

const Demo = () => (
  <Sub id={id(8)}>
    <Row
      name="What the investors saw"
      each={HALF}
      tall={270}
      slides={[
        { show: small(270, 1.05, <Panel ring><Answer pill="Rephrased" /></Panel>), say: <b className={c.picked}>Worked in the product</b>, words: <Titled title="Rephrase">Maven rewords the review and marks what’s new.</Titled> },
        { show: small(270, 1.15, <Tone at={1} moves />), say: <b className={c.picked}>Worked in the product</b>, words: <Titled title="Change tone">More direct, or more diplomatic.</Titled> },
        { show: small(270, 1.05, <Panel><strong>Points to make the draft better</strong><Parts /><p className={m.small}>Last analyzed just now</p></Panel>), say: "Shown as a concept", words: <Titled title="COIN framework">It finds what a review is missing.</Titled> },
        { show: small(270, 1.05, <Notes count={3} />), say: "Shown as a concept", words: <Titled title="Maven Suggests">It brings in what Mesh already knows.</Titled> },
        { show: small(270, 1.05, <Behind />), say: "Shown as a concept", words: <Titled title="Maven Recommends">It says what to do once reviews are in.</Titled> },
      ]}
    />
    <div className={s.two}>
      <Head at={8}>
        <p>
          Three weeks after the ask, we showed the investors two features that worked, and three ideas for what came next. The example was a review
          of Harshal, who led an onboarding project.
        </p>
      </Head>
    </div>
    <p>
      <b>It went well.</b> The investors liked it, and we added a list of features to build next.
    </p>
    <p>
      But the reworded review still didn’t say what changed because of Harshal, or what he should do next. So that’s where we went next.
    </p>
  </Sub>
);

const Coin = () => (
  <Sub id={id(9)}>
    <Scene
      label="Version 1 names what is missing. Version 2 has facts to write about under it."
      says={["Version 1", "Version 2"]}
      show={(at) => (
        <div className={cx(s.tile, s.box)} style={{ height: p(370) }}>
          <div className={c.fits}>
            <Piece wide={360} by={0.87}>
              <Panel ring>
                <strong>Points to make the draft better</strong>
                <Parts facts={at === 1} />
              </Panel>
            </Piece>
          </div>
        </div>
      )}
      points={[
        <Point key="1" name="It says what’s missing.">
          The first version only named what was missing. A manager who knew the impact was missing still had to go and find it.
        </Point>,
        <Point key="2" name="It says what’s missing, and what to write about.">
          The second version suggests it. For impact, it looks at the goal’s metrics, KPIs and finished tasks. For next steps, it looks at
          competencies and past 1:1s.
        </Point>,
      ]}
      around={(points) => (
        <Text>
          <Head at={9}>
            <p>
              To fix that, we used COIN. It’s a way to give feedback in four parts: context, observation, impact and next steps. Maven reads the review
              and checks if all four are there.
            </p>
          </Head>
          <div className={s.two}>{points}</div>
          <p className={s.two}>
            Before it went live, I scored 20 real reviews by hand. That was our benchmark, to check that Maven found the same gaps I did.
          </p>
        </Text>
      )}
    />
  </Sub>
);

const BeforeAfter = () => (
  <Sub id={id(10)}>
    <Row
      name="Maven Suggests and Maven Recommends"
      each={HALF}
      tall={380}
      slides={[
        {
          show: small(380, 1.05, <Notes />),
          say: "Next to the question",
          words: (
            <Titled title="Maven Suggests helps before">
              It sits next to the question while the manager writes. It sums up goals, past reviews, peer feedback, competencies and 1:1s, so nobody
              has to remember a whole year, or start from an empty box.
            </Titled>
          ),
        },
        {
          show: small(
            380,
            1.05,
            <div className={c.pile}>
              <Finished />
              <Behind />
            </div>,
          ),
          say: "On the analytics page",
          words: (
            <Titled title="Maven Recommends helps after">
              It sits on the analytics page, for managers and buyers. Once reviews are in, it says what to do next. A buyer sees which teams are
              behind. A manager sees who still has no next step.
            </Titled>
          ),
        },
      ]}
    />
    <div className={s.two}>
      <Head at={10}>
        <p>
          COIN helps once there’s a draft. That left two problems: the empty box before it, and the pile of finished reviews after it.
        </p>
      </Head>
    </div>
    <p>Customers who signed up for testing tried it on their own reviews, and we refined it once more.</p>
  </Sub>
);

const CHANGES = [
  { of: 45, before: 45, after: 18, says: "One square is one minute of writing a review." },
  { of: 100, before: 20, after: 63, says: "100 reviews. The dark ones passed." },
  { of: 133, before: 133, after: 53, says: "The same 133 hours. The empty squares are the 80 hours a manager gets back every year." },
];
function Change({ at }: { at: number }) {
  const later = useAfter(at, 900);
  return (
    <div className={c.stack}>
      {CHANGES.map(({ of, before, after }, i) => (
        <div key={of} data-on={i === at || undefined}>
          <Squares of={of} dark={i === at && later ? after : before} beat={i === at ? 6 : 0} />
        </div>
      ))}
    </div>
  );
}
const Changed = () => (
  <Sub id={id(11)}>
    <Scene
      label="Squares: 45 minutes become 18, 20 good reviews out of 100 become 63, and 80 of 133 hours come back"
      says={CHANGES.map(({ says }) => says)}
      show={(at) => <Change at={at} />}
      points={[
        ["60%", "Less time on each review", "Maven Suggests did the remembering, so a review went from about 45 minutes to 18."],
        ["215%", "Better feedback", "20% of reviews passed our rubric before, and 63% after. To pass, a review had to be specific, name a next step and sound professional."],
        ["$5,000", "Saved per manager, at most", "This is the saved time, in money. 80 of the 133 hours came back, at $62.50 an hour."],
      ].map(([number, name, says]) => (
        <div key={number}>
          <p className={s.big}>{number}</p>
          <Point name={name}>{says}</Point>
        </div>
      ))}
      around={(points) => (
        <Text>
          <Head at={11}>
            <p>
              We recorded 20 line managers and 10 middle managers over two annual review cycles. Mesh.ai published the results for its customer DANA.
            </p>
          </Head>
          <div className={s.two}>{points}</div>
        </Text>
      )}
    />
    <Table
      gap="four"
      heads={["Where managers got stuck", "What helped", "What it moved"]}
      rows={[
        ["Remembering what the person did", "Maven Suggests", "Time"],
        ["Writing the first line", "Maven Suggests", "Time"],
        ["Saying something specific", "COIN framework", "Quality"],
        ["Finding the right words", "Rephrase, Change tone", "Quality"],
        ["Saying what should happen next", "COIN framework", "Quality"],
      ]}
    />
    <p className={s.two}>
      It came back to revenue too. Maven is now part of every Mesh plan, and Maven Recommends comes with the $8 and $12 plans.
    </p>
    <p>
      One thing is still missing. The loop starts with making reviews easier to write, and we never measured that. It’s the first thing I’d do next.
    </p>
    <p className={s.small}>
      Mesh.ai published the 60%, the 215% and the $5,000. The 45 minutes comes from Mixpanel. The other figures are estimates, worked out from those.
    </p>
  </Sub>
);

const Two = () => (
  <Sub id={id(12)}>
    <Box height={150} label="Two buttons: Change Tone and Rephrase">
      <Piece by={1.25} wide={250}>
        <Between>
          <span className={cx(m.outlined, c.button)}>Change Tone</span>
          <span className={cx(m.outlined, c.button)}>Rephrase</span>
        </Between>
      </Piece>
    </Box>
    <Summarize
      sub
      title={STORY[12].name}
      short="Leadership asked for a whole co-pilot, and I came back with two buttons that worked and three honest ideas. That got us two more months, and the rest was built in them."
    >
      <p>Leadership asked for a whole co-pilot. Three weeks later, I came back with two buttons and three ideas.</p>
      <p>
        On paper, that’s less than they asked for. But both buttons worked in front of the investors, and we were honest about the rest. That got us
        two more months, and the rest of Maven was built in them.
      </p>
      <p>
        I’d do it the same way again. Build the small part that really works, and show the rest as what it is, an idea.
      </p>
      <p>And two buttons take more work than you’d think. Every part went through a lot of versions first. Those come next.</p>
    </Summarize>
  </Sub>
);

export default function StoryPart() {
  return (
    <Part id="story">
      <h2 className="sr-only">Story</h2>
      <Ask />
      <Stuck />
      <Costing />
      <Concluded />
      <Weeks />
      <Helps />
      <Designed />
      <FirstTest />
      <Demo />
      <Coin />
      <BeforeAfter />
      <Changed />
      <Two />
    </Part>
  );
}
