"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, Info } from "lucide-react";
import clsx from "clsx";

/**
 * "Source of truth" affordance from FRONTEND_SPEC.md: any major number gets a
 * clickable explanation showing the inputs/evidence/model behind it.
 */
export function Disclosure({ label = "Why?", children }: { label?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
      >
        <Info size={13} />
        {label}
        <ChevronDown size={13} className={clsx("transition", open && "rotate-180")} />
      </button>
      {open && <div className="card mt-2 p-4 text-sm">{children}</div>}
    </div>
  );
}
