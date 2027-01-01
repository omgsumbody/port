import type { Metadata, Viewport } from "next";
import StoriesLab from "@/components/stories/lab/StoriesLab";

export const metadata: Metadata = {
  title: "Story player · test bench",
  robots: { index: false, follow: false },
};

// Lets the player reach under the notch and home bar on phones; it pads itself with safe-area insets.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#f8f8f6",
};

export default function StoriesLabPage() {
  return <StoriesLab />;
}
