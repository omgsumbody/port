import s from "@/components/case-study/case.module.css";
import { Part, Sub, Table } from "@/components/case-study/pieces";
import Summarize from "@/components/case-study/Summarize";
import Crowd from "./play/Crowd";
import Layers from "./play/Layers";
import Race from "./play/Race";
import Reach from "./play/Reach";
import Way from "./play/Way";

export default function Architecture() {
  return (
    <Part id="architecture">
      <h2>Architecture</h2>
      <p className={s.none}>How the library is built, who approves a component, and who uses it.</p>
      <Sub id="building">
        <Race />
        <Summarize sub title="Building" short="The library went from 79 small components to 47 bigger ones. A table row used to be put together from molecules, and is one organism now.">
          <p>
            A <b>component</b> is designed once, and every screen uses an <b>instance</b> of it, a copy that stays linked. When the main component
            changes, all its instances change with it.
          </p>
          <p>
            In 2025 Rabbit was a library of <b>molecules</b>: small components like a tag, an avatar or a button. It had a table header but no
            table row, so a row was put together from smaller ones, every time.
          </p>
          <p>
            In 2026 it is a library of <b>organisms</b>: a whole table row, a drawer, a chart card. The row is now the most used component of all,
            with 858 instances in 48 files. Designers insert a fifth less than before, and the screens hold almost as many instances.
          </p>
        </Summarize>
        <Table
          heads={["", "2025", "2026"]}
          rows={[
            ["Components in use", "79", "47"],
            ["Variants in use", "105", "117"],
            ["Insertions in a year", "27,906", "22,387"],
            ["Instances in use", "15,628", "15,307"],
          ]}
        />
      </Sub>
      <Sub id="tokens">
        <Layers />
        <Summarize sub title="Styles and tokens" short="Colour styles are gone, and so are raw values. Nearly every variable that gets applied now is a semantic or a component token.">
          <p>
            A <b>style</b> is a set of values with a name, like Heading / H3. A <b>variable</b> is a single value with a name. Rabbit had none at
            first. They came in as it grew, as <b>tokens</b> on three levels.
          </p>
          <p>
            A <b>primitive</b> says what a value is: color/brand/600. A <b>semantic</b> token says what it is for: action/primary-default. A{" "}
            <b>component token</b> says where it goes: button/bg/primary.
          </p>
          <p>
            Colour styles went from 853 insertions to 13, and primitives from 2,396 to 110. Component tokens went from 2,486 to 11,238. The
            drawer, the text editor, the timeline and the AI panel have their own now.
          </p>
        </Summarize>
        <div className={s.four}>
          <Reach />
        </div>
        <p>
          The levels decide how far a change goes. A primitive reaches everything that is built on it, a component token only the component it is
          named after. The two <b>modes</b> are new in 2026. One makes a whole screen compact, the other one makes it dark.
        </p>
      </Sub>
      <Sub id="approvals">
        <Way />
        <Summarize sub title="Approvals" short="A component gets into Rabbit once three features use it and it has passed my audit. An organism also needs a final sync with the director of design.">
          <p>
            Any pod can create its own version of a component. It only gets into Rabbit once at least three features use it, and then it comes to
            me.
          </p>
          <p>
            I audit its naming, its token architecture, how its variants are laid out, its cross dependencies, and its area of effect if it
            replaces something. For the table row, that would be 858 instances in 48 files. Then I build it.
          </p>
          <p>
            An atom that affects nothing else gets published right away. A big organism gets a final sync with the director of design first. Only I
            can edit and publish the library.
          </p>
        </Summarize>
      </Sub>
      <Sub id="integration">
        <Crowd />
        <Summarize sub title="Integration" short="In 2025 no component was used by all seven teams. In 2026 it is 31 of 47.">
          <p>
            In 2025 no component was used by all seven teams. In 2026 it is 31 of 47, and only two are used by fewer than four: a maintenance
            banner, and an experiment that sits in a single file.
          </p>
          <p>
            For the engineers, Rabbit is in Storybook, where the coded components are kept. It was built there once, and adapted again when the
            tokens came.
          </p>
          <p>
            No screen was rebuilt just for Rabbit. When one was being worked on anyway, its old components were swapped for the new ones wherever
            that was possible.
          </p>
        </Summarize>
      </Sub>
    </Part>
  );
}
