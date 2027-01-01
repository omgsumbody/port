import type { ReactNode } from "react";
import s from "@/components/case-study/case.module.css";
import { cx, Part, Sub } from "@/components/case-study/pieces";
import Row from "@/components/case-study/Row";
import { HALF, small, Titled } from "./half";
import c from "./maven.module.css";
import { CoinLine, Facts, Pill, ShutIcon, TitleBar } from "./mesh/bits";
import m from "./mesh/mesh.module.css";
import { Ai, Answer, Asks, Between, BirdButton, Field, Layout, Link, Main, Meet, NextGoal, Panel, Parts, Reasons, SHORT, Tone, Tools } from "./mesh/pieces";
import k from "./mesh/pieces.module.css";
import { ASKS, COIN, FIRST } from "./mesh/sample";

const IMPROVE = "Improve with Maven";
const ACTIVATION = "30-day activation reached 41%";
const FAST = "Clear, fast calls in roadmap reviews";

const Fact = ({ children }: { children: string }) => (
  <div className={m.line}>
    <span>{children}</span>
  </div>
);
const Suggests = ({ children }: { children: ReactNode }) => (
  <div className={m.facts}>
    <strong>Maven Suggests</strong>
    {children}
  </div>
);
const Said = ({ children }: { children: ReactNode }) => <p className={m.quiet}>{children}</p>;
const Pile = ({ children }: { children: ReactNode }) => <div className={c.pile}>{children}</div>;
const Right = ({ children }: { children: ReactNode }) => <div className={k.right}>{children}</div>;

type Try = [kept: "Picked" | "Stashed" | "Not decided", title: string, why: string, show: ReactNode];
type Question = { id: string; name: string; tall: number; by?: number; intro?: string; tries: Try[]; decided?: string };

