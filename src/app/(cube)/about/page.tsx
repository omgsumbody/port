import type { Metadata } from "next";
import AboutPage from "@/components/about-cube/AboutPage";

export const metadata: Metadata = { title: "About · Harsha Peddinti" };

export default function About() {
  return <AboutPage />;
}
