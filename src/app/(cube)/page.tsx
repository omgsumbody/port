import { preload } from "react-dom";
import PageLoader from "@/components/PageLoader";

// The home page itself is in the layout, because it stays there under About.
export default function HomePage() {
  preload("/home-cube/light.bin", { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" }); // what the cube mirrors (cube.ts)
  return <PageLoader />;
}
