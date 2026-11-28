// Every word on the Maven case study page, in one place.

/** Sample review content used by the prototype: a product leader's goal. */
export const SAMPLE = {
  goal: "Ship self-serve onboarding and raise 30-day activation to 40%",
  question: "How did you complete this goal?",
  manager: "Priya",
  employee: "Harshal",
  rough:
    "Harshal led the onboarding project this quarter and kept the team moving. He ran the weekly reviews with design and engineering and made decisions quickly. Good work overall.",
  addition:
    " As a result, the new flow shipped on time and 30-day activation rose from 32% to 41%. Next quarter, I’d like him to bring support and sales into discovery earlier.",
  roughRephrase:
    "This quarter, Harshal led the onboarding project and kept the team moving. He ran weekly reviews with design and engineering and made decisions quickly and clearly. Strong work overall.",
  roughDirect:
    "Harshal led the onboarding project this quarter. He ran the weekly reviews with design and engineering and made decisions fast. Good work.",
  roughDiplomatic:
    "Harshal did a great job leading the onboarding project this quarter. He ran weekly reviews with design and engineering and made decisions quickly. Thank you for keeping the team moving.",
  improvedRephrase:
    "This quarter, Harshal led the onboarding project and kept the team moving with weekly design and engineering reviews and quick decisions. The new flow shipped on time, and 30-day activation rose from 32% to 41%. Next quarter, I’d like him to bring support and sales into discovery earlier.",
  improvedDirect:
    "Harshal led onboarding this quarter, ran weekly reviews with design and engineering, and decided fast. The flow shipped on time and 30-day activation rose from 32% to 41%. Next quarter: bring support and sales into discovery earlier.",
  improvedDiplomatic:
    "Harshal did excellent work leading onboarding this quarter. He ran weekly reviews with design and engineering and made decisions quickly, and the new flow shipped on time with 30-day activation rising from 32% to 41%. Next quarter, it would be great to see him bring support and sales into discovery a little earlier.",
  summary: [
    "Led the onboarding redesign from research to launch in one quarter",
    "30-day activation reached 41% within six weeks of launch",
    "Peers credit him with clear, fast calls in roadmap reviews",
    "Ran weekly design and engineering reviews to keep scope tight",
    "Could bring support and sales into discovery earlier",
  ],
};

export const HERO = {
  eyebrow: "Mesh.ai · AI co-pilot for performance reviews",
  title: "Maven",
  lede: "Leadership asked for an AI co-pilot in three weeks. I shipped two tools for the VC demo, the rest of the co-pilot two months later, and kept the manager the author of every word.",
  facts: [
    ["Role", "Lead Product Designer, the only designer on Maven"],
    ["Team", "1 product lead, 6 engineers, Mesh’s ML team"],
    ["Timeline", "3 weeks to the VC demo, 2 months to the full co-pilot"],
    ["Company", "Mesh.ai, about 150 people"],
  ] as [string, string][],
  stats: [
    { value: "60%", label: "less time per review form", up: false },
    { value: "215%", label: "improvement in feedback quality", up: true },
    { value: "$5,000", label: "saved per manager, up to", up: true },
  ],
  statsNote: "Published by Mesh for its enterprise customer DANA.",
};

export const WHAT = {
  body: "Maven is the AI co-pilot inside Mesh’s review form. A manager writes a few lines about a goal; Maven checks them against the four parts of useful feedback, rewords them, and changes their tone. It never writes into the manager’s draft. They decide what to keep.",
  tools: [
    { name: "Rephrasing", body: "Rewords the draft without changing what it says.", when: "VC demo, week 3", early: true },
    { name: "Tonality control", body: "Moves the same review more direct or more diplomatic.", when: "VC demo, week 3", early: true },
    { name: "Framework analysis", body: "Checks context, observation, impact and next steps.", when: "Within 2 months", early: false },
    { name: "Mesh Generated Summary", body: "Brings goals, past reviews, peer feedback, competencies and 1:1s into the form.", when: "Within 2 months", early: false },
    { name: "Maven Recommends", body: "Suggests talking points from the goal and competency metrics behind the question.", when: "Within 2 months, last", early: false },
  ],
};

export const PEOPLE = [
  { title: "Managers", body: "Write a review for every report, every cycle. The people Maven is for." },
  { title: "HR teams", body: "Buy Mesh and run the review cycle. They pay for manager time saved." },
  { title: "Employees", body: "Read the review. They get something they can act on." },
];

