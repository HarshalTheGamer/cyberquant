import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { NavList } from "./NavList";
import { SignOutButton } from "./SignOutButton";
import { DemoBadge } from "../ui/Badges";
import type { SessionUser } from "../../server/data/types";

export function Shell({
  area,
  user,
  areaLabel,
  children,
}: {
  area: "admin" | "user";
  user: SessionUser;
  areaLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-bg1 px-4 py-5">
        <div className="mb-6 flex items-center gap-2 px-2 text-accent">
          <ShieldCheck size={22} />
          <span className="font-mono text-xs tracking-[0.25em] text-textSecondary">CYBERQUANT</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavList area={area} />
        </div>
        <div className="mt-4 border-t border-border pt-3">
          <SignOutButton />
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-y-2 border-b border-border bg-bg1/60 px-6 py-3 backdrop-blur">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-textPrimary">NexaBank Financial Services</span>
            <span className="badge bg-bg2 text-textSecondary">{areaLabel}</span>
            <DemoBadge />
          </div>
          <div className="flex items-center gap-3 text-sm text-textSecondary">
            <span>{user.name}</span>
            <span className="badge bg-accent/15 text-accent">{user.role}</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-6 py-6">{children}</main>
      </div>
    </div>
  );
}
