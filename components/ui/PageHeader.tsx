import type { ReactNode } from "react";
import { FadeIn } from "./FadeIn";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <FadeIn className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-textPrimary">{title}</h1>
        {description && <p className="mt-1 text-sm text-textSecondary">{description}</p>}
      </div>
      {action}
    </FadeIn>
  );
}