export const QUESTIONS: Question[] = [
  {
    id: "where",
    name: "Where should Maven open?",
    tall: 250,
    tries: [
      ["Picked", "Inside the question", "It fills the space the manager was already writing in. There’s no new page to get used to.", <Layout key="0" rows={[[["Maven", 1], ["Your draft", 1.3]]]} />],
      ["Stashed", "Under the question", "Easy to see, but there was only room for small features.", <Layout key="1" rows={[[["Maven Suggests", 1], ["The question", 1.3]], [["Maven", 1]]]} />],
      ["Stashed", "Beside the question", "Maven Suggests already sits there. This made three columns.", <Layout key="2" rows={[[["Maven Suggests", 1], ["The question", 1.2], ["Maven", 1]]]} />],
    ],
    decided: "There can’t be that many panels on one page.",
  },
  {
    id: "there",
    name: "How do managers know it’s there?",
    tall: 260,
    intro: "Maven needs at least 15 characters to work with, and people have to know that.",
    tries: [
      [
        "Stashed",
        "The bird on its own",
        "Nothing said what it does. The rule only showed when you hovered, and a touch screen has no hover.",
        <div key="0">
          <p className={k.hover}>To improve the quality of your review and rephrase it using Mesh AI, please enter a minimum of 15 characters.</p>
          <Field hint="Write key points" tall={92} corner={<BirdButton off />} />
        </div>,
      ],
      ["Stashed", "“Help me write”", "It promised too much. Maven needs the manager’s words first.", <Field key="1" hint="Write key points" corner={<BirdButton says="Help me write" />} />],
      [
        "Stashed",
        "A counter",
        "People read a number under a box as a limit. We wanted them to write more, not less.",
        <Pile key="2">
          <Field tall={92} caret corner={<BirdButton off />}>
            Good job
          </Field>
          <Said>Maven unlocks at 15 characters · 8/15</Said>
        </Pile>,
      ],
      [
        "Picked",
        "The rule, inside the box",
        "The grey text says it before anyone gets stuck.",
        <Field key="3" hint="Write at least 15 characters about what they did, then let Maven help shape it." corner={<BirdButton off />} />,
      ],
      [
        "Picked",
        `“${IMPROVE}”`,
        "At 15 characters, the bird gets a name. It says what you’ll get.",
        <Field key="4" corner={<BirdButton says={IMPROVE} />}>
          {FIRST}
        </Field>,
      ],
    ],
    decided: "If there’s a rule, say it in words, before people run into it.",
  },
  {
    id: "interrupt",
    name: "When is it okay to interrupt?",
    tall: 280,
    tries: [
      [
        "Stashed",
        "One line above the button",
        "It was easy to miss, and it didn’t name everything Maven can do.",
        <Pile key="0">
          <Field tall={64}>{FIRST}</Field>
          <Said>Maven checks what your review covers and rewords it. Your words only change when you press Use This.</Said>
          <Right>
            <BirdButton says={IMPROVE} />
          </Right>
        </Pile>,
      ],
      [
        "Picked",
        "A popup you can close",
        "It says what Maven does, and that your review won’t change unless you change it. It shows once.",
        <Right key="1">
          <Meet />
          <BirdButton says={IMPROVE} />
        </Right>,
      ],
      [
        "Stashed",
        "When they press Next Goal",
        "Maven would have to read every review in the background, even when nobody asked.",
        <Pile key="2">
          <Field tall={76}>Harshal kept the team moving.</Field>
          <p className={m.small}>
            Missing impact and next steps · <strong style={{ color: "var(--blue)" }}>Review with Maven</strong>
          </p>
          <NextGoal />
        </Pile>,
      ],
      [
        "Picked",
        "When they stop typing",
        "The bird glows and asks. Once per question, and never while they type.",
        <Right key="3">
          <Asks>
            Want to check what’s missing? <ShutIcon />
          </Asks>
          <BirdButton says={IMPROVE} asks />
        </Right>,
      ],
    ],
    decided: "Offer help when people pause, not while they’re busy.",
  },
  {
    id: "check",
    name: "When should Maven check the review?",
    tall: 280,
    tries: [
      [
        "Stashed",
        "Dots that fill in as you type",
        "The system would have to read all the time. It also marks people while they’re still thinking.",
        <div key="0">
          <p className={k.dots}>
            {["Context", "Observation", "Impact", "Next steps"].map((name, i) => (
              <span key={name}>
                <i data-on={i < 2 || undefined} />
                {name}
              </span>
            ))}
          </p>
          <Field caret>Harshal led the onboarding project this quarter</Field>
        </div>,
      ],
      [
        "Picked",
        "When you ask",
        "It checks once. Then Analyze switches off until the draft changes, because the same text gets the same answer.",
        <Panel key="1">
          <strong>Points to make the draft better</strong>
          <Parts />
          <p className={m.small}>Last analyzed just now</p>
        </Panel>,
      ],
      [
        "Picked",
        "When the draft has changed",
        "The title says the check is old, and Analyze switches back on. It’s one title, not two.",
        <Panel key="2">
          <strong style={{ color: "#7a4a00" }}>Your draft changed since this analysis</strong>
          <Parts />
          <Right>
            <Link>Analyze</Link>
          </Right>
        </Panel>,
      ],
    ],
    decided: "Don’t mark people while they’re still thinking. And if a check can get old, say so.",
  },
  {
    id: "gaps",
    name: "What should it do about the gaps?",
    tall: 385,
    tries: [
      [
        "Stashed",
        "Version 1: name the gap",
        "Managers knew something was missing. They still didn’t know what to write.",
        <Panel key="0">
          <p>To make the most of this feedback, you can add:</p>
          <Parts from={2} there={0} />
        </Panel>,
      ],
      [
        "Stashed",
        "The facts in a section on top",
        "Easy to find, but it pushed Maven’s answer down.",
        <Panel key="1">
          <Suggests>
            <Fact>{ACTIVATION}</Fact>
            <Fact>{FAST}</Fact>
          </Suggests>
          <strong>Points to make the draft better</strong>
          <CoinLine at={2} there={false} />
        </Panel>,
      ],
      [
        "Stashed",
        "The facts in a second tab",
        "You couldn’t see the facts and the answer at the same time.",
        <Panel key="2">
          <div className={k.tabs}>
            <span>Maven</span>
            <span data-on="">Maven Suggests</span>
          </div>
          <Fact>{ACTIVATION}</Fact>
          <Fact>{FAST}</Fact>
          <Fact>Could involve support and sales earlier</Fact>
        </Panel>,
      ],
      [
        "Picked",
        "Version 2: the facts under each gap",
        "Impact comes from goal metrics, KPIs and finished tasks. Next steps come from competencies and 1:1s.",
        <Panel key="3">
          <CoinLine at={2} there={false} />
          <Facts facts={COIN[2].facts} />
          <CoinLine at={3} there={false} />
          <Facts facts={COIN[3].facts} />
        </Panel>,
      ],
    ],
    decided: "Put the fact where people need it. Don’t send them to look for it.",
  },
  {
    id: "window",
    name: "How should the window look?",
    tall: 240,
    tries: [
      [
        "Stashed",
        "The question in Maven Suggests",
        "Maven Suggests lives outside, on the form. Putting it in here mixed up two different things.",
        <div key="0" className={c.window}>
          <TitleBar bare />
          <div>
            <Suggests>
              <Fact>{ASKS}</Fact>
              <Fact>{ACTIVATION}</Fact>
            </Suggests>
          </div>
        </div>,
      ],
      [
        "Picked",
        "The question in the title bar",
        "You always see where you are, and what you’re answering.",
        <div key="1" className={c.window}>
          <TitleBar />
          <div>
            <strong>Points to make the draft better</strong>
            <CoinLine at={0} there />
            <CoinLine at={2} there={false} />
          </div>
        </div>,
      ],
      ["Stashed", "Icons and boxes", "They added clutter next to the writing.", <Tools key="2" boxed />],
      ["Picked", "Plain text", "Grammarly keeps its options this quiet too. Only the last step looks like a button.", <Tools key="3" />],
    ],
    decided: "You should always know where you are. After that, the writing is the main thing on this screen.",
  },
  {
    id: "changes",
    name: "How do you see what Maven changed?",
    tall: 240,
    tries: [
      ["Stashed", "Just the text", "You had to compare two paragraphs yourself.", <Panel key="0"><Answer title="Here is your rephrased draft" plain /></Panel>],
      ["Stashed", "A label and a title", "Two headers that said the same thing.", <Panel key="1"><Answer over="Rephrased" title="Here is your rephrased draft" /></Panel>],
      ["Picked", "One title, and the changes marked", "The pill says what you asked for. The yellow shows what’s new.", <Panel key="2"><Answer pill="Rephrased" /></Panel>],
    ],
    decided: "Show people what changed. Don’t make them look for it.",
  },
  {
    id: "who",
    name: "Who puts the words in the review?",
    tall: 240,
    tries: [
      ["Stashed", "Use as draft, with Restore", "Two more buttons, and Maven becomes the writer.", <Panel key="0"><Answer pill="Rephrased" copy={false} does={<span className={cx(c.actions, c.bare)}><Link>Use as draft</Link><Link>Restore</Link></span>} /></Panel>],
      ["Stashed", "Add it where the cursor is", "In the first test, almost nobody used a whole sentence. They wanted to pick the words.", <Panel key="1"><Answer pill="Rephrased" copy={false} does={<Link>Add to draft</Link>} /></Panel>],
      ["Stashed", "Use as my answer", "The fastest one. But it skips the moment where the manager reads it.", <Panel key="2"><Answer pill="Rephrased" copy={false} does={<Link>Use as my answer</Link>} /></Panel>],
      [
        "Stashed",
        "“Add to review · 4 of 4”",
        "It’s a second way to do the same thing. One pattern everywhere is easier to learn.",
        <div key="3" className={c.actions}>
          <Link>Rephrase</Link>
          <Link>Analyze</Link>
          <Main>Add to review · 4 of 4</Main>
        </div>,
      ],
      ["Stashed", "No copy button", "One icon less. But not everyone thinks of selecting the text.", <Panel key="4"><Answer pill="Rephrased" copy={false} /></Panel>],
      ["Picked", "Copy what you want", "Maven writes on the left. The manager copies a few words, or all of it, and edits it in their own draft.", <Panel key="5"><Answer pill="Rephrased" /></Panel>],
    ],
    decided: "Money and the manager’s name are on the line, so every word should be their choice. The first test showed the same thing.",
  },
  {
    id: "slider",
    name: "What should the tone slider say?",
    tall: 260,
    by: 1.15,
    tries: [
      ["Stashed", "Only the two ends", "Nobody could tell what the stops in between would do.", <Tone key="0" at={1} />],
      ["Stashed", "Names for how it sounds", "They’re nice to read. But you can’t tell what they have to do with direct or diplomatic.", <Tone key="1" at={2} names={["Short", "Clear", "Neutral", "Warm", "Gentle"]} />],
      ["Picked", "One name for each stop", "Very direct, direct, neutral, diplomatic, very diplomatic. The name changes as you drag.", <Tone key="2" at={1} moves />],
      ["Stashed", "Remember the last tone", "The next review is about a different person.", <Tone key="3" at={1} name="Same as last time" />],
      ["Picked", "Always start at neutral", "Neutral is the manager’s own tone. Maven only moves away from it when they ask.", <Tone key="4" at={2} moves="home" />],
    ],
    decided: "People should know what they’ll get before they press Apply.",
  },
  {
    id: "waiting",
    name: "What happens while Maven works?",
    tall: 240,
    tries: [
      [
        "Stashed",
        "Keep typing",
        "Most people just wait. And the answer would be about an older draft.",
        <Pile key="0">
          <p className={m.working}>Rephrasing your draft…</p>
          <Field caret>{FIRST} He ran</Field>
        </Pile>,
      ],
      ["Stashed", "One quick sweep", "After a second, it looked like nothing was happening.", <Field key="1" round="sweeps">{FIRST}</Field>],
      ["Picked", "The colours keep spinning", "You can see that work is being done. The draft is disabled until it’s finished.", <Field key="2" round="spins">{FIRST}</Field>],
      [
        "Picked",
        "Use This turns into Stop",
        "You can always change your mind, and Maven says that it stopped.",
        <Pile key="3">
          <div className={c.actions}>
            <Link off>Rephrase</Link>
            <Link off>Analyze</Link>
            <Main>
              <i />
              Stop
            </Main>
          </div>
          <Right>
            <span className={m.quiet}>You stopped this response.</span>
          </Right>
        </Pile>,
      ],
    ],
    decided: "Most people just wait. So show them that work is being done, and let them stop it.",
  },
  {
    id: "mind",
    name: "What if they change their mind?",
    tall: 240,
    tries: [
      ["Stashed", "No undo", "I saw Use This as the last step, so at first I left it out.", <Pile key="0"><Field tall={84}>{SHORT}</Field><NextGoal /></Pile>],
      [
        "Picked",
        "Undo",
        "The old review comes back in one click. Maven still keeps the draft.",
        <Pile key="1">
          <Field tall={84}>{SHORT}</Field>
          <Between>
            <p>
              Your draft is in the review. <strong style={{ color: "var(--blue)" }}>Undo</strong>
            </p>
            <NextGoal />
          </Between>
        </Pile>,
      ],
      [
        "Stashed",
        "“Are you sure?”",
        "Closing Maven doesn’t lose anything, so there’s nothing to ask.",
        <div key="2" className={c.sheet}>
          <strong>Close Maven?</strong>
          <p>Your draft will be saved.</p>
          <div className={cx(c.actions, c.bare)}>
            <Link>Cancel</Link>
            <Main>Yes</Main>
          </div>
        </div>,
      ],
      ["Picked", "Just close, and keep the draft", "The dot on the bird says a draft is waiting.", <Field key="3" corner={<BirdButton says={IMPROVE} waits />}>{FIRST}</Field>],
    ],
    decided: "People try more when nothing can get lost.",
  },
  {
    id: "bad",
    name: "What if the answer is bad?",
    tall: 280,
    tries: [
      ["Stashed", "A thumbs down, and that’s it", "We’d know it was bad, but not why.", <Panel key="0"><Answer pill="Rephrased" down /></Panel>],
      ["Picked", "Ask why", "Wrong tone, not correct, or something else. One click, and the ML team knows what to fix.", <Panel key="1"><Answer pill="Rephrased" down /><Reasons /></Panel>],
      [
        "Picked",
        "Retry",
        "If Maven fails or takes too long, it says so. Retry sends the same request again.",
        <Panel key="2">
          <p className={m.failed}>Maven took too long to respond</p>
          <p>Your draft hasn’t changed. Try again in a moment.</p>
          <span className={cx(m.outlined, c.button)}>Retry</span>
        </Panel>,
      ],
    ],
    decided: "It should take one click to report a bad answer, and one click to try again.",
  },
  {
    id: "rules",
    name: "Small rules that hold everywhere",
    tall: 240,
    intro: "Smaller choices that work the same way in every part of Maven.",
    tries: [
      ["Picked", "Rainbow colours mean AI", "Everything else looks like normal Mesh.", <Ai key="0" />],
      ["Stashed", "A chat box", "This isn’t a chat. There’s one box, and it’s for the manager’s draft.", <p key="1" className={k.ask}>Ask Maven anything…</p>],
      [
        "Picked",
        "New answers stack up",
        "Managers can compare them, and take the best parts.",
        <Pile key="2">
          {["Rephrased", "Direct", "Rephrased"].map((pill, i) => (
            <div key={i} className={cx(c.sheet, m.heads)}>
              Here is your draft <Pill>{pill}</Pill>
            </div>
          ))}
        </Pile>,
      ],
      ["Picked", "15 characters, only the first time", "After that, Maven stays on.", <Field key="3" caret corner={<BirdButton says={IMPROVE} />}>Good job</Field>],
      ["Picked", "Switched-off buttons stay pale", "That’s how the rest of Mesh does it.", <div key="4" className={c.actions}><Link off>Analyze</Link><Main off>Use This</Main></div>],
      [
        "Picked",
        "Every wait says what it’s for",
        "Each action has its own line.",
        <Panel key="5">
          {["Analyzing your draft…", "Rephrasing your draft…", "Making it more direct…"].map((line) => (
            <p key={line} className={m.working}>
              {line}
            </p>
          ))}
        </Panel>,
      ],
      [
        "Picked",
        "Works without a mouse or a screen",
        "Tab stays inside Maven while it’s open, and new answers are read out loud.",
        <Pile key="6">
          <span className={cx(m.link, c.focused)}>Rephrase</span>
          <p>“Here is your draft, rephrased.”</p>
        </Pile>,
      ],
      [
        "Picked",
        "A top rating needs an example",
        "Under 30 words, Submit stays off.",
        <Pile key="7">
          <Between>
            <span className={cx(c.sheet, c.rating)}>Exceeds Expectations</span>
            <Main off>Submit</Main>
          </Between>
          <p className={m.failed}>Please provide at least one specific example to substantiate this rating.</p>
        </Pile>,
      ],
    ],
  },
  {
    id: "later",
    name: "Not decided yet",
    tall: 280,
    intro: "Two ideas for managers who write many reviews in a row.",
    tries: [
      [
        "Not decided",
        "One button for three steps",
        "Today it takes three presses to finish one goal and check the next. With ten goals, that’s thirty. One button could do all three. But it skips the last look at the review.",
        <Pile key="0">
          <Said>Today, for every goal</Said>
          <div className={k.steps}>
            <Main>Use This</Main>
            <i>→</i>
            <span className={cx(m.outlined, c.step)}>Next Goal</span>
            <i>→</i>
            <span className={cx(m.outlined, c.step)}>{IMPROVE}</span>
          </div>
          <Said>The idea</Said>
          <div className={k.steps}>
            <Main>Finalize and move to next</Main>
          </div>
        </Pile>,
      ],
      [
        "Not decided",
        "Open with the last check",
        "A manager checks a review, closes Maven, and comes back two hours later. If they didn’t change a word, Maven could show the same check right away. Nobody waits for an answer they already have.",
        <Panel key="1">
          <strong>Points to make the draft better</strong>
          <Parts />
          <p className={m.small}>Last analyzed 2 hours ago. Nothing has changed since.</p>
        </Panel>,
      ],
    ],
  },
];

export default function IterationsPart() {
  return (
    <Part id="iterations">
      <div>
        <h2>Iterations and reasonings</h2>
        <p>These are all the versions we tried, in the order a manager would meet them. Picked is what we kept. Stashed is what we left out, and why.</p>
      </div>
      {QUESTIONS.map(({ id, name, tall, by = 1.05, intro, tries, decided }) => (
        <Sub key={id} id={id}>
          <div>
            <h3>{name}</h3>
            {intro && <p>{intro}</p>}
          </div>
          <Row
            name={name}
            each={HALF}
            tall={tall}
            slides={tries.map(([kept, title, why, show]) => ({
              show: small(tall, by, show),
              say: kept === "Picked" ? <b className={c.picked}>{kept}</b> : kept,
              words: <Titled title={title}>{why}</Titled>,
            }))}
          />
          {decided && (
            <p className={s.two}>
              <b>What decided it.</b> {decided}
            </p>
          )}
        </Sub>
      ))}
    </Part>
  );
}
