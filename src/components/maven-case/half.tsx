import type { ReactNode } from "react";
import s from "@/components/case-study/case.module.css";
import { cx, q } from "@/components/case-study/pieces";
import c from "./maven.module.css";
import Piece from "./mesh/Piece";

/** Two of these stand next to each other in a tile's width. */
export const HALF = 458;

/** A small piece of Mesh's interface in a tile of its own. */
export const small = (height: number, by: number, what: ReactNode) => (
  <div className={cx(s.tile, c.small)} style={{ height: q(height) }}>
    <Piece by={by}>{what}</Piece>
  </div>
);

/** What stands under it. */
export const Titled = ({ title, children }: { title: string; children: ReactNode }) => (
  <p>
    <b>{title}</b>
    <br />
    {children}
  </p>
);
