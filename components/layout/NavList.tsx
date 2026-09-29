"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  LayoutDashboard,
  Building2,
  FileText,
  Workflow,
  PieChart,
  Share2,
  ClipboardCheck,
  Wallet,
  Radio,
  Settings as SettingsIcon,
  TrendingUp,
  Radar,
  ShieldAlert,
  Server,
  Network,
  SlidersHorizontal,
  Lightbulb,
  FileCheck2,
  Bot,
  History,
  type LucideIcon,
} from "lucide-react";

interface NavEntry {
  href: string;
  label: string;
  icon: LucideIcon;
}

// Icon components are only ever referenced here, inside a Client Component —
// Server Components (app/admin/layout.tsx, app/(user)/layout.tsx) must not try
// to pass component references as props across the server/client boundary.
const ADMIN_NAV: NavEntry[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/onboarding", label: "Organization Model", icon: Building2 },
  { href: "/admin/documents", label: "Documents", icon: FileText },
  { href: "/admin/ingestion", label: "Ingestion Jobs", icon: Workflow },
  { href: "/admin/completeness", label: "Completeness", icon: PieChart },
  { href: "/admin/knowledge-graph", label: "Knowledge Graph", icon: Share2 },
  { href: "/admin/review", label: "Review Queue", icon: ClipboardCheck },
  { href: "/admin/financial-model", label: "Financial Model", icon: Wallet },
  { href: "/admin/sources", label: "Security Sources", icon: Radio },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

const USER_NAV: NavEntry[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/risk-intelligence", label: "Risk Intelligence", icon: TrendingUp },
  { href: "/predictive-analytics", label: "Predictive Analytics", icon: Radar },
  { href: "/security-posture", label: "Security Posture", icon: ShieldAlert },
  { href: "/assets", label: "Assets", icon: Server },
  { href: "/impact-explorer", label: "Impact Explorer", icon: Network },
  { href: "/scenarios", label: "Scenarios", icon: SlidersHorizontal },
  { href: "/recommendations", label: "Recommendations", icon: Lightbulb },
  { href: "/investment", label: "Investment", icon: Wallet },
  { href: "/compliance", label: "Compliance", icon: FileCheck2 },
  { href: "/knowledge-graph", label: "Knowledge Graph", icon: Share2 },
  { href: "/assistant", label: "AI Assistant", icon: Bot },
  { href: "/audit-trail", label: "Audit Trail", icon: History },
];

// Section-root routes (e.g. "/admin") are a literal path PREFIX of every
// sibling route ("/admin/documents", "/admin/review", ...). A naive
// `pathname.startsWith(item.href)` check would therefore light up "Overview"
// on every single admin page at the same time as the actual current page's
// item. Root routes require an exact match; only non-root items use prefix
// matching, so a dynamic child route (e.g. "/impact-explorer/F-1001") still
// highlights its parent nav entry.
function isActive(pathname: string, href: string, isRoot: boolean): boolean {
  if (isRoot) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavList({ area }: { area: "admin" | "user" }) {
  const pathname = usePathname() ?? "";
  const items = area === "admin" ? ADMIN_NAV : USER_NAV;
  const rootHref = area === "admin" ? "/admin" : "/dashboard";

  return (
    <nav className="flex flex-col gap-0.5">
      {items.map((item) => {
        const active = isActive(pathname, item.href, item.href === rootHref);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150",
              active ? "bg-accent/10 text-accent" : "text-textSecondary hover:bg-bg2 hover:text-textPrimary"
            )}
          >
            {active && (
              <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent shadow-glow-accent" />
            )}
            <Icon size={17} className={clsx("shrink-0 transition-transform", active && "drop-shadow-[0_0_6px_rgba(76,201,240,0.5)]", "group-hover:scale-110")} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
