import s from "@/components/case-study/case.module.css";
import { Facts, List, Part, Results, Sub, Table } from "@/components/case-study/pieces";
import Scene from "@/components/case-study/Scene";
import Summarize from "@/components/case-study/Summarize";
import { TEAMS } from "./numbers";
import Copilot from "./play/Copilot";
import Days from "./play/Days";
import Detach from "./play/Detach";
import MapOf from "./play/Map";
import Pages from "./play/Pages";
import Pairs from "./play/Pairs";
import Scores from "./play/Scores";
import Weeks from "./play/Weeks";
import Worth from "./play/Worth";
import { rate } from "./ui";

export default function Governance() {
  return (
    <Part id="governance">
      <h2>Governance</h2>
      <p className={s.none}>What I measure, what gets fixed first, what is new, and what comes next.</p>
      <Sub id="metrics">
        <Detach />
        <Summarize sub title="Metric tracking" short="The detachment rate tells me where a component doesn’t fit. It went from 4.30% to 2.78%, and it fell in every team.">
          <p>
            When a component doesn’t fit, a designer can <b>detach</b> an instance and change it freely. From then on it no longer follows the main
            component, and every later update passes it by.
          </p>
          <p>
            So I track the <b>detachment rate</b>: the detachments for every 100 insertions. A detachment isn’t always a mistake, sometimes somebody
            is just trying something out. But where they pile up, a component needs work.
          </p>
        </Summarize>
        <div className={s.four}>
          <Weeks />
        </div>
        <p>
          The rate was 4.30% in 2025 and is 2.78% in 2026. For every 1,000 insertions, that is 28 detachments instead of 43. It fell from
          quarter to quarter in 2025, and it has stayed at 3% or less since. And it fell in every team:
        </p>
        <Table
          heads={["", "2025", "2026"]}
          rows={TEAMS.map(([name, insertions, detachments, insertions2, detachments2]) => [name.replace(/ \[.*/, ""), rate(detachments, insertions), rate(detachments2, insertions2)])}
        />
        <div className={s.four}>
          <Scores />
        </div>
        <p>
          Not everybody needs the same numbers. So there is one scorecard for each reader, six numbers at most, and it says openly what isn’t
          measured yet. Figma counts what designers do with the library, but not what happens after the handoff.
        </p>
        <p>
          One number should lead all the others one day: the share of the product that is built with Rabbit. For that, the screens have to be
          counted, and not just the insertions.
        </p>
      </Sub>
      <Sub id="refinement">
        <MapOf />
        <Summarize sub title="Refinement" short="Four organisms make up 13% of the insertions and 28% of the detachments. They get fixed first.">
          <p>
            Four organisms make up 13% of all insertions and 28% of all detachments: the table header, the chart card, the drawer and the table
            row. They get fixed first. The filters, the select and the date picker come after them.
          </p>
          <p>
            What comes first is decided by the rate times the number of detachments. That is why the table row with 4.7% goes before the date picker
            with 5.4%. The button and the text field get used a lot and hardly ever detached, so I leave them alone.
          </p>
        </Summarize>
        <Table
          heads={["Fixed first", "Rate", "What I look into"]}
          rows={[
            ["Table header", "7.4%", "Columns that stay in place, sorting and filters that are missing"],
            ["Chart card", "7.4%", "Other kinds of charts, labels, long texts, empty and loading states"],
            ["Drawer", "6.6%", "Content that doesn’t fit, widths, actions, long forms"],
            ["Table row", "4.7%", "Cells that can’t be changed, components inside components, density"],
          ]}
        />
        <div className={s.four}>
          <Pairs />
        </div>
        <p>
          Fifteen components have a counterpart in the older library, going by their names. Fourteen of them are detached less often now. For the
          table header, the drawer and the date picker the rate fell by more than half. Only the select got worse.
        </p>
      </Sub>
      <Sub id="innovation">
        <Copilot />
        <Summarize sub title="Innovation" short="The newest components are bigger than ever: an AI panel with three states, and six templates that are whole pages.">
          <p>
            The AI panel is an organism that wasn’t there in 2025. It has three states, and each one is a variant: it suggests what to ask, it
            writes, and it shows where its answer comes from.
          </p>
          <p>
            All seven teams use it already, in 21 files. It brought a token of its own, copilot/surface/tint, which was applied 676 times.
          </p>
        </Summarize>
        <div className={s.four}>
          <Pages />
        </div>
        <p>
          Six components are <b>templates</b>, so whole pages. Setting up a review cycle is one of them, and so is a table with filters. A new
          screen starts from a template instead of an empty frame. That happened 2,030 times in 2026.
        </p>
      </Sub>
      <Sub id="impact">
        <Worth />
        <Summarize sub title="Impact" short="341 fewer detachments than at the old rate. At 15 minutes each, that is 85 hours of design work, and the bigger part is probably in the code.">
          <p>
            With the rate of 2025, the insertions of 2026 would have ended in 963 detachments. It was 622, so 341 fewer. What that is worth depends
            on how long it takes to put one right. At 15 minutes each, it is 85 hours of design work.
          </p>
          <p>
            The bigger part is probably in the code. There are twelve frontend engineers for seven designers, so whatever saves an engineer time
            counts almost twice. How much it saves isn’t measured yet, so this is only what it would come to, at 1,800 hours a year for each of
            them:
          </p>
        </Summarize>
        <Facts
          numbers
          rows={[
            ["1%", "of their time would be 216 hours a year"],
            ["3%", "would be 648 hours"],
            ["5%", "would be 1,080 hours"],
          ]}
        />
        <div className={s.two}>
          <h3>What these numbers can’t say</h3>
          <List
            items={[
              "That Rabbit is used less because there are fewer insertions. The components got bigger, so it takes fewer of them",
              "Why the rate fell. The library was rebuilt in that year, but other things may have changed as well",
              "How much money it saved. Nobody has measured the time yet",
            ]}
          />
        </div>
      </Sub>
      <Sub id="next">
        <Scene
          show={(at) => <Days at={at} />}
          says={["Days 1 to 15, one square is one day", "Days 16 to 30", "Days 31 to 60", "Days 61 to 90"]}
          label="Ninety days in four steps"
          around={(points) => (
            <Summarize
              sub
              title="The next 90 days"
              short="Make sure the numbers can be trusted, ask the designers, fix two components, and measure again. It takes 240 hours, and nobody new."
            >
              <p>
                This is my plan, and it still has to be approved. It takes 240 hours: a fifth of my time, and a bit less than a third of another
                product designer’s. Nobody new has to be hired.
              </p>
              <div className={s.below}>{points}</div>
            </Summarize>
          )}
          points={[
            <p key="1">
              <b>Trust the numbers.</b> Both versions get counted the same way, and whoever detaches something says why: a missing variant, not
              flexible enough, not found, not documented, a special case, or just trying something out.
            </p>,
            <p key="2">
              <b>Ask.</b> Five to seven interviews with designers, and a close look at 20 to 30 detachments. Out of that comes one list of what gets
              in the way.
            </p>,
            <p key="3">
              <b>Fix two components.</b> One table component, and either the drawer or the chart card. The same task gets done with the old and with
              the new one, to see whether it really is easier.
            </p>,
            <p key="4">
              <b>Measure again,</b> and tell the directors of design and engineering what came of it.
            </p>,
          ]}
        />
        <div className={s.two}>
          <Results
            heads={["", "Now", "Goal"]}
            rows={[
              { what: "Detachment rate", why: "Detachments for every 100 insertions", before: "2.78%", after: "2.50%" },
              { what: "Designers", why: "Use Rabbit every week", before: "Not measured", after: "6 of 7" },
              { what: "Time lost to detachments", why: "Of the two components that get fixed", before: "Not measured", after: "−15%" },
              { what: "Rework in the frontend", why: "After a handoff", before: "Not measured", after: "−10%" },
            ]}
          />
        </div>
      </Sub>
    </Part>
  );
}
