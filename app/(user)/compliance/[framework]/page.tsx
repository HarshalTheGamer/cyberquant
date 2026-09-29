import { notFound } from "next/navigation";
import { getFrameworkDetail } from "../../../../server/compliance/complianceService";
import { ComplianceStatusBadge } from "../../../../components/ui/Badges";
import { PageHeader } from "../../../../components/ui/PageHeader";

export default function ComplianceFrameworkPage({ params }: { params: { framework: string } }) {
  const detail = getFrameworkDetail(params.framework);
  if (!detail) notFound();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={detail.name} description="Requirement-level status with evidence and related controls." />

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="px-4 py-3">Requirement</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Evidence</th>
              <th className="px-4 py-3">Related controls</th>
              <th className="px-4 py-3">Last assessed</th>
            </tr>
          </thead>
          <tbody>
            {detail.requirements.map((r) => (
              <tr key={r.requirementId} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3">
                  <div className="font-medium text-textPrimary">{r.reference}</div>
                  <div className="text-xs text-textSecondary">{r.description}</div>
                </td>
                <td className="px-4 py-3">
                  <ComplianceStatusBadge status={r.status} />
                </td>
                <td className="px-4 py-3 text-textSecondary">{r.evidenceCount}</td>
                <td className="px-4 py-3 text-textSecondary">{r.relatedControls.join(", ") || "—"}</td>
                <td className="px-4 py-3 text-textSecondary">{new Date(r.lastAssessedAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
