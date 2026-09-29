import { businessUnits, businessServices } from "../../../server/data/dataset";
import { assessBusinessUnit, assessService, assessOrganization } from "../../../server/risk/readModel";
import { MetricCard } from "../../../components/ui/MetricCard";
import { PageHeader } from "../../../components/ui/PageHeader";
import { FadeIn, StaggerGroup, StaggerItem } from "../../../components/ui/FadeIn";
import { formatINR } from "../../../lib/format";

export default function RiskIntelligencePage() {
  const org = assessOrganization();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Risk Intelligence" description="Aggregated risk from enterprise down to business unit and service, with full traceability to underlying findings." />

      <StaggerGroup className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StaggerItem>
          <MetricCard label="Enterprise EAL" value="" numericValue={org.eal} format="inr" tone="accent" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Enterprise VaR95" value="" numericValue={org.var95} format="inr" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Enterprise VaR99" value="" numericValue={org.var99} format="inr" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Risk Score" value={`${org.riskScore}/100`} tone={org.riskScore >= 70 ? "critical" : org.riskScore >= 45 ? "warning" : "success"} />
        </StaggerItem>
      </StaggerGroup>

      <div className="flex flex-col gap-4">
        {businessUnits.map((bu, i) => {
          const buAssessment = assessBusinessUnit(bu.businessUnitId);
          const services = businessServices.filter((s) => s.businessUnitId === bu.businessUnitId);
          if (buAssessment.eal === 0) return null;
          return (
            <FadeIn key={bu.businessUnitId} delay={i * 0.05} className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-textPrimary">{bu.name}</h2>
                  <p className="text-xs text-textSecondary">{bu.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-textPrimary">{formatINR(buAssessment.eal)}</div>
                  <div className="text-xs text-textSecondary">risk score {buAssessment.riskScore}/100</div>
                </div>
              </div>
              <div className="flex flex-col divide-y divide-border">
                {services.map((s) => {
                  const svcAssessment = assessService(s.serviceId);
                  if (svcAssessment.eal === 0) return null;
                  return (
                    <div key={s.serviceId} className="flex items-center justify-between py-2 text-sm">
                      <span className="text-textSecondary">{s.name}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-textSecondary">VaR95 {formatINR(svcAssessment.var95)}</span>
                        <span className="font-medium text-textPrimary">{formatINR(svcAssessment.eal)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </FadeIn>
          );
        })}
      </div>
    </div>
  );
}
