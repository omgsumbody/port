import type { Metadata } from "next";
import Doc from "@/components/rabbit/sidepanel/Doc";

export const metadata: Metadata = {
  title: "Sidepanel, documented | Harsha Peddinti",
  description: "How one component of Rabbit, the design system of Mesh, is documented: its anatomy, its 94 tokens, its variants, where it is used, and what to do and not to do with it.",
};

export default function SidepanelPage() {
  return <Doc />;
}
