"use client";

import Case from "@/components/case-study/Case";
import Architecture from "./Architecture";
import Documentation from "./Documentation";
import Governance from "./Governance";
import Overview from "./Overview";

const PARTS = [
  { id: "overview", name: "Rabbit" },
  {
    id: "architecture",
    name: "Architecture",
    subs: [
      { id: "building", name: "Building" },
      { id: "tokens", name: "Styles and tokens" },
      { id: "approvals", name: "Approvals" },
      { id: "integration", name: "Integration" },
    ],
  },
  {
    id: "governance",
    name: "Governance",
    subs: [
      { id: "metrics", name: "Metric tracking" },
      { id: "refinement", name: "Refinement" },
      { id: "innovation", name: "Innovation" },
      { id: "impact", name: "Impact" },
      { id: "next", name: "The next 90 days" },
    ],
  },
  {
    id: "documentation",
    name: "Documentation",
    subs: [
      { id: "sidepanel", name: "Sidepanel" },
      { id: "use-cases", name: "Use cases" },
      { id: "handoff", name: "Dev handoff" },
      { id: "design-to-code", name: "Design to code" },
      { id: "motion", name: "Motion" },
    ],
  },
];

export default function Rabbit() {
  return (
    <Case title="Rabbit" parts={PARTS}>
      <Overview />
      <Architecture />
      <Governance />
      <Documentation />
    </Case>
  );
}