export const DECISIONS = [
  {
    title: "Gave the ask a number",
    body: "“An AI co-pilot” had no goal. I tied it to revenue: easier, faster, better reviews save the buyer money, and that sells Mesh.",
    where: "Story, stage 1",
    href: "#stage-1",
  },
  {
    title: "Shipped the two tools that only reword",
    body: "Rephrasing and tone change words the manager already wrote. Everything else makes a claim, and a claim has to be right first.",
    where: "Flows 1 and 2",
    href: "#flow-1",
  },
  {
    title: "Put Maven beside the review",
    body: "Inside the box, the manager’s words change under their hands. Beside it, the draft stays theirs and the panel has room for what ships next.",
    where: "Story, stage 4",
    href: "#stage-4",
  },
  {
    title: "One rule for every Maven surface",
    body: "It says it is Maven’s. The manager can say it is wrong. Nothing changes until they press a button.",
    where: "Story, stage 5",
    href: "#stage-5",
  },
  {
    title: "Made quality checkable",
    body: "A model can’t check “quality”. It can check four things: context, observation, impact and next steps.",
    where: "Flow 3",
    href: "#flow-3",
  },
  {
    title: "Maven never writes into the draft",
    body: "Maven generates. The manager copies what fits and edits it. Nothing is overwritten, so nothing needs undoing.",
    where: "Flow 1",
    href: "#flow-1",
  },
];

export const STAKEHOLDERS = [
  { who: "Leadership and the C-suite", role: "Asked for the co-pilot. Approved two tools for the demo and the panel design." },
  { who: "Product lead", role: "Wrote the PRD and owned the roadmap with me." },
  { who: "Engineering, six people", role: "Told us what three weeks could hold, then built every surface." },
  { who: "Mesh’s ML team", role: "Already building the models and running the research Maven stands on." },
  { who: "Sales and customer success", role: "Told me what buyers ask about: what it saves them." },
  { who: "Investors", role: "The demo audience. They liked it; we left with a feature expansion list." },
];

export type RailNote = {
  title: string;
  body: string;
  /** A variation we went through on the way to this decision. */
  iteration?: string;
  /** A principle or number behind it. */
  basis?: string;
};

export type FlowCopy = {
  id: string;
  n: number;
  name: string;
  title: string;
  intro: string;
  metrics: { value: string; label: string }[];
  notes: RailNote[];
};

