import { useState } from "react";
import s from "@/components/case-study/case.module.css";
import Drawer from "@/components/case-study/Drawer";
import { Facts, Part, Picks, Results, Swap, Tile } from "@/components/case-study/pieces";
import { AFTER } from "./customers";
import Drops from "./drawings/Drops";
import Mixpanel from "./drawings/Mixpanel";
import Won from "./drawings/Won";
import Reviews from "./Reviews";

const MORE = "Mixpanel: widgets, events and properties";

export default function ImpactPart() {
  const [before, setBefore] = useState(false);
  return (
    <Part id="impact">
      <h2>Impact & Metrics</h2>
      <p className={s.none}>I defined success before launch, instrumented every step in Mixpanel, and measured the redesign against the old flow.</p>
      <p className={s.two}>
        <b>The outcome.</b> Overall impact of the Review Settings redesign, compared with the previous creation flow.
      </p>
      <Tile height={236}>
        <Won />
      </Tile>
      <p className={s.two}>
        <b>How success was measured.</b>
      </p>
      <div className={s.half}>
        <p>
          <b>User success</b>
        </p>
        <Facts
          far
          rows={[
            ["Efficiency", "Cycle setup time, step completion speed, backtracking frequency"],
            ["Effectiveness", "Completion rate, error frequency"],
            ["Confidence", "Post-task clarity, reduced hesitation"],
          ]}
        />
      </div>
      <div className={s.half}>
        <p>
          <b>Business and decisions</b>
        </p>
        <Facts
          far
          rows={[
            ["Adoption", "Views usage, preconfigured template usage, timeline engagement"],
            ["Independence", "Less CSM intervention, support ticket volume"],
            ["Behavioural signals", "Template overrides, reconfiguration patterns"],
          ]}
        />
      </div>
      <p>Instrumentation events were set up in Mixpanel to measure each metric and validate the decisions.</p>
      <Tile gap="two" height={330} say="Mixpanel: widgets I built to track it" label="The nine steps of the setup in Mixpanel, with the events they send">
        <Mixpanel />
      </Tile>
      <p className={s.four}>
        <b>The evidence.</b> Ranges measured over 30 to 60 days.
      </p>
      <div className={s.two}>
        <p>
          <b>Review cycle creation success.</b> Validating the usability improvement, before and after the redesign
        </p>
        <Results
          heads={["Metric and impact", "Before", "After", "Change"]}
          rows={[
            { what: "Completion rate", why: "Less friction", before: "58–62%", after: "78–83%", last: "+20 pts" },
            { what: "Median creation time", why: "Faster time on task", before: "18–22 min", after: <>11–14 <small>min</small></>, last: "−38%" },
            { what: "Step revisits per session", why: "Lower cognitive load", before: "2.6", after: "1.4", last: "−46%" },
            { what: "Drop-off per step", why: "Clearer configuration", before: "2", after: <>0.7 <small>median</small></>, last: "New" },
          ]}
        />
        <p className={`${s.small} ${s.below}`}>Ranges are the measured spread across 30 to 60 days. Change is calculated from range midpoints.</p>
      </div>
      <p className={s.four}>
        <b>Drop-off by step.</b> Where decision fatigue eased most
      </p>
      <Tile
        height={284}
        say={
          <Swap
            at={before ? 0 : 1}
            list={[
              "Of every hundred people, the light ones left at this step",
              "Of every hundred people, the grey ones used to leave here and now stay",
            ]}
          />
        }
        right={<Picks names={["Before", "After"]} at={before ? 0 : 1} onPick={(i) => setBefore(i === 0)} />}
      >
        <div role="img" aria-label="A hundred people at each of three steps, and the ones who left" className="w-full">
          <Drops before={before} />
        </div>
      </Tile>
      <Results
        heads={["Step and impact", "Before", "After", ""]}
        rows={[
          { what: "Elements setup", why: "Improved clarity", before: "~44%", after: "11–13%", last: "−32 pts" },
          { what: "Calibration setup", why: "Modular decision structure", before: "~19%", after: "9–11%", last: "−9 pts" },
          { what: "Timelines setup", why: "Better planning visibility", before: "~16%", after: "6–8%", last: "−9 pts" },
        ]}
      />
      <Drawer name={MORE}>
        <p>
          <b>Widgets I built.</b> Step time distribution, back navigation frequency, idle time tracker, tooltip and help interaction counter
        </p>
        <p className={s.events}>
          <b>Instrumentation_events.</b> cycle_creation_started (first_time), cycle_basic_settings (employee_count, review_design_used),
          reviewees_configured, reviewers_configured, templates_selected, calibration_configured, results_configured, timeline_reviewed,
          cycle_summary_viewed, cycle_launched
        </p>
        <p>
          <b>Filters and properties.</b> organization size, cycle type, views used, review design used, template type, creation time seconds
        </p>
      </Drawer>
      <div className={s.two}>
        <p>
          <b>Feature adoption.</b> Review design, Views, templates and timelines
        </p>
        <Results
          heads={["Feature and impact", "Adoption", ""]}
          rows={[
            { what: "Views configuration", why: "Validates the need to scale", after: "52–64%", last: "Large businesses" },
            { what: "Review design", why: "Reduced decision fatigue", after: "68–75%", last: "SMBs" },
            { what: "Template usage", why: "More efficient behaviour", after: "58–66%", last: "All cycles" },
            { what: "Timeline interactions", why: "Easier alignment", after: "70–78%", last: "Cycles that used it" },
          ]}
        />
      </div>
      <Drawer name={MORE}>
        <p>
          <b>Widgets I built.</b> Review design usage, SMBs vs LBs; Views configuration, SMBs vs LBs; Template frequencies; Timeline interaction
          rate
        </p>
        <p className={s.events}>
          <b>Instrumentation_events.</b> view_created, view_applied_to_cycle, view_edited, multi_view_used, defaults_loaded, defaults_modified,
          defaults_overridden, template_opened, template_adjusted, suggested_used, timeline_opened, timeline_reviewed
        </p>
        <p>
          <b>Filters and properties.</b> organization size, views size, views used, review design used, template type, creation time seconds
        </p>
      </Drawer>
      <p className={s.four}>
        <b>What customers said.</b> Reviews after launch
      </p>
      <Reviews name="Customer reviews of Mesh after launch" height={222} list={AFTER} />
    </Part>
  );
}
