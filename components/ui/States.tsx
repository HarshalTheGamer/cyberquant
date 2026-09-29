import type { ReactNode } from "react";
import { Loader2, Inbox, AlertTriangle } from "lucide-react";

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-textSecondary">
      <Loader2 className="animate-spin" size={16} />
      {label}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <Inbox className="mb-1 text-textSecondary" size={28} />
      <h3 className="text-sm font-medium text-textPrimary">{title}</h3>
      {description && <p className="max-w-md text-sm text-textSecondary">{description}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <AlertTriangle className="mb-1 text-critical" size={28} />
      <p className="text-sm text-textSecondary">{message}</p>
    </div>
  );
}
