import { getCompleteness } from "../../../server/admin/adminService";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function CompletenessPage() {
  const completeness = getCompleteness();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Organization Model Completeness" description="A dimension is complete when required fields/relationships have sufficient coverage and confidence — not simply because a document exists." />

      <div className="card flex flex-col items-center gap-2 p-8 text-center">
        <div className="text-4xl font-semibold text-textPrimary">{completeness.overallPercent}%</div>
        <div className="text-sm text-textSecondary">Overall weighted completeness</div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Domain breakdown</h2>
        <div className="flex flex-col gap-3">
          {completeness.dimensions.map((d) => (
            <div key={d.name}>
              <div className="flex items-center justify-between text-sm">
                <span className="text-textSecondary">
                  {d.name} <span className="text-xs">(weight {Math.round(d.weight * 100)}%)</span>
                </span>
                <span className="font-medium text-textPrimary">{d.percent}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-bg2">
                <div className={d.percent >= 80 ? "h-full bg-success" : d.percent >= 50 ? "h-full bg-warning" : "h-full bg-critical"} style={{ width: `${d.percent}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Highest-value missing information</h2>
        <p className="mb-3 text-xs text-textSecondary">Ranked by expected effect on downstream risk-calculation quality.</p>
        <ol className="flex flex-col gap-2 text-sm">
          {completeness.highestValueMissing.map((m, i) => (
            <li key={m.item} className="flex items-center justify-between rounded-lg border border-border bg-bg2 px-3 py-2">
              <span className="text-textPrimary">
                {i + 1}. {m.item}
              </span>
              <span className={m.impact === "HIGH" ? "badge bg-critical/15 text-critical" : "badge bg-warning/15 text-warning"}>{m.impact}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
