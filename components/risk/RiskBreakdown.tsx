import { formatINR, formatPercent } from "../../lib/format";
import type { LossBreakdown, RiskDriver } from "../../server/data/types";

const LOSS_LABELS: Record<keyof LossBreakdown, string> = {
  downtimeLoss: "Downtime loss",
  lostRevenue: "Lost revenue",
  incidentResponse: "Incident response",
  recovery: "Recovery",
  regulatoryLegal: "Regulatory / legal",
  customerNotification: "Customer notification",
  secondaryImpact: "Secondary impact",
};

export function LossBreakdownList({ breakdown }: { breakdown: LossBreakdown }) {
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);
  return (
    <div className="flex flex-col gap-2">
      {(Object.keys(LOSS_LABELS) as (keyof LossBreakdown)[]).map((key) => (
        <div key={key} className="flex items-center justify-between text-sm">
          <span className="text-textSecondary">{LOSS_LABELS[key]}</span>
          <span className="font-medium text-textPrimary">{formatINR(breakdown[key])}</span>
        </div>
      ))}
      <div className="mt-1 flex items-center justify-between border-t border-border pt-2 text-sm font-semibold">
        <span>Expected loss magnitude</span>
        <span>{formatINR(total)}</span>
      </div>
    </div>
  );
}

export function DriverList({ drivers }: { drivers: RiskDriver[] }) {
  return (
    <div className="flex flex-col gap-2">
      {drivers.map((d) => (
        <div key={d.factor} className="flex items-center gap-3 text-sm">
          <span className="w-40 shrink-0 text-textSecondary">{d.factor}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg2">
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, d.contribution * 100)}%` }} />
          </div>
          <span className="w-12 shrink-0 text-right font-medium text-textPrimary">{formatPercent(d.contribution)}</span>
        </div>
      ))}
    </div>
  );
}
