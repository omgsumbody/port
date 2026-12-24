import { execFileSync } from "node:child_process";
import type { Metadata } from "next";
import AboutPage from "@/components/about-cube/AboutPage";

export const metadata: Metadata = { title: "About · Harsha Peddinti" };

/** What was last done to this site when it was built. */
function lastChange() {
  try {
    const [when, what] = execFileSync("git", ["log", "-1", "--format=%cI%n%s"], { encoding: "utf8" }).trim().split("\n");
    return { when, what };
  } catch {
    return undefined; // built somewhere without git
  }
}

export default function About() {
  return <AboutPage change={lastChange()} />;
}
