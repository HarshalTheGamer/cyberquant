import { listIngestionJobs } from "../../../server/admin/adminService";
import { formatDate } from "../../../lib/format";
import { PageHeader } from "../../../components/ui/PageHeader";

const STATUS_STYLE: Record<string, string> = {
  RUNNING: "bg-accent/15 text-accent",
  SUCCEEDED: "bg-success/15 text-success",
  FAILED: "bg-critical/15 text-critical",
  PARTIAL: "bg-warning/15 text-warning",
};

export default function IngestionJobsPage() {
  const jobs = listIngestionJobs();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Ingestion Jobs" description="Every organization-document and telemetry ingestion run, with full record counts." />

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="px-4 py-3">Job</th>
              <th className="px-4 py-3">Pipeline</th>
              <th className="px-4 py-3">Trigger</th>
              <th className="px-4 py-3">Started</th>
              <th className="px-4 py-3">Records (seen / inserted / updated / failed)</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.jobId} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3">
                  <div className="font-medium text-textPrimary">{j.jobId}</div>
                  <div className="text-xs text-textSecondary">{j.sourceOrDocument}</div>
                </td>
                <td className="px-4 py-3 text-textSecondary">{j.pipeline}</td>
                <td className="px-4 py-3 text-textSecondary">{j.trigger}</td>
                <td className="px-4 py-3 text-textSecondary">{formatDate(j.startedAt)}</td>
                <td className="px-4 py-3 text-textSecondary">
                  {j.recordsSeen} / {j.recordsInserted} / {j.recordsUpdated} / {j.recordsFailed}
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${STATUS_STYLE[j.status]}`}>{j.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
