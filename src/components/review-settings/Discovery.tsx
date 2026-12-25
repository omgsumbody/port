import { useEffect, useRef, useState } from "react";
import s from "@/components/case-study/case.module.css";
import Drag from "@/components/case-study/Drag";
import { DragIcon } from "@/components/case-study/icons";
import { Box, cx, Drawn, Facts, Lists, p, Part, q, Text, Tile } from "@/components/case-study/pieces";
import Row, { type Goes } from "@/components/case-study/Row";
import { Points } from "@/components/case-study/Scene";
import Summarize from "@/components/case-study/Summarize";
import { Funnel, Notes, Versus } from "./drawings/Findings";
import Kickoff from "./drawings/Kickoff";
import { Picture, type PictureName } from "./pictures";
import r from "./review-settings.module.css";

export function KickoffPart() {
  return (
    <Part id="kickoff">
      <h2>Kickoff & Early Insights</h2>
      <p className={s.none}>Before designing, I learned the module the way a new customer would.</p>
      <Drawn gap="two">
        <Kickoff />
      </Drawn>
      <div className={s.two}>
        <Summarize
          sub
          title="Learning it as a first-time user"
          short="I began by aligning with the PM, reviewing the PRD and mapping my understanding, then tested the existing flow in demo accounts from several user perspectives. Setup was tedious and unclear, so first-time users focused on getting through it rather than understanding it."
        >
          <p>
            I started by understanding the module through calls with our PM and reading the PRD he had prepared. After collecting my
            thoughts into an initial mind map, I went into demo accounts and used the existing platform, testing the flow from different
            user perspectives and noting every pain point.
          </p>
          <p>
            The early insight: creating a review cycle was a painstaking process, and most settings were incomprehensible to a first-time
            user.
          </p>
        </Summarize>
      </div>
      <figure>
        <blockquote>
          <b>“My sentiment was to get through to the end of the review cycle, somehow.”</b>
        </blockquote>
        <figcaption className={s.small}>My own note after the first walkthrough</figcaption>
      </figure>
      <Tile
        gap="four"
        height={500}
        say="The old setup, twelve pages"
        right={
          <span className={r.hint}>
            <DragIcon />
            Drag to explore
          </span>
        }
      >
        <Drag label="The old setup, a map that moves sideways">
          <Picture name="old-map" alt="Flowchart of the old review cycle creation architecture" draggable={false} />
        </Drag>
      </Tile>
      <p>
        <b>The old architecture.</b> Every setting in the old creation flow, mapped end to end.
      </p>
    </Part>
  );
}

/** Two photos of a call beside each other. */
export function Photos({ names, alts, say, gap }: { names: PictureName[]; alts: string[]; say: string; gap?: "two" }) {
  return (
    <Tile say={say} gap={gap}>
      <div className={s.pair}>
        {names.map((name, i) => (
          <Picture key={name} name={name} alt={alts[i]} />
        ))}
      </div>
    </Tile>
  );
}

export function ResearchPart() {
  return (
    <Part id="research">
      <h2>Research & Discovery</h2>
      <p className={s.none}>
        Before redesigning anything, I looked at how the category leaders handle review setup, then spoke to the people who run and sell
        review cycles every day.
      </p>
      <Box gap="two" height={104}>
        <div className={r.logos}>
          <Picture name="lattice" alt="Lattice" style={{ height: p(21) }} />
          <Picture name="15five" alt="15Five" style={{ height: p(28) }} />
          <Picture name="leapsome" alt="Leapsome" style={{ height: p(25) }} />
        </div>
      </Box>
      <p>
        <b>Benchmarked against the category leaders.</b> A detailed competitive study of how each product sets up a review cycle, and where
        they set the industry standard.
      </p>
      <div className={s.four}>
        <Summarize
          sub
          title="What the research changed"
          note="Competitive study, AI feedback synthesis, Stakeholder interviews"
          short="I studied the category leaders, used AI to synthesise every piece of user feedback on Reviews, then interviewed the founders, CSMs and HR leaders. The findings reshaped which features we added and how existing settings were grouped."
        >
          <p>
            Through this I drew parallels between our product and our competitors. With our product leader, I added new features and regrouped
            the existing settings by user need and sprint priority. I also used AI to synthesise all the user feedback on the Reviews module,
            which strengthened and validated the insights we already had.
          </p>
          <p>
            I then spoke with the CEO and the co-founder (People Science lead) to understand the business thinking behind Reviews and what
            makes the product desirable. After that came interviews with CSMs, to understand how different end users think and the business
            philosophies behind their review cycles, and with several HR leaders, alongside our product leader and GTM head.
          </p>
        </Summarize>
      </div>
      <Facts
        rows={[
          ["Leadership", "CEO and co-founder (People Science)"],
          ["Customer success", "CSMs who set up review cycles for clients"],
          ["Customers", "HR leaders, Product leaders and GTM head"],
        ]}
      />
      <Photos
        gap="two"
        names={["call-1", "call-2"]}
        alts={["Remote research session with Mesh leadership", "Interview call with the CEO and product leadership"]}
        say="Research calls with the founders and product leadership."
      />
    </Part>
  );
}

