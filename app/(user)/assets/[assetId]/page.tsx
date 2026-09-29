import Link from "next/link";
import { notFound } from "next/navigation";
import { getAsset, findingsForAsset, getApplication, getService } from "../../../../server/data/graph";
import { assessAsset } from "../../../../server/risk/readModel";
import { MetricCard } from "../../../../components/ui/MetricCard";
import { LossBreakdownList, DriverList } from "../../../../components/risk/RiskBreakdown";
import { SeverityBadge, StatusBadge } from "../../../../components/ui/Badges";
import { FadeIn, StaggerGroup, StaggerItem } from "../../../../components/ui/FadeIn";

export default function AssetDetailPage({ params }: { params: { assetId: string } }) {
  const asset = getAsset(params.assetId);
  if (!asset) notFound();
  const application = getApplication(asset.applicationId);
  const service = application ? getService(application.serviceId) : undefined;
  const assessment = assessAsset(asset.assetId);
  const findings = findingsForAsset(asset.assetId);

  return (
    <div className="flex flex-col gap-6">
      <FadeIn>
        <p className="text-xs text-textSecondary">
          {service?.name} / {application?.name}
        </p>
        <h1 className="text-2xl font-bold tracking-tight">{asset.canonicalName}</h1>
        <p className="mt-1 text-sm text-textSecondary">
          {asset.type} · {asset.environment} · owner {asset.owner} · {asset.internetExposed ? "internet-exposed" : "internal only"}
          {asset.dataClassification && ` · data classification ${asset.dataClassification}`}
        </p>
      </FadeIn>

      <StaggerGroup className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StaggerItem>
          <MetricCard label="EAL" value="" numericValue={assessment.eal} format="inr" tone="accent" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="VaR95" value="" numericValue={assessment.var95} format="inr" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Risk Score" value={`${assessment.riskScore}/100`} tone={assessment.riskScore >= 70 ? "critical" : assessment.riskScore >= 45 ? "warning" : "success"} />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Criticality" value={`${Math.round(asset.criticality * 100)}%`} />
        </StaggerItem>
      </StaggerGroup>

      <div className="grid gap-4 lg:grid-cols-2">
        <FadeIn delay={0.1} className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-textPrimary">Risk drivers</h2>
          <DriverList drivers={assessment.drivers} />
        </FadeIn>
        <FadeIn delay={0.15} className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-textPrimary">Annualized loss breakdown</h2>
          <LossBreakdownList breakdown={assessment.lossBreakdown} />
        </FadeIn>
      </div>

      <FadeIn delay={0.2} className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Findings on this asset ({findings.length})</h2>
        <div className="flex flex-col divide-y divide-border">
          {findings.map((f) => (
            <div key={f.findingId} className="flex items-center justify-between gap-3 py-3">
              <div>
                <div className="text-sm font-medium text-textPrimary">{f.title}</div>
                <div className="text-xs text-textSecondary">{f.cveIdentifier} · first seen {new Date(f.firstSeenAt).toLocaleDateString("en-IN")}</div>
              </div>
              <div className="flex items-center gap-2">
                <SeverityBadge severity={f.severity} />
                <StatusBadge status={f.status} />
                <Link href={`/impact-explorer/${f.findingId}`} className="text-xs font-medium text-accent hover:underline">
                  Impact chain
                </Link>
              </div>
            </div>
          ))}
        </div>
      </FadeIn>
    </div>
  );
}
