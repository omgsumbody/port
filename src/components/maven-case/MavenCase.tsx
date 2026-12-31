"use client";

import Case from "@/components/case-study/Case";
import FlowsPart, { FLOWS } from "./Flows";
import IterationsPart, { QUESTIONS } from "./Iterations";
import NextPart, { NEXT } from "./Next";
import StoryPart, { STORY } from "./Story";
import SummaryPart from "./Summary";

const PARTS = [
  { id: "summary", name: "Summary" },
  { id: "flows", name: "Playable flows", subs: FLOWS },
  { id: "story", name: "Story", subs: STORY },
  { id: "iterations", name: "Iterations and reasonings", subs: QUESTIONS },
  { id: "next", name: "Things to look forward to", subs: NEXT },
];

/** Maven, the case study of Mesh.ai's co-pilot for performance reviews. */
export default function MavenCase() {
  return (
    <Case title="Maven" parts={PARTS}>
      <SummaryPart />
      <FlowsPart />
      <StoryPart />
      <IterationsPart />
      <NextPart />
    </Case>
  );
}
