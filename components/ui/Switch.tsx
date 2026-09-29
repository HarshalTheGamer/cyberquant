"use client";

import clsx from "clsx";

export function Switch({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={clsx(
        "relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200",
        checked ? "border-transparent bg-accent shadow-glow-accent" : "border-borderLight bg-bg3"
      )}
    >
      <span
        className={clsx(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-all duration-200 ease-out",
          checked ? "left-[22px]" : "left-0.5"
        )}
      />
    </button>
  );
}