export const FLOWS: FlowCopy[] = [
  {
    id: "flow-1",
    n: 1,
    name: "Rephrase",
    title: "From a rough review to a clearer one",
    intro: "A manager writes three sentences and opens Maven. It shows what the draft already does well, then rewords it. The manager decides what to keep.",
    metrics: [
      { value: "3.6", label: "edits per question before Maven" },
      { value: "38%", label: "of reviews were three words or fewer" },
      { value: "215%", label: "better feedback quality at DANA" },
    ],
    notes: [
      {
        title: "The placeholder teaches the rule",
        body: "Maven needs 15 characters to work with. The rule lives in the placeholder, not in a counter.",
        iteration: "Tried a character counter. Dropped it: it read like a word limit.",
      },
      {
        title: "The bird says what it does",
        body: "At 15 characters the icon slides left and “Improve with Maven” appears. The minimum only applies the first time.",
        iteration: "Started as the bird alone, explained by a tooltip. A variation read “Help me write”, but Maven doesn’t write the review. “Improve with Maven” says what it does.",
      },
      {
        title: "Maven opens where the review was",
        body: "It takes over the goal card, so the manager never leaves the question. First it shows what the draft already does well.",
        basis: "Beside the box won over in the box and under it. See stage 4.",
      },
      {
        title: "Analysed once, then pinned",
        body: "“Last analyzed” says it isn’t live. Analyze stays off until the draft changes, because the same text gets the same answer.",
        iteration: "Live analysis was dropped: the system would have to read every keystroke.",
      },
      {
        title: "Rephrase rewords. It never adds.",
        body: "While Maven works, everything else waits and Use This becomes Stop. Stopping says so in the panel.",
        basis: "Quality bar: meaning kept, nothing invented, the manager’s voice, tone as chosen, no verdicts.",
      },
      {
        title: "Labelled and highlighted",
        body: "Each response says what made it and marks what changed, so taking one sentence is quick.",
      },
      {
        title: "The manager moves the words",
        body: "Maven never writes into the draft. Copy, paste, edit: one more step, and the manager stays the author.",
        iteration: "Tried “Add to draft” and “Use as my answer”. Both took the choice away from the manager.",
        basis: "HAX Guideline 9, support efficient correction. PAIR: augment when the stakes are high.",
      },
      {
        title: "Use This finishes the answer",
        body: "It puts the draft into the review. No undo: it is the manager’s decision, and the draft stays saved in Maven for that question.",
      },
    ],
  },
  {
    id: "flow-2",
    n: 2,
    name: "Change tone",
    title: "Same facts, a different voice",
    intro: "The manager comes back to the same question. Maven has kept the draft. One slider moves the review more direct or more diplomatic without touching what it says.",
    metrics: [
      { value: "3.6", label: "edits per question: typed, deleted, retyped for tone" },
      { value: "~45 min", label: "on one review form before Maven" },
      { value: "60%", label: "less time per review form at DANA" },
    ],
    notes: [
      {
        title: "Maven remembers the question",
        body: "The draft is autosaved. A dot on the bird says work is in progress. Closing never asks to confirm.",
        basis: "HAX Guideline 12, remember recent interactions.",
      },
      {
        title: "The slider starts in the middle",
        body: "The middle is “as written”, so Apply stays off until the manager moves it. Nothing happens by accident.",
      },
      {
        title: "Direct to diplomatic, five stops",
        body: "Two named ends and three steps between. The words for each stop are the next iteration.",
      },
      {
        title: "The draft shows Maven at work",
        body: "A rotating gradient runs around the draft while Maven reads it. Every other action waits.",
        iteration: "Debated moving the motion to the panel, where the answer lands. Kept on the draft: it is what Maven is reading.",
      },
      {
        title: "Criticism stays criticism",
        body: "Tone changes how a review sounds, never what it says.",
        basis: "Quality bar, rule 4: tone as chosen.",
      },
      {
        title: "Copy what fits, then Use This",
        body: "The manager takes the warmer version, edits it, and finishes the answer.",
      },
    ],
  },
  {
    id: "flow-3",
    n: 3,
    name: "Analyze",
    title: "Checking what good means",
    intro: "A rewording reads better and still says little. Framework analysis checks four things, says what is missing in plain words, and checks again once the manager has added it.",
    metrics: [
      { value: "74%", label: "of reviews had no next step" },
      { value: "38%", label: "were three words or fewer" },
      { value: "20", label: "real reviews I scored by hand to set the bar" },
    ],
    notes: [
      {
        title: "Two of four",
        body: "Context and observation are there. Impact and next steps are missing, and Maven says so in plain words, not as a score.",
        iteration: "A score out of ten was the obvious version. It judges the manager and doesn’t say what to add.",
      },
      {
        title: "Only the manager knows the result",
        body: "The impact and the next step come from the manager. Maven can’t know them; it can only ask.",
      },
      {
        title: "Out of date, said out loud",
        body: "Once the draft changes, the pinned analysis says so and Analyze switches back on.",
      },
      {
        title: "Four of four",
        body: "“Well done, your draft is perfect!” Then Analyze switches off again until the next edit.",
        iteration: "Next: show the facts Mesh already has right under each missing part.",
      },
      {
        title: "Into the review",
        body: "Use This puts the finished review into the form. Three sentences became one the employee can act on.",
      },
    ],
  },
];

export type Stage = {
  id: string;
  n: number;
  name: string;
  claim: string;
  summary: string;
  body: string[];
};

