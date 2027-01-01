"use client";

import Case from "@/components/case-study/Case";
import { FuturePart, LearningsPart } from "./Closing";
import { KickoffPart, ResearchPart, StrategyPart } from "./Discovery";
import ImpactPart from "./Impact";
import { DesignPart, DevelopmentPart, FlowPart, LaunchPart, SolutionsPart } from "./Making";
import { ChallengePart, GoalsPart, OverviewPart } from "./Opening";

const PARTS = [
  { id: "overview", name: "Overview" },
  { id: "the-challenge", name: "The Challenge" },
  { id: "goals", name: "Goals" },
  { id: "kickoff", name: "Kickoff & Early Insights" },
  { id: "research", name: "Research & Discovery" },
  { id: "strategy", name: "Strategy" },
  { id: "solutions", name: "Proposed Solutions & MVPs" },
  { id: "design", name: "Design & Iteration" },
  { id: "flow", name: "The final flow" },
  { id: "development", name: "Development" },
  { id: "launch", name: "The Launch" },
  { id: "impact", name: "Impact & Metrics" },
  { id: "learnings", name: "Challenges & Learnings" },
  { id: "future", name: "Future Evolution" },
];

export default function ReviewSettings() {
  return (
    <Case title="Review Settings" parts={PARTS}>
      <OverviewPart />
      <ChallengePart />
      <GoalsPart />
      <KickoffPart />
      <ResearchPart />
      <StrategyPart />
      <SolutionsPart />
      <DesignPart />
      <FlowPart />
      <DevelopmentPart />
      <LaunchPart />
      <ImpactPart />
      <LearningsPart />
      <FuturePart />
    </Case>
  );
}
