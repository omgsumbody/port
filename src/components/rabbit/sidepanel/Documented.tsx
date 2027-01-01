"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import s from "@/components/case-study/case.module.css";
import { Tile } from "@/components/case-study/pieces";
import { leave } from "@/components/home-cube/leave";

const PAGE = "/rabbit/sidepanel";

/** On the Rabbit page: a look at the documentation of one component, and the way to it. */
export default function Documented() {
  const router = useRouter();
  const open = (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    leave(PAGE, router.push, () => {});
  };
  return (
    <>
      <Tile>
        <a href={PAGE} onClick={open} tabIndex={-1} className="contents">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.picture} src="/rabbit/panel/documentation.webp" width={1784} height={1004} loading="lazy" alt="The documentation of the Sidepanel: its headings on the left, its anatomy in the middle, and the panel itself on the right, with a number at each part" />
        </a>
      </Tile>
      <div>
        <h3>Sidepanel</h3>
        <p>How one component is documented, from start to finish: what it is, its 94 tokens, its variants, where it is used, and what to do and not to do with it.</p>
      </div>
      <p>
        <a className={s.act} href={PAGE} onClick={open} onPointerEnter={() => router.prefetch(PAGE)}>
          Open the documentation
        </a>
      </p>
    </>
  );
}
