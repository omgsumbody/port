import s from "@/components/case-study/case.module.css";
import { OutIcon } from "@/components/case-study/icons";
import { Facts, Part, Sub } from "@/components/case-study/pieces";
import Summarize from "@/components/case-study/Summarize";
import Code from "./play/Code";
import Docs from "./play/Docs";
import Motion from "./play/Motion";
import Spec from "./play/Spec";
import Documented from "./sidepanel/Documented";

export default function Documentation() {
  return (
    <Part id="documentation">
      <h2>Documentation</h2>
      <p className={s.none}>What a variant is for, what an engineer needs to know about it, and how it stays the same in code.</p>
      <Sub id="sidepanel">
        <Documented />
      </Sub>
      <Sub id="use-cases">
        <Docs />
        <Summarize sub title="Use cases" short="Every variant is documented by the place it belongs in. How often it gets inserted shows whether that is the place it is really used in.">
          <p>
            A <b>variant</b> is one version of a component. In 2026, 117 of them were in use. The documentation shows each one in the place it is
            meant for, because the question is never what a button looks like, but which one goes here.
          </p>
          <p>
            Next to it is how often it was inserted. More than half of all buttons are the medium one, primary or secondary. The big one is rare,
            with 84 of 1,255. If nobody ever picks a variant, it may not be needed.
          </p>
        </Summarize>
      </Sub>
      <Sub id="handoff">
        <Spec />
        <Summarize sub title="Dev handoff" short="Engineers get the Figma link and a sync. The spec is made of token names, so there is nothing left to measure.">
          <p>
            Engineers get the Figma link and a sync. What they find there is a name for each value, not a number: the space inside a card is
            card/padding/md. So there is nothing to measure, and a new padding only has to be changed in one place.
          </p>
        </Summarize>
        <Facts
          rows={[
            ["Padding", "card/padding/md, applied 716 times in 2026"],
            ["Background", "card/bg/default, applied 1,079 times"],
            ["Shadow", "The effect style Elevation / Card Shadow, applied 629 times"],
            ["Size", "SM, MD with a trend, LG with a line"],
          ]}
        />
      </Sub>
      <Sub id="design-to-code">
        <Code />
        <Summarize sub title="Design to code" short="A component has the same properties with the same names in Figma and in code, so what a designer picks is what an engineer types.">
          <p>
            The translation is one to one. A component has the same properties with the same names on both sides, and each token is one variable in
            the code. What a designer picks is what an engineer types, and nobody has to guess in between.
          </p>
          <p>The properties and tokens are the ones of the library. The code was written for this page.</p>
        </Summarize>
      </Sub>
      <Sub id="motion">
        <Motion />
        <div>
          <h3>Motion</h3>
          <p>
            A component has values for how it moves, like it has for its colour: a duration, and an easing for how it speeds up and slows down. None
            of these four takes longer than a third of a second.
          </p>
        </div>
        <p className={s.four}>
          <a className={s.act} href="https://www.linkedin.com/in/harshapeddinti/" target="_blank" rel="noopener noreferrer">
            I did. Will you? <OutIcon />
          </a>
        </p>
      </Sub>
    </Part>
  );
}
