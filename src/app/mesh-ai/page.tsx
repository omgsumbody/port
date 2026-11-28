"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Landing from "@/components/maven/Landing";
import FlowSection from "@/components/maven/FlowSection";
import Story from "@/components/maven/Story";
import MavenNav, { NAV_IDS, navLabel } from "@/components/maven/MavenNav";
import { FlowProgressProvider } from "@/components/maven/progress";
import { FLOWS } from "@/components/maven/content";
import { rephraseTour, toneTour, analyzeTour } from "@/components/maven/scripts";
import { Ending } from "@/components/v2/sections/Closing";

// Maven, the Mesh.ai case study: the overview, three flows that play themselves and can be
// taken over, then the story in seven stages.

const PLAY = [
  { flow: FLOWS[0], preset: "empty", script: rephraseTour },
  { flow: FLOWS[1], preset: "returning", script: toneTour },
  { flow: FLOWS[2], preset: "open", script: analyzeTour },
] as const;

function Divider() {
  return <div aria-hidden="true" className="my-24 h-px bg-chalk" />;
}

function Column({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-10 lg:px-16">
      <div className="mx-auto max-w-[1056px]">{children}</div>
    </div>
  );
}

export default function MavenCaseStudy() {
  const [active, setActive] = useState(NAV_IDS[0]);
  const jumping = useRef(false);

  // Highlight the section crossing the upper part of the viewport.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (jumping.current) return;
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    NAV_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const jump = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    jumping.current = true;
    if (NAV_IDS.includes(id)) setActive(id);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
    window.setTimeout(() => (jumping.current = false), 900);
  };

  // In-page links in the content (the hero button, the decision cards) glide like the nav.
  const onContentClick = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (a) jump(e, a.getAttribute("href")!.slice(1));
  };

  return (
    <FlowProgressProvider>
      <div className="flex min-h-screen bg-paper font-ui text-ink">
        <MavenNav active={active} onJump={jump} />

        <div className="min-w-0 flex-1">
          {/* Tablet: the side nav folds into a slim top bar */}
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-nav-rule bg-parchment px-10 lg:hidden">
            <Link href="/" aria-label="Home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logofull.svg" alt="Harsha Peddinti" className="h-9 w-auto" />
            </Link>
            <span className="text-sm text-ashen">{navLabel(active)}</span>
          </header>

          <main className="pt-16 lg:pt-24" onClick={onContentClick}>
            <section id="overview" aria-label="Overview" className="scroll-mt-24">
              <Column>
                <Landing />
              </Column>
            </section>

            {PLAY.map(({ flow, preset, script }) => (
              <div key={flow.id}>
                <Divider />
                <Column>
                  <FlowSection flow={flow} preset={preset} script={script} />
                </Column>
              </div>
            ))}

            <Divider />
            <Column>
              <Story />
            </Column>

            <div aria-hidden="true" className="mt-24 h-px bg-chalk" />
            <Ending />
          </main>
        </div>
      </div>
    </FlowProgressProvider>
  );
}
