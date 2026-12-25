"use client";

import { useState, type ReactNode } from "react";
import s from "./case.module.css";
import { PlusIcon } from "./icons";
import { Text } from "./pieces";

/** Something for the few who want to know it exactly. It opens under its name. */
export default function Drawer({ name, children }: { name: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" className={s.tool} aria-expanded={open} onClick={() => setOpen(!open)}>
        <PlusIcon />
        {name}
      </button>
      <div className={s.fold} data-shut={!open || undefined}>
        <div inert={!open}>
          <div className={s.below}>
            <Text>{children}</Text>
          </div>
        </div>
      </div>
    </div>
  );
}
