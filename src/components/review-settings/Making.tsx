import { useRef, type ReactNode } from "react";
import BigView, { type Board, type Opens } from "@/components/case-study/BigView";
import s from "@/components/case-study/case.module.css";
import { OpenIcon, OutIcon } from "@/components/case-study/icons";
import { cx, Drawn, Facts, Part, q, Text } from "@/components/case-study/pieces";
import Row from "@/components/case-study/Row";
import Scene from "@/components/case-study/Scene";
import Summarize from "@/components/case-study/Summarize";
import { Photos } from "./Discovery";
import { Lanes, Phases } from "./drawings/Delivery";
import Journeys from "./drawings/Journeys";
import Solutions from "./drawings/Solutions";
import { Picture, sizeOf, source, type PictureName } from "./pictures";
import r from "./review-settings.module.css";

export function SolutionsPart() {
  return (
    <Part id="solutions">
      <Scene
        show={(at) => <Solutions at={at} />}
        label="What each of the solutions does, drawn with the same twelve pieces"
        points={[
          <div key="1" className={s.half}>
            <p>
              <b>Views.</b> A new feature that saves groups of employees from a set of filters, so one review cycle can treat each group
              differently.
            </p>
            <Facts
              rows={[
                ["Employee filters", "Names & teams, Level, Function, Roles, Location, Joining date, DoB, Ethnicity"],
                ["Performance filters", "Goals, 1:1s, Competencies, Reviews, Engagement"],
              ]}
              far
            />
          </div>,
          <p key="2">
            <b>Calibration & scoring.</b> Calibration and score settings can now be set for each View, or for the review cycle as a whole.
          </p>,
          <p key="3">
            <b>A new creation flow.</b> A redesigned review cycle creation flow to hold the new features, and to clear UX debt found during
            research that had been deferred before.
          </p>,
          <p key="4">
            <b>Plug and play.</b> A plug-and-play setup with detailed explanations of every setting, and conversational search to find the
            right one.
          </p>,
          <p key="5">
            <b>Timeline.</b> A timeline that visualises the whole review cycle, ready to share with company leaders before launch.
          </p>,
          <div key="6" className={s.half}>
            <p>
              <b>Conversational Search.</b> Find any setting by describing what you need, instead of hunting through menus and tables. An HR
              manager could type “hide peer names from managers in Q4” and land on the exact control.
            </p>
            <p>
              We moved it to UX debt deliberately. The tech lead showed that time to release would drop significantly without it, and our
              backend data wasn’t yet clean enough to feed an AI model without GDPR risk. The strict, structured rules in this redesign are
              the groundwork for bringing it back.
            </p>
          </div>,
        ]}
        around={(points) => (
          <Summarize
            title="Proposed Solutions & MVPs"
            short="I introduced a plug-and-play, modular review cycle system: filter-based Views, calibration and scoring per View, a timeline for leadership, and a redesigned creation flow that clears old UX debt. Conversational search was deliberately deferred."
          >
            <div className={s.below}>{points}</div>
          </Summarize>
        )}
      />
    </Part>
  );
}

const TRIES: [title: string, says?: string][] = [
  ["Existing flow in current prod", "Multiple settings are missing based on businesses."],
  ["Calibration settings added to each individual Review Cycle", "Settings are moved to individual Reviewer Type."],
  ["Optimizing internal settings using multiple flow variations"],
  ["Review Scope added for C-suite alignment and overall view of cycle", "Internal settings are rearranged and flow is remade to decrease ToT."],
  ["Review Design added to match business goals of small to mid size businesses", "HR Managers can publish cycles based on their previous preferences."],
];
const WIRES = [
  "Select Review Cycle Type",
  "Details",
  "Who do you want to have your One-time review for?",
  "Reviewees",
  "Reviewers",
  "Select reviewer type",
  "Peer Review",
  "Score Computation",
  "Calibration",
  "Review Process",
];

