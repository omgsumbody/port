import type { Viewport } from "next";
import Stage from "@/components/about-cube/Stage";

// On phones the pages and the stories reach under the notch and the home bar; they keep clear of them by themselves.
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#ffffff" };

// The home page and About, which have the menu and the cube in common.
export default function CubeLayout({ children }: { children: React.ReactNode }) {
  return <Stage>{children}</Stage>;
}
