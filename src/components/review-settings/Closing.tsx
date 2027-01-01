import type { ReactNode } from "react";
import s from "@/components/case-study/case.module.css";
import { OutIcon } from "@/components/case-study/icons";
import { Drawn, Part, Text } from "@/components/case-study/pieces";
import { Stays } from "@/components/case-study/Scene";
import { Clean, Copies, Creep, Messy, Tabs, Wizard } from "./drawings/Learnings";
import { Ask, Change } from "./drawings/Next";
import Halves from "./Halves";

const ARGUMENTS: { title: string; about: string; pushback: string; stance: string; traded: string; drawn: ReactNode; says: [string, string]; label: string }[] = [
  {
    title: "The C-suite UI pushback",
    about: "Defending UI scalability: tabs vs. the “copy” model",
    pushback:
      "While we were conceptualising Views, executive leadership pushed hard for a tab-based setup. Their mental model was simple: give HR a separate tab for each department’s settings.",
    stance:
      "Tabs look great for three or four departments, but they break down at enterprise scale. Picture an HR admin working through dozens of tabs on a laptop: a horizontal-scrolling nightmare that forces repetitive manual setup.",
    traded:
      "I proposed a “Copy to selected” model instead. We traded the instant familiarity of tabs for a system that scales. It added a slight learning curve, but let admins push one baseline rule to 40 departments and matched their mental model better.",
    drawn: (
      <>
        <Tabs />
        <Copies />
      </>
    ),
    says: ["Tabs: one for every department", "Copy to selected: set one, copy it to the rest"],
    label: "On the left a tab for each of forty departments, on the right one department that is copied to all the others",
  },
  {
    title: "The technical feasibility trade-off",
    about: "The AI and GDPR pivot",
    pushback: "I pitched skipping manual setup entirely with a conversational AI interface. Product loved the vision.",
    stance:
      "Engineering and Legal gave us a reality check: our backend data wasn’t clean, and feeding unstructured employee records into an LLM created serious GDPR privacy risks.",
    traded:
      "We agreed to pause the AI work and fix the manual screens first. Enforcing strict, clean rules in the new design became the stepping stone needed to power that AI release safely next.",
    drawn: (
      <>
        <Messy />
        <Clean />
      </>
    ),
    says: ["The records we had", "Clean rules first, the AI release after"],
    label: "Untidy records, and the same records in order once there are clean rules",
  },
  {
    title: "The product management pushback",
    about: "Protecting simplicity against scope creep",
    pushback:
      "Once Product saw how fast the single-page Quick Wizard was for small businesses, there was immediate pressure to add “just a few more options”, like custom scoring weights and timeline overrides.",
    stance:
      "I drew a hard line to protect the wizard’s simplicity. Its whole value was zero-decision setup. Adding custom toggles back would slowly turn it back into the overwhelming twelve-step maze.",
    traded:
      "We kept a strict separation: businesses that wanted custom settings were routed to the advanced flow. We gave up “every feature on one page” to protect the 11-minute setup time for our core SMB users.",
    drawn: (
      <>
        <Creep />
        <Wizard />
      </>
    ),
    says: ["The wizard with just a few more options", "The wizard we kept, with nothing to decide"],
    label: "The Quick Wizard while more and more options pile up in it, and the one that has none",
  },
];

export function LearningsPart() {
  return (
    <Part id="learnings">
      <h2>Challenges & Learnings</h2>
      <p className={s.none}>Three moments where I had to hold a design line, and what we traded to do it.</p>
      {ARGUMENTS.map(({ title, about, pushback, stance, traded, drawn, says, label }, i) => (
        <Stays
          key={title}
          broad
          gap={i ? "four" : undefined}
          picture={
            <Halves says={says} label={label}>
              {drawn}
            </Halves>
          }
        >
          <Text>
            <p>
              <b>{title}.</b> {about}
            </p>
            <p>
              <b>Pushback.</b> {pushback}
            </p>
            <p>
              <b>My stance.</b> {stance}
            </p>
            <p>
              <b>Trade-off.</b> {traded}
            </p>
          </Text>
        </Stays>
      ))}
    </Part>
  );
}

export function FuturePart() {
  return (
    <Part id="future">
      <h2>Future Evolution</h2>
      <p className={s.none}>
        The clean data behind this redesign makes the next step possible: setting up and managing reviews in plain language.
      </p>
      <Drawn gap="two">
        <Ask />
      </Drawn>
      <p>
        <b>Conversational setup: the AI co-pilot.</b> Even with the streamlined Quick Wizard, an admin still clicks through a page of settings. The
        next evolution turns that into a conversation. Imagine an HR manager logging in and simply typing:
      </p>
      <p>
        <b>
          “I need to run a 360 performance review for the entire Engineering department starting next Monday, using our standard <span className="whitespace-nowrap">5-point</span> scale.”
        </b>
      </p>
      <p>
        Instead of navigating menus, the co-pilot understands the intent, securely queries the backend data we spent months organising, and
        generates a fully configured cycle draft for review.
      </p>
      <Drawn gap="four">
        <Change />
      </Drawn>
      <p>
        <b>Natural language search.</b> When you manage reviews for thousands of employees, finding one problem, like a missing manager or a late
        self-evaluation, is a real headache. Today HR managers hunt through complex filters and tables. The future replaces them with a
        conversational search bar. An HR manager could just ask:
      </p>
      <p>
        <b>“Update the Q4 review cycle to hide peers’ feedback names from their managers.”</b>
      </p>
      <p>
        It bypasses complex table manipulation entirely, so managers can surface and fix bottlenecks instantly in natural language.
      </p>
      <p className={s.four}>
        <b>
          We didn’t just redesign a twelve-step configuration maze; we dismantled a system that treated HR leaders like data-entry clerks.
        </b>
      </p>
      <p className={s.none}>My design philosophy is absolute: the burden of complexity belongs to the machine, never the human.</p>
      <p>
        <a className={s.act} href="https://www.linkedin.com/in/harshapeddinti/" target="_blank" rel="noopener noreferrer">
          I did. Will you? <OutIcon />
        </a>
      </p>
    </Part>
  );
}
