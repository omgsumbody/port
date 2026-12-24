import type { Metadata } from "next";
import PageLoader from "@/components/PageLoader";

export const metadata: Metadata = {
  title: "Home · cube test bench",
  robots: { index: false, follow: false },
};

// The one-screen home being worked out on the camo branch. The page itself is in the layout, because it stays there under
// About. The live home page is still src/app/page.tsx.
export default function HomeLabPage() {
  return <PageLoader />;
}
