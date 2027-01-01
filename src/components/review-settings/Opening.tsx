import s from "@/components/case-study/case.module.css";
import { Facts, Part, Text } from "@/components/case-study/pieces";
import Scene from "@/components/case-study/Scene";
import Summarize from "@/components/case-study/Summarize";
import BeforeAfter from "./BeforeAfter";
import Goals from "./drawings/Goals";
import Halves from "./Halves";
import { Picture } from "./pictures";
import Reviews from "./Reviews";
import { BEFORE } from "./customers";

export function OverviewPart() {
  return (
    <Part id="overview">
      <BeforeAfter />
      <Text>
        <h1>Review Settings</h1>
        <p className={s.none}>
          Helping businesses run performance reviews their way, with modular settings and a faster path to launching a cycle.
        </p>
      </Text>
      <Facts
        numbers
        gap="two"
        rows={[
          ["35%", "faster review cycle creation"],
          ["40%", "lower abandonment rate"],
          ["17%", "better user feedback"],
          ["8%", "more review cycles created"],
        ]}
      />
      <Facts
        gap="two"
        rows={[
          ["Role", "Product Designer, end to end"],
          ["Team", "1 product leader, 6 developers"],
          ["Disciplines", "Product strategy, experience research, interaction design"],
        ]}
      />
      <p className={s.two}>
        <b>About the project.</b> Reviews & 360s is the performance module in Mesh. Its settings help Head of Resources and HR managers
        build a complete performance feedback cycle from continuous inputs. I redesigned two parts of it end to end.
      </p>
      <figure className={s.two}>
        <Halves says={["The setup", "The dashboard"]}>
          <Picture name="setup" alt="The first page of the new setup, with its menu" />
          <Picture name="dashboard" alt="The page with all review cycles" />
        </Halves>
      </figure>
      <div className={s.half}>
        <p>
          <b>Review cycle creation flow.</b> From a twelve-page form to a guided, four-page setup.
        </p>
        <p>
          <b>Review settings dashboard.</b> Modular settings, calibration and scoring per cycle.
        </p>
      </div>
    </Part>
  );
}

export function ChallengePart() {
  return (
    <Part id="the-challenge">
      <Summarize
        title="The Challenge"
        short="The platform’s rigid review settings limited HR managers and burdened our CSMs with babysitting custom performance reviews."
      >
        <p>
          Say you’re a Head of People or an HR manager setting up a performance review for your organisation. The platform’s review cycle
          settings were uncategorised, and they didn’t give HR managers the freedom to build a cycle around their organisation’s philosophy.
          It also took a toll on our CSMs, who had to babysit cycle creation every time a company started a custom performance review.
        </p>
      </Summarize>
      <Facts
        rows={[
          ["HR managers", "Couldn’t shape a cycle around how their company runs reviews."],
          ["Our CSMs", "Had to hand-hold every custom review cycle from start to launch."],
        ]}
      />
      <Reviews name="Customer reviews of Mesh before the redesign" gap="two" height={348} list={BEFORE} />
    </Part>
  );
}

export function GoalsPart() {
  return (
    <Part id="goals">
      <h2>Goals</h2>
      <p className={s.none}>Four goals set at kickoff, each paired with what it delivered after launch.</p>
      <Scene
        show={(at) => <Goals at={at} />}
        label="Twelve pieces that turn into the result of each goal"
        says={["Large businesses, and the ones that adopted Views", "Twelve pages slide together into four", "Minutes to create a review cycle", "People who finish the setup"]}
        points={[
          <Goal key="1" name="Fit every company’s philosophy" result="52–64%" of="of large businesses adopted Views">
            Create a review cycle setup that caters to each organisation’s own way of running reviews.
          </Goal>,
          <Goal key="2" name="Plug and play, yet modular" result="12 → 4" of="pages to set up a review cycle">
            Categorise and redesign the existing settings so teams can use sensible defaults or take full modular control.
          </Goal>,
          <Goal key="3" name="Faster, more accurate setup" result="35%" of="faster creation, 18–22 down to 11–14 minutes">
            Help HR managers configure and launch review cycles with greater speed and accuracy.
          </Goal>,
          <Goal key="4" name="Fewer people dropping off" result="40%" of="lower abandonment, completion up to 78–83%">
            Significantly reduce drop-off by streamlining the whole review cycle creation experience.
          </Goal>,
        ]}
      />
    </Part>
  );
}

function Goal({ name, result, of, children }: { name: string; result: string; of: string; children: string }) {
  return (
    <>
      <p>
        <b>{name}.</b> {children}
      </p>
      <p>
        <b>{result}</b> {of}
      </p>
    </>
  );
}
