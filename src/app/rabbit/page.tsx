import type { Metadata } from "next";
import Rabbit from "@/components/rabbit/Rabbit";

export const metadata: Metadata = {
  title: "Rabbit, the design system of Mesh | Harsha Peddinti",
  description: "Rabbit is the design system I created and maintain at Mesh. In a year it went from 79 components to 47, and 31 of those are used by all seven teams, up from none.",
};

export default function RabbitPage() {
  return <Rabbit />;
}