const MAPS = [
  "Different type of businesses and their needs",
  "How a HR leader sets up review cycle",
  "How are they scored?",
  "How and Why are they calibrated?",
  "What is the outcome from various review cycles?",
];
const REST = 130; // milliseconds the pointer has to stay on a title before its map comes

/** Five maps in a row, and their titles, which bring them. */
function Maps() {
  const rowRef = useRef<Goes>(null);
  const waits = useRef(0);
  const [at, setAt] = useState(0);
  const wait = (i: number) => {
    window.clearTimeout(waits.current);
    if (i !== at) waits.current = window.setTimeout(() => rowRef.current!.go(i), REST);
  };
  useEffect(() => () => window.clearTimeout(waits.current), []);
  return (
    <>
      <Row
        ref={rowRef}
        name="Five maps of how businesses review"
        gap="four"
        onAt={setAt}
        slides={MAPS.map((title, i) => ({
          show: (
            <div className={s.tile} style={{ height: q(480) }}>
              <div className={s.sheet}>
                <Picture name={`map-${i + 1}` as PictureName} alt={title} />
              </div>
            </div>
          ),
          say: `${i + 1} of ${MAPS.length}`,
        }))}
      />
      <Text>
        <p>
          <b>How businesses review.</b> Company size, review type and frequency decide what a business needs from a cycle. These maps became
          the basis for our defaults.
        </p>
        <Points at={at} close>
          {MAPS.map((title, i) => (
            <button
              key={title}
              type="button"
              className={s.lead}
              aria-current={i === at || undefined}
              onClick={() => rowRef.current!.go(i)}
              onFocus={() => rowRef.current!.go(i)}
              onPointerMove={(e) => e.pointerType === "mouse" && wait(i)}
              onPointerLeave={() => window.clearTimeout(waits.current)}
            >
              {title}
            </button>
          ))}
        </Points>
      </Text>
    </>
  );
}

export function StrategyPart() {
  return (
    <Part id="strategy">
      <h2>Strategy</h2>
      <p className={s.none}>
        I framed the business problems, mapped how different companies run reviews, then tested where setup broke down with product data,
        interviews and tree testing.
      </p>
      <div className={cx(s.two, s.half)}>
        <p>
          <b>The problems businesses brought us.</b>
        </p>
        <p>
          <b>One cycle, many review types.</b> Different groups of employees needed different reviews in the same cycle. Teams were duplicating
          whole cycles for the same period to get there.
        </p>
        <p>
          <b>Calibration only worked globally.</b> Calibration and score settings applied company-wide. They needed to work per cycle and per
          group of employees.
        </p>
        <p>
          <b>Settings nobody could find.</b> Most settings were hard to discover and poorly understood.
        </p>
        <p>
          <b>Cycles based on joining dates.</b> Companies wanted review cycles that start from each employee’s joining date.
        </p>
      </div>
      <Maps />
      <p className={s.four}>
        <b>Validating where setup broke.</b>
      </p>
      <Box say="Product data">
        <Funnel />
      </Box>
      <p>
        <b>Four in ten setups were abandoned.</b> With product, I tracked the Mixpanel funnel step by step to see where people struggled while
        creating a review cycle.
      </p>
      <Lists
        lists={[
          {
            name: "The data showed people were",
            items: [
              "Hesitating before committing to a setting",
              "Going back to earlier steps because of dependencies",
              "Struggling to picture the whole cycle",
            ],
          },
          {
            name: "So I designed for",
            items: [
              "Progressive disclosure of settings",
              "Modular configuration",
              "Decision guidance with tooltips",
              "Reusable default settings",
            ],
          },
        ]}
      />
      <Drawn gap="four" say="Interviews">
        <Notes />
      </Drawn>
      <p>
        <b>People think in phases, not forms.</b> Mental-model interviews with the People Science founder and CSMs, worked through in my
        notebook.
      </p>
      <Lists
        lists={[
          {
            name: "What we heard",
            items: [
              "Review cycles are phases, not configuration forms",
              "Links between ratings, deliverables and calibration were unclear",
              "Confidence came from seeing the timeline",
            ],
          },
          {
            name: "So I designed for",
            items: ["Structured sequencing", "Clearer communication of dependencies", "Timeline-driven configuration"],
          },
        ]}
      />
      <Box gap="four" say="Tree and A/B tests">
        <Versus />
      </Box>
      <p>
        <b>The timeline is the anchor.</b> Tree tests checked whether people could find and understand each setting. A/B tests compared the
        structures we were choosing between.
      </p>
      <Lists
        lists={[
          {
            name: "Key outcomes",
            items: [
              "Calibration and rating settings were often grouped wrongly",
              "People expected settings to carry across Views",
              "The timeline anchored every decision",
            ],
          },
          {
            name: "This validated the need for",
            items: ["A reorganised settings hierarchy", "Structure that matches mental models", "A more visible timeline"],
          },
        ]}
      />
      <p className={s.two}>
        <b>
          Together, the interviews, feedback, competitive analysis and Mixpanel data became one philosophy of how businesses run reviews.
        </b>
      </p>
    </Part>
  );
}