export function DesignPart() {
  return (
    <Part id="design">
      <h2>Design & Iteration</h2>
      <p className={s.none}>
        I mapped several journeys and wireframed the creation flow, then worked through them in syncs with the founders, product and tech
        leads. Each step below is one stage of the review cycle setup.
      </p>
      <Scene
        broad
        show={(at) => (
          <div className={s.tile} style={{ height: q(424) }}>
            <Journeys at={at} />
          </div>
        )}
        says={TRIES.map((_, i) => `${i + 1} of ${TRIES.length}`)}
        label="The steps of the setup, in five different orders"
        points={TRIES.map(([title, says]) => (
          <p key={title}>
            <b>{title}.</b> {says}
          </p>
        ))}
        around={(points) => (
          <Text>
            <p>
              <b>Journey flow explorations.</b>
            </p>
            {points}
          </Text>
        )}
      />
      <p className={s.four}>
        <b>Wireframes across journey flows.</b>
      </p>
      <Row
        each={458}
        name="Wireframes"
        slides={WIRES.map((name, i) => ({
          show: (
            <div className={s.tile} style={{ height: q(330) }}>
              <div className={s.sheet}>
                <Picture name={`wire-${i + 1}` as PictureName} alt={`Wireframe: ${name}`} className={r.wire} />
              </div>
            </div>
          ),
          say: name,
        }))}
      />
      <div className={s.four}>
        <Summarize
          sub
          title="Aligning with leadership"
          short="I aligned the founders, design, product and tech leaders on the final flow, secured sign-off from every affected module, and shortened time to release by moving conversational search to UX debt."
        >
          <p>
            I then held syncs with the founders, design, product and tech leaders to finalise the flow and move ahead with high-fidelity
            designs. The founders’ sync ended with a decided flow.
          </p>
          <p>
            A product leaders’ sync flagged the changes that would affect their modules. Once every product leader gave the green light and
            their requests were accommodated, I moved on to the tech leaders.
          </p>
          <p>
            With the tech lead, we found that time to release would drop significantly if conversational search moved to UX debt, to be picked
            up when feasible.
          </p>
        </Summarize>
      </div>
      <Photos gap="two" names={["sync-1", "sync-2"]} alts={["Sync with tech leaders", "Sync with tech leaders"]} say="Syncs with the tech leaders" />
    </Part>
  );
}

/** The steps of the final flow: the page of the setup, what the picture shows, where that is on its board, and what is said about it. */
const STEPS: { name: string; alt: string; board: [w: number, h: number]; at: [x: number, y: number]; title: string; says: ReactNode[] }[] = [
  {
    name: "Review Design",
    alt: "Prefilled review cycle settings",
    board: [2546, 4017],
    at: [633, 76],
    title: "Twelve pages of setup, down to four",
    says: [
      <>
        We studied review cycles across our customer base and ranked every setting by how often it was used. The common path became a prefilled
        default for small and mid-sized companies. <b>A twelve-page process became four pages.</b>
      </>,
    ],
  },
  {
    name: "Review Details",
    alt: "Review frequency, duration and type settings",
    board: [6494, 1194],
    at: [3495, 210],
    title: "Frequency, duration and type, up front",
    says: ["HR managers set the frequency, duration and type of review on the very first page of the modular settings."],
  },
  {
    name: "Reviewees",
    alt: "Views set up inside a review cycle",
    board: [7008, 3000],
    at: [841, 164],
    title: "One cycle, a view for every department",
    says: [
      <>
        HR had to duplicate whole review cycles to treat departments differently. I designed Views, a master-and-child model: enterprises get
        granular control, smaller teams keep plug-and-play defaults.{" "}
        <b>Views reached 52–64% enterprise adoption, and CSM-assisted setups fell 32–45%.</b>
      </>,
    ],
  },
  {
    name: "Reviewers",
    alt: "Participant cards with progressive settings",
    board: [9080, 3512],
    at: [868, 218],
    title: "Separating who is reviewed from how",
    says: [
      <>
        This step was a wall of checkboxes. I split the who from the how, using visual cards and settings that appear only when needed.
      </>,
    ],
  },
  {
    name: "Elements",
    alt: "Evaluation criteria and scoring setup",
    board: [13944, 2624],
    at: [12772, 176],
    title: "Letting the machine carry the maths",
    says: [
      <>
        This was the step where most setups were abandoned. Configuring evaluation criteria and scoring carries real systemic risk. I shifted
        that cognitive and mathematical load to the system, with AI-driven template recommendations and visual constraints.{" "}
        <b>Drop-off on this step fell from ~44% to 11–13%, validation errors from 3.2 to 1.7, and step revisits from 2.6 to 1.4.</b>
      </>,
    ],
  },
  {
    name: "Form Filling Experience",
    alt: "Score visibility settings by employee type",
    board: [5228, 2112],
    at: [819, 142],
    title: "Score visibility by employee type",
    says: ["HR managers can also configure forms by who sees scores, for each type of employee."],
  },
  {
    name: "Performance Grid",
    alt: "Calibration and 9-box grid settings in a review cycle",
    board: [12240, 3104],
    at: [872, 1112],
    title: "Calibration and scoring inside every cycle",
    says: [
      "Calibration and score settings now live inside each review cycle; before, they couldn’t be set per cycle at all. Bringing them in also made the analytics in Reviews Home legible.",
      "This story is featured on Mesh Studio. Created by McKinsey to compare business units, the 9-box grid is now a staple of talent reviews and succession planning.",
      <a
        key="story"
        className={s.act}
        href="https://www.mesh.ai/guides/how-to-use-the-9-box-grid-for-talent-reviews"
        target="_blank"
        rel="noopener noreferrer"
      >
        Read the featured story <OutIcon />
      </a>,
    ],
  },
  {
    name: "Timelines",
    alt: "Review cycle timeline as a Gantt chart",
    board: [8656, 4216],
    at: [4569, 1080],
    title: "Skip ahead, then see the whole cycle",
    says: [
      "HR managers can jump straight here with settings preconfigured for mid-sized and small companies, or bring their own philosophy. A timeline lays out the entire review cycle as a Gantt chart, ready to share with stakeholders before launch.",
    ],
  },
  {
    name: "Validation",
    alt: "Validation of edge cases and final summary",
    board: [3322, 5320],
    at: [826, 158],
    title: "Edge cases, then one summary to launch",
    says: [
      "Employees missing goals, managers or grades need validation and an HR acknowledgement; in most established companies these cases are rare.",
      "A final summary shows every setting, so HR managers can save a draft or launch the cycle right away.",
    ],
  },
  {
    name: "Review Preferences",
    alt: "Review cycle creation dashboard",
    board: [3208, 968],
    at: [568, 98],
    title: "A command centre for every cycle",
    says: [
      "The review cycle dashboard is the command centre for the new modular setup, bringing clarity to managing complex, global cohorts.",
      "With visibility in one place and simpler paths to create, HR leaders can launch and manage cycles far faster.",
    ],
  },
];
const stepPicture = (i: number) => `step-${i + 1}` as PictureName;
const BOARDS: Board[] = STEPS.map(({ name, board, at }, i) => ({
  name,
  src: source(`boards/${i + 1}`),
  small: source(`boards/${i + 1}-small`),
  size: board,
  picture: source(stepPicture(i)),
  place: [...at, ...sizeOf(stepPicture(i))],
}));

