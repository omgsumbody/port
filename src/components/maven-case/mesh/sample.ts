// The example in every Maven screen: Priya reviews Harshal, who led an onboarding project. Maven's answers are written down
// here, so nothing is sent anywhere.

export const GOAL = "Ship self-serve onboarding and raise 30-day activation to 40%";
export const ASKS = "How did he complete this goal?";
export const RATING = "Exceeds Expectations";
export const TONES = ["Very direct", "Direct", "Neutral", "Diplomatic", "Very diplomatic"];
export const NEUTRAL = 2;

export type Fact = [where: string, what: string];
/** What Mesh already knows about him. */
export const NOTES: Fact[] = [
  ["Goal", "30-day activation reached 41%, above the 40% target"],
  ["Past review", "Could bring support and sales into discovery earlier"],
  ["Peer feedback", "Makes clear, fast calls in roadmap reviews"],
  ["Competency", "Mentored two associate PMs through their first launches"],
  ["1:1", "Wants to lead a bigger launch next"],
];

/** The four parts of a good review, and what to write about if one is missing. */
export type Part = { is: "context" | "observation" | "impact" | "next"; says: [string, string, string]; facts: Fact[] };
export const COIN: Part[] = [
  { is: "context", says: ["the ", "context", " of what Harshal worked on"], facts: [] },
  { is: "observation", says: ["what you ", "observed", " about his actions"], facts: [] },
  {
    is: "impact",
    says: ["the ", "impact", " of his work"],
    facts: [
      ["Goal", "30-day activation, 32% to 41%"],
      ["KPI", "18% fewer support tickets"],
      ["Task", "Shipped the new flow on time"],
    ],
  },
  {
    is: "next",
    says: ["suggestions for ", "next steps", ""],
    facts: [
      ["Competency", "Involve support and sales"],
      ["1:1", "Wants to lead a bigger launch"],
    ],
  },
];

export const FIRST = "Harshal led the onboarding project this quarter and kept the team moving.";
export const ROUGH = `${FIRST} He ran the weekly reviews with design and engineering and made decisions quickly. Good work overall.`;
export const BETTER =
  "This quarter, Harshal led the onboarding project and kept the team moving. He ran weekly reviews with design and engineering and made decisions quickly. As a result, the new flow shipped on time and 30-day activation rose from 32% to 41%. Next quarter, I’d like him to bring support and sales into discovery earlier.";

// The first of each for a review without impact and next steps, the second for one that has them.
const REPHRASED = [
  [
    "This quarter, Harshal led the onboarding project and kept the team moving. He ran weekly reviews with design and engineering and made decisions quickly and clearly. Strong work overall.",
    "Harshal took the lead on onboarding this quarter and kept the team moving. In weekly reviews with design and engineering, he made decisions quickly. Good work overall.",
  ],
  [
    "This quarter, Harshal led the onboarding project and kept the team moving with weekly design and engineering reviews and quick decisions. The new flow shipped on time, and 30-day activation rose from 32% to 41%. Next quarter, I’d like him to bring support and sales into discovery earlier.",
    "Harshal led onboarding this quarter. His weekly reviews with design and engineering kept decisions quick, so the new flow shipped on time and 30-day activation rose from 32% to 41%. Next quarter, I’d like him to bring in support and sales earlier.",
  ],
];
const TONED = [
  [
    "Harshal led onboarding this quarter. He ran the weekly reviews and decided fast. Good work.",
    "Harshal led the onboarding project this quarter. He ran the weekly reviews with design and engineering and made decisions fast. Good work.",
    "",
    "Harshal did a great job leading the onboarding project this quarter. He ran weekly reviews with design and engineering and made decisions quickly. Thank you for keeping the team moving.",
    "Harshal did a great job leading the onboarding project this quarter, and the whole team felt it. He ran thoughtful weekly reviews with design and engineering and made decisions quickly. I really appreciate how he kept everyone moving.",
  ],
  [
    "Harshal led onboarding and decided fast. The flow shipped on time. Activation rose from 32% to 41%. Next quarter: bring in support and sales earlier.",
    "Harshal led onboarding this quarter, ran weekly reviews with design and engineering, and decided fast. The flow shipped on time and 30-day activation rose from 32% to 41%. Next quarter: bring support and sales into discovery earlier.",
    "",
    "Harshal did excellent work leading onboarding this quarter. He ran weekly reviews with design and engineering and made decisions quickly, and the new flow shipped on time with 30-day activation rising from 32% to 41%. Next quarter, it would be great to see him bring support and sales into discovery a little earlier.",
    "Harshal did excellent work leading onboarding this quarter, and I’m grateful for it. He ran thoughtful weekly reviews with design and engineering, and the new flow shipped on time with 30-day activation rising from 32% to 41%. Next quarter, it would be lovely to see him bring support and sales into discovery a little earlier.",
  ],
];

/** Which of the four parts a review has. */
export const has = (text: string): Record<Part["is"], boolean> => ({
  context: text.trim().length >= 40,
  observation: /\b(led|ran|made|kept|built|shipped|wrote|helped|managed|designed|fixed|owned|mentored|took)\b/i.test(text),
  impact: /(as a result|rose|increased|grew|reached|led to|resulted|so that|\d+% to \d+%|\d+% fewer|on time)/i.test(text),
  next: /(next quarter|next year|going forward|next step|i’d like|i'd like|i would like|involve support|bigger launch|earlier)/i.test(text),
});
const full = (text: string) => (has(text).impact && has(text).next ? 1 : 0);
export const rephrased = (text: string, turn: number) => REPHRASED[full(text)][turn % 2];
export const toned = (text: string, tone: number) => TONED[full(text)][tone];

/** A rewording in pieces, with the words marked that weren't in the draft. */
export function changes(from: string, to: string) {
  const words = (text: string) => text.match(/\S+\s*/g) ?? [];
  const bare = (word: string) => word.toLowerCase().replace(/[^a-z0-9%]/g, "");
  const [a, b] = [words(from), words(to)];
  // how many words the two have in common from here on
  const same = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) same[i][j] = bare(a[i]) === bare(b[j]) ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
  const runs: { text: string; fresh: boolean }[] = [];
  for (let i = 0, j = 0; j < b.length; ) {
    const kept = i < a.length && bare(a[i]) === bare(b[j]);
    if (!kept && i < a.length && same[i + 1][j] >= same[i][j + 1]) {
      i++;
      continue;
    }
    const last = runs.at(-1);
    if (last && last.fresh === !kept) last.text += b[j];
    else runs.push({ text: b[j], fresh: !kept });
    if (kept) i++;
    j++;
  }
  return runs;
}
