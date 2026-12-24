import Stage from "@/components/about-cube/Stage";

// The home page and About, which have the menu and the cube in common.
export default function CubeLayout({ children }: { children: React.ReactNode }) {
  return <Stage>{children}</Stage>;
}