export function FlowPart() {
  const bigRef = useRef<Opens>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  return (
    <Part id="flow">
      <h2>The final flow, step by step</h2>
      <div ref={stepsRef} className={r.steps}>
        {STEPS.map(({ name, alt, title, says }, i) => (
          <div key={name}>
            <figure onPointerEnter={() => bigRef.current!.load(i)}>
              <div className={cx(s.tile, r.opens)} onClick={() => bigRef.current!.open(i)}>
                <Picture name={stepPicture(i)} alt={alt} className={s.picture} />
              </div>
              <figcaption className={cx(s.small, s.say)}>
                <span>{name}</span>
                <button type="button" className={s.tool} data-does="open" aria-label={`View details: ${name}`} onClick={() => bigRef.current!.open(i)}>
                  <OpenIcon />
                  View details
                </button>
              </figcaption>
            </figure>
            <Text>
              <p>
                <b>{title}.</b> {says[0]}
              </p>
              {says.slice(1).map((more, n) => (
                <p key={n}>{more}</p>
              ))}
            </Text>
          </div>
        ))}
      </div>
      <BigView ref={bigRef} boards={BOARDS} onPage={(i) => stepsRef.current!.children[i] as HTMLElement} />
    </Part>
  );
}

export function DevelopmentPart() {
  return (
    <Part id="development">
      <Drawn say="Page by page. The dot is the final approval of a design." label="Four pages, each of them designed, then built">
        <Lanes />
      </Drawn>
      <Summarize
        title="Development & Implementation"
        short="I set up a page-by-page workflow with backend APIs built ahead from the wireframes, structured Figma handoffs, continuous design and engineering syncs, and documentation everyone could refer back to."
      >
        <p>
          We set up a page-by-page development cycle. Backend built their APIs ahead of time from the high-fidelity wireframes, and{" "}
          <span className="whitespace-nowrap">front-end</span> started as soon as stakeholders gave final approval of each page’s design.
        </p>
        <p>
          I laid out the flow page by page in Figma and handed each section to developers, with walkthrough syncs throughout the design cycle to
          check feasibility and plan bandwidth. Explanations and questions raised in daily syncs were documented for everyone to refer back to.
        </p>
      </Summarize>
    </Part>
  );
}

export function LaunchPart() {
  return (
    <Part id="launch">
      <Drawn say="One plan, two releases" label="Three phases, and two releases in the second one">
        <Phases />
      </Drawn>
      <Summarize
        title="The Launch"
        short="The redesign shipped in phase two of a three-phase 2025 plan, with a release newsletter, CSM-led onboarding, and two release paths so new and ongoing review cycles both moved over safely."
      >
        <p>
          A three-phase release plan was set at the start of 2025, and this project shipped in phase two. A newsletter went out with every change
          and how it would affect businesses’ existing and ongoing review cycles, and CSMs ran onboarding calls on the new experience with HR
          managers at most businesses.
        </p>
        <p>
          We created two release instances: one for businesses with no ongoing review cycles, and one for those mid-cycle. Once businesses with
          ongoing cycles gave the green light, the second release went out.
        </p>
      </Summarize>
      <Facts
        rows={[
          ["Release", "Phase 2 of a three-phase plan, 2025"],
          ["Rollout", "New cycles first, ongoing cycles after sign-off"],
          ["Support", "Release newsletter and CSM onboarding calls"],
        ]}
      />
    </Part>
  );
}
