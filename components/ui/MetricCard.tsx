import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import clsx from "clsx";
import { AnimatedNumber, type NumberFormat } from "./AnimatedNumber";

export interface MetricCardProps {
  label: string;
  value: string;
  /**
   * When given with `format`, the value animates on mount/update instead of
   * rendering `value` statically. `format` is a format *name*, not a function
   * — this component (and its child AnimatedNumber) may be rendered from a
   * Server Component page, which cannot pass function props across the
   * server/client boundary.
   */
  numericValue?: number;
  format?: NumberFormat;
  hint?: string;
  trend?: { direction: "up" | "down"; label: string; good?: boolean };
  icon?: ReactNode;
  tone?: "default" | "critical" | "success" | "warning" | "accent";
}

const TONE_STYLES: Record<NonNullable<MetricCardProps["tone"]>, { text: string; iconBg: string; glow: string }> = {
  default: { text: "text-textPrimary", iconBg: "bg-bg3 text-textSecondary", glow: "" },
  critical: { text: "text-critical", iconBg: "bg-critical/10 text-critical", glow: "hover:shadow-glow-critical" },
  success: { text: "text-success", iconBg: "bg-success/10 text-success", glow: "hover:shadow-glow-success" },
  warning: { text: "text-warning", iconBg: "bg-warning/10 text-warning", glow: "" },
  accent: { text: "text-accent", iconBg: "bg-accent/10 text-accent", glow: "hover:shadow-glow-accent" },
};

export function MetricCard({ label, value, numericValue, format, hint, trend, icon, tone = "default" }: MetricCardProps) {
  const t = TONE_STYLES[tone];

  return (
    <div className={clsx("card card-interactive group relative overflow-hidden p-5", t.glow)}>
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: tone === "critical" ? "#EF4444" : tone === "success" ? "#22C55E" : tone === "accent" ? "#4CC9F0" : "transparent" }}
      />
      <div className="relative flex items-start justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-textSecondary">{label}</span>
        {icon && <span className={clsx("flex h-8 w-8 items-center justify-center rounded-lg", t.iconBg)}>{icon}</span>}
      </div>
      <div className={clsx("relative mt-2 text-2xl font-bold tracking-tight tabular-nums", t.text)}>
        {numericValue != null && format ? <AnimatedNumber value={numericValue} format={format} /> : value}
      </div>
      {(hint || trend) && (
        <div className="relative mt-2 flex items-center gap-2 text-xs text-textSecondary">
          {trend && (
            <span className={clsx("flex items-center gap-0.5 font-medium", trend.good ? "text-success" : "text-critical")}>
              {trend.direction === "up" ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
              {trend.label}
            </span>
          )}
          {hint && <span>{hint}</span>}
        </div>
      )}
    </div>
  );
}
