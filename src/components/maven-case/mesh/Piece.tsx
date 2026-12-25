import type { CSSProperties, ReactNode } from "react";
import m from "./mesh.module.css";
import s from "./stage.module.css";

/** A small piece of Mesh's interface in a tile, `by` times as big as it really is. It can only be looked at. */
export default function Piece({ by = 1, wide = 360, children }: { by?: number; wide?: number; children: ReactNode }) {
  return (
    <div className={s.piece} inert>
      <div className={m.mesh} data-own="" style={{ width: wide, "--by": by } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}
