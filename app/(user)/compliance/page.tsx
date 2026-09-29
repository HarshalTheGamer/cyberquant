import Link from "next/link";
import { FileCheck2, ArrowUpRight } from "lucide-react";
import { listFrameworkSummaries } from "../../../server/compliance/complianceService";
import { assessOrganization } from "../../../server/risk/readModel";
import { formatINR, formatDateShort } from "../../../lib/format";
import { PageHeader } from "../../../components/ui/PageHeader";
import { FadeIn, StaggerGroup, StaggerItem } from "../../../components/ui/FadeIn";

export default function CompliancePage() {
  const frameworks = listFrameworkSummaries();
  const org = assessOrganization();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Compliance"
        description="Framework alignment and evidence trails — not a certification."
        action={
          <Link href="/compliance/reports" className="flex items-center gap-1.5 rounded-lg bg-accent-gradient px-4 py-2 text-sm font-semibold text-bg0 shadow-glow-accent transition-transform hover:scale-[1.03]">
            <FileCheck2 size={15} /> Generate Report
          </Link>
        }
      />

      <FadeIn delay={0.05} className="card p-4 text-sm text-textSecondary">
        Enterprise EAL currently exposed by findings behind compliance gaps: <span className="font-semibold text-textPrimary">{formatINR(org.eal)}</span>. Compliance and financial risk share the same underlying evidence — see each framework's related findings below.
      </FadeIn>

      <StaggerGroup className="grid gap-4 sm:grid-cols-2">
        {frameworks.map((f) => (
          <StaggerItem key={f.code}>
            <Link href={`/compliance/${f.code}`} className="card card-interactive flex h-full flex-col gap-3 p-5 hover:border-accent/40 hover:shadow-glow-accent">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-textPrimary">{f.name}</h2>
                <ArrowUpRight size={15} className="text-textSecondary" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-bg2">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${f.coveragePercent >= 80 ? "bg-success" : f.coveragePercent >= 50 ? "bg-warning" : "bg-critical"}`}
                    style={{ width: `${f.coveragePercent}%` }}
                  />
                </div>
                <span className="font-mono text-sm font-medium text-textPrimary">{f.coveragePercent}%</span>
              </div>
              <div className="flex items-center justify-between text-xs text-textSecondary">
                <span>{f.gapCount} gaps</span>
                <span>{f.evidenceCount} evidence items</span>
                <span>assessed {formatDateShort(f.lastAssessedAt)}</span>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </div>
  );
}