export const STAGES: Stage[] = [
  {
    id: "stage-1",
    n: 1,
    name: "Frame the opportunity",
    claim: "The ask had a date and no goal.",
    summary: "The ask was “an AI co-pilot” in three weeks. I tied it to revenue and drew the line: AI never rates and never submits.",
    body: [
      "The ask from leadership was “an AI co-pilot”, with one detail: a VC demo in three weeks. No problem, no user, no finish line.",
      "I asked leadership, sales, customer success and the product lead one question: what does this demo have to prove? Investors had to see AI making Mesh easier to sell. Buyers ask one thing: what it saves them. The complaints on file said reviews take too long and say too little.",
      "So I drew one chain. Reviews that are easier, faster and better save the buyer money, and a product that saves money sells. Nobody asked me for revenue. I made it the goal anyway, and the product lead turned it into the PRD.",
      "Then the first question in Google’s PAIR guidebook: should AI do this job at all? Four jobs yes, two no. Deciding the rating and submitting the review stay with the manager.",
    ],
  },
  {
    id: "stage-2",
    n: 2,
    name: "Foundational research",
    claim: "Analytics showed where. Recordings showed why.",
    summary: "About 45 minutes per form, 3.6 edits per question, 64% of reviews paused midway. Twenty recordings showed why: a review breaks in five places.",
    body: [
      "No researcher and no time to recruit, but two tools already running. Mixpanel showed where managers struggled: about 45 minutes on a review form, 3.6 edits per question, and 64% of reviews paused midway. It couldn’t show why.",
      "So I went through 20 Hotjar recordings from annual review cycles, tagged every hesitation, and grouped the tags by stage. A review breaks in five places: recall, start, say something, wording, follow through.",
      "38% of reviews were three words or fewer. 74% had no next step. Ranked by what fixing each would set off, quality came first: better reviews give the AI more to draft from, which makes the next review easier, which makes it faster.",
    ],
  },
  {
    id: "stage-3",
    n: 3,
    name: "Define the AI’s role",
    claim: "Maven assists. The manager stays the author.",
    summary: "Two tools first, because they only reword. Everything that makes a claim had to be right first. COIN made quality checkable, and I scored 20 reviews by hand to set the bar.",
    body: [
      "None of us had shipped AI inside a form. I turned Google’s PAIR guidebook into a knowledge base the team worked from, and walked Microsoft’s HAX guidelines against our own screens.",
      "Mesh’s ML team was already building the models. With them and engineering, three weeks could hold two things: rephrasing and tonality control. Both only reword what the manager wrote. Everything else makes a claim, about the person or about the review, and a claim has to be right first. That became the roadmap.",
      "Leadership had asked for a co-pilot. I didn’t bring them a shorter list; I brought the loop. The trade: no summaries and no recommendations on stage, and everything shown would be real. They agreed.",
      "For the later tools, “quality” needed a definition a model could check: context, observation, impact, next steps. I scored 20 real reviews by hand against it to set the bar.",
    ],
  },
  {
    id: "stage-4",
    n: 4,
    name: "Prototype and test",
    claim: "Three directions went in. One came out.",
    summary: "In the box, under it, beside it. The panel beside the box won on the roadmap: only it had room for the co-pilot behind the demo.",
    body: [
      "I drew three places Maven could live: in the box, under the box, beside the box. Every direction went through build feasibility with engineering, then in front of the C-suite.",
      "In the box was fastest, but the manager’s words changed under their hands. Under the box was clear, and enough for two tools. Beside the box cost screen width.",
      "Beside the box won on the roadmap, not the demo: only a panel had room for the co-pilot waiting behind it. It became Maven’s design language, and nothing had to be redesigned when the rest arrived.",
    ],
  },
  {
    id: "stage-5",
    n: 5,
    name: "Responsible AI and launch reviews",
    claim: "One rule, before the first feature shipped.",
    summary: "These words go on someone’s record. Every Maven surface says it’s Maven, can be told it’s wrong, and changes nothing until the manager presses a button.",
    body: [
      "A review goes on a person’s record under the manager’s name. A wrong sentence from the AI is worse than no AI.",
      "So before the demo I set one rule for everything Maven would ever show. It says it is Maven’s. The manager can say it is wrong. Nothing changes until they press a button.",
      "Then I listed every way each tool could be wrong, and what the manager has in hand when it is. Maven can be wrong. The manager is never stuck with it.",
    ],
  },
  {
    id: "stage-6",
    n: 6,
    name: "Staged rollout",
    claim: "Three releases, not one launch.",
    summary: "The demo in week three, the rest of the co-pilot two months later, then Mesh’s price list.",
    body: [
      "Release one was the demo. Three weeks after the ask, rephrasing and tonality control were live in the product in front of investors. They liked it, and we left with a feature expansion list.",
      "Release two came two months later: framework analysis and summaries first, Maven Recommends last.",
      "Release three was the price list. Maven Assistant is in every Mesh plan; Maven Recommends and Maven Coach are in the $8 and $12 plans.",
    ],
  },
  {
    id: "stage-7",
    n: 7,
    name: "Measure and iterate",
    claim: "The numbers moved on the measures we started with.",
    summary: "60% less time per form, 215% better feedback quality, up to $5,000 saved per manager. Easier still has no number.",
    body: [
      "Mesh published three results for DANA: 60% less time per review form, a 215% improvement in feedback quality, and up to $5,000 saved per manager. Mesh credits AI rephrasing and analysis.",
      "Faster and better each have a number, and so does the saving they add up to. Easier doesn’t have one yet. If I did it again, I’d measure it from day one.",
      "And the loop closes inside the product. Summaries read previous reviews, so next cycle the summary opens with the review a manager just wrote.",
    ],
  },
];

export const CLOSING = "A co-pilot doesn’t have to arrive whole. It has to start the loop.";
