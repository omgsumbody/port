import type { ReactNode } from "react";
import s from "@/components/case-study/case.module.css";
import { q } from "@/components/case-study/pieces";
import r from "./review-settings.module.css";

/** A tile with two things in it, and a label under each of them. */
export default function Halves({ children, says, label }: { children: ReactNode; says: [ReactNode, ReactNode]; label?: string }) {
  return (
    <>
      <div className={`${s.tile} ${r.halves}`} style={{ height: q(290) }} {...(label && { role: "img", "aria-label": label })}>
        {children}
      </div>
      <figcaption className={`${s.small} ${r.halves} ${r.under}`}>
        {says.map((say, i) => (
          <span key={i}>{say}</span>
        ))}
      </figcaption>
    </>
  );
}
