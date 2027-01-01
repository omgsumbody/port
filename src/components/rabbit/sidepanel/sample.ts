import type { HeaderProps } from "./Header";
import type { Panelled } from "./Panel";

// What is in the panel: the example of its library, word for word, and the one from Reviews.

const FACE = "/rabbit/panel/face.webp";
const AIM = "Customer satisfaction forms one of our pillars of our strategy. Achieving NPS of 30 means we are good head and recognised in our industry.";

export const GOAL: Panelled = {
  header: { eyebrow: "Key Result", icon: "flag", title: "Elevate our brand presence in order to attract new prospects and create a fiercely loyal customer following" },
  sections: [
    {
      label: "Overview",
      icon: "overview",
      inset: true,
      action: { label: "Check-in", icon: "check" },
      content: [
        [{ label: "Parent", value: "Elevate our brand presence in order to attract new prospects", icon: "goal", wide: true }, { label: "Timeline", value: "2023 Q1" }],
        [{ label: "Achieved Revenue", value: "$15 M" }, { label: "Target Revenue", value: "$30 M" }],
        [{ label: "Status", value: "On-track", tone: "success" }, { label: "Goal Quality", score: 76, tone: "danger", info: true }],
        { type: "progress", label: "Progress", value: 71, amount: "80%", caption: "Achieved", hint: "Click on the slider to Checkin" },
        { type: "chart", label: "Average Progress", axis: "Time", points: [["Apr 1", 0], ["Apr 8", 15], ["Apr 15", 15], ["Apr 29", 15], ["May 6", 16], ["May 13", 16], ["May 20", 44], ["May 27", 72]] },
        { type: "link", label: "View Milestone", icon: "milestone" },
      ],
    },
    {
      label: "Additional Info",
      icon: "info",
      content: [
        { type: "text", label: "Description", text: [`${AIM} ${AIM}`] },
        [{ label: "Contribution", value: "40%" }],
        [{ label: "Start by", value: "Jan 1, 2023" }, { label: "Due by", value: "Dec 31, 2023" }],
        [{ label: "Owner(s)", avatars: [FACE, FACE, FACE], more: 4 }, { label: "Collaborator(s)", avatars: [FACE, FACE, FACE], more: 4 }],
        [{ label: "Visibility", value: "Owners, Collaborators & their Managers", icon: "people", wide: true }],
        [{ label: "Tags", tags: ["Sprint 1", "Sprint 2", "Sprint 3"], wide: true }],
      ],
    },
    {
      label: "Tracking",
      icon: "tracking",
      content: [
        { type: "choice", label: "Tracking Type", options: ["Via Mesh", "Via Third party integrations"], value: 0 },
        [{ label: "Type", value: "Dependent" }, { label: "Type", value: "Sum" }],
        [{ label: "Metric Name", value: "Revenue" }, { label: "Measured with", value: "Currency ($)" }],
        [{ label: "Starting Value", value: "2 M" }, { label: "Target Value", value: "40 M" }],
      ],
    },
    { label: "Child Goal Alignment", icon: "child" },
    { label: "Parent Goal Alignment", icon: "parent" },
    { label: "Initiatives", icon: "initiatives" },
    { label: "Activities", icon: "activities", badge: 2 },
    {
      title: "Mesh Recommends",
      mark: "mesh",
      content: [{ type: "text", text: ["It seems like your goal is off track, ", "add a comment", " to share blockers in goal achievement, ", "call out dependancies", " or ", "request for help", " from someone else."] }],
    },
  ],
};

export const REVIEWS: Panelled = {
  header: { eyebrow: "My Company Reviews", icon: "flag", title: "Total Selected" },
  sections: [
    {
      title: "492 Employees",
      action: { label: "Start" },
      content: [
        { type: "option", label: "Complete Calibration and Enable Managers to Publish", says: "Employees whose calibration and publishing of reviews to managers not complete", count: "136 Employees" },
        { type: "option", label: "Complete Calibration and Publish to Employees", says: "Employees whose calibration and publishing of reviews not complete", count: "128 Employees", picked: true },
        { type: "option", label: "Complete Calibration", says: "Employees whose calibration is not complete", count: "36 Employees" },
        { type: "option", label: "Enable Managers to Publish", says: "Employees whose calibration is not complete", count: "52 Employees" },
        { type: "option", label: "Publish to Employees", says: "Employees whose publishing of reviews is not complete", count: "88 Employees" },
      ],
    },
  ],
};

/** The goal the first one is a part of: what a second panel on top would show. */
export const PARENT: Panelled = {
  header: { eyebrow: "Goal", icon: "flag", title: "Elevate our brand presence in order to attract new prospects" },
  sections: [
    {
      title: "Overview",
      inset: true,
      content: [[{ label: "Timeline", value: "2023 Q1" }, { label: "Status", value: "On-track", tone: "success" }], [{ label: "Achieved Revenue", value: "$15 M" }, { label: "Target Revenue", value: "$30 M" }]],
    },
  ],
};

const FLOW: HeaderProps = { type: "normal", eyebrow: "Goal · Product design", title: "Ship the new review calibration flow", placeholder: "Untitled goal", tags: ["On track"] };
/** SidepanelHeader in its variants and states. The number is how high it is. */
export const HEADERS: (HeaderProps & { name: string; high?: number })[] = [
  { ...FLOW, name: "Normal", high: 76 },
  { ...FLOW, name: "Normal, hover", state: "hover" },
  { ...FLOW, name: "Normal, focus", state: "focus" },
  { ...FLOW, name: "On-scroll", high: 64, type: "onscroll" },
  { ...FLOW, name: "Extended", high: 52, type: "extended", title: "Run two calibration pilots", breadcrumb: ["Goals", "Product design", "Calibration"] },
];
