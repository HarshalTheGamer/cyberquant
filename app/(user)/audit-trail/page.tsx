import { History } from "lucide-react";
import { queryAudit } from "../../../server/audit/auditService";
import { formatDate } from "../../../lib/format";
import { PageHeader } from "../../../components/ui/PageHeader";

export default function AuditTrailPage() {
  const records = queryAudit();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Audit Trail" description="Every ingestion, verification, calculation and configuration change, in order." />

      <div className="card p-5">
        <div className="flex flex-col divide-y divide-border">
          {records.map((r) => (
            <div key={r.auditRecordId} className="flex items-start gap-3 py-3">
              <History size={15} className="mt-0.5 shrink-0 text-textSecondary" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-textPrimary">{r.eventType.replace(/_/g, " ")}</span>
                  <span className="text-xs text-textSecondary">{formatDate(r.occurredAt)}</span>
                </div>
                <p className="mt-0.5 text-xs text-textSecondary">
                  {r.actorId} ({r.actorRole}){r.targetType && ` · ${r.targetType} ${r.targetId}`}
                </p>
                {r.details && <p className="mt-1 text-sm text-textSecondary">{r.details}</p>}
                {r.payloadHash && <p className="mt-1 font-mono text-xs text-textSecondary">Hash: {r.payloadHash.slice(0, 30)}…</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
