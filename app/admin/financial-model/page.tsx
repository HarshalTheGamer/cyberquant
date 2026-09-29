import { financialParameters, securityControls, riskModelVersion, assumptionsVersion } from "../../../server/data/dataset";
import { formatINR } from "../../../lib/format";
import { PageHeader } from "../../../components/ui/PageHeader";
import { FadeIn } from "../../../components/ui/FadeIn";

export default function FinancialModelPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Financial Model" description={`Every assumption feeding risk calculations, versioned and source-labeled. Model ${riskModelVersion} · assumptions ${assumptionsVersion}.`} />

      <FadeIn className="card overflow-x-auto p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Financial parameters</h2>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="py-2 pr-4">Parameter</th>
              <th className="py-2 pr-4">Value</th>
              <th className="py-2 pr-4">Source type</th>
              <th className="py-2 pr-4">Source description</th>
              <th className="py-2 pr-4">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {financialParameters.map((p) => (
              <tr key={p.parameterId} className="border-b border-border/60 last:border-0">
                <td className="py-2 pr-4 font-medium text-textPrimary">{p.name}</td>
                <td className="py-2 pr-4 text-textSecondary">{p.unit.startsWith("INR") ? formatINR(p.value) : `${p.value} ${p.unit}`}</td>
                <td className="py-2 pr-4">
                  <span className={p.sourceType === "COMPANY_INPUT" ? "badge bg-success/15 text-success" : p.sourceType === "BENCHMARK" ? "badge bg-warning/15 text-warning" : "badge bg-accentSecondary/15 text-accentSecondary"}>
                    {p.sourceType.replace("_", " ")}
                  </span>
                </td>
                <td className="py-2 pr-4 text-textSecondary">{p.sourceDescription}</td>
                <td className="py-2 pr-4 text-textSecondary">{p.confidence ? `${Math.round(p.confidence * 100)}%` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </FadeIn>

      <FadeIn delay={0.1} className="card overflow-x-auto p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Control effectiveness profiles</h2>
        <p className="mb-3 text-xs text-textSecondary">Effectiveness applies per attack category, not as a universal enterprise percentage (see MODEL_ASSUMPTIONS.md).</p>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="py-2 pr-4">Control</th>
              <th className="py-2 pr-4">Implementation cost</th>
              <th className="py-2 pr-4">Effectiveness by category</th>
            </tr>
          </thead>
          <tbody>
            {securityControls.map((c) => (
              <tr key={c.controlId} className="border-b border-border/60 last:border-0">
                <td className="py-2 pr-4 font-medium text-textPrimary">{c.name}</td>
                <td className="py-2 pr-4 text-textSecondary">{formatINR(c.implementationCost)}</td>
                <td className="py-2 pr-4 text-textSecondary">
                  {Object.entries(c.effectivenessByCategory)
                    .map(([k, v]) => `${k.replace(/_/g, " ").toLowerCase()} ${Math.round(v * 100)}%`)
                    .join(" · ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </FadeIn>
    </div>
  );
}
