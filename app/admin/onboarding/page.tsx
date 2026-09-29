import { organization, businessUnits, businessServices, financialParameters, complianceFrameworks } from "../../../server/data/dataset";
import { getCompleteness } from "../../../server/admin/adminService";
import { formatINR } from "../../../lib/format";
import { PageHeader } from "../../../components/ui/PageHeader";
import { FadeIn, StaggerGroup, StaggerItem } from "../../../components/ui/FadeIn";

export default function OrganizationModelPage() {
  const completeness = getCompleteness();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Organization Model" description="Verified baseline facts extracted from onboarding documents and admin input." />

      <FadeIn className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Organization summary</h2>
        <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <Field label="Name" value={organization.name} />
          <Field label="Industry" value={organization.industry} />
          <Field label="Region" value={organization.region} />
          <Field label="Annual revenue" value={formatINR(organization.annualRevenue)} />
          <Field label="Employees" value={organization.employeeCount.toLocaleString("en-IN")} />
          <Field label="Customers" value={organization.customerCount.toLocaleString("en-IN")} />
          <Field label="Security budget" value={formatINR(organization.securityBudget)} />
          <Field label="Model completeness" value={`${completeness.overallPercent}%`} />
        </div>
      </FadeIn>

      <FadeIn delay={0.08} className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Business units ({businessUnits.length})</h2>
        <StaggerGroup className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {businessUnits.map((bu) => (
            <StaggerItem key={bu.businessUnitId}>
              <div className="rounded-lg border border-border bg-bg2 p-3 transition-colors hover:border-accent/40">
                <div className="text-sm font-medium text-textPrimary">{bu.name}</div>
                <p className="mt-1 text-xs text-textSecondary">{bu.description}</p>
                <p className="mt-1 text-xs text-textSecondary">Owner: {bu.owner} · Criticality {Math.round(bu.criticality * 100)}%</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </FadeIn>

      <FadeIn delay={0.16} className="card overflow-x-auto p-5">
        <h2 className="mb-3 text-sm font-semibold text-textPrimary">Critical business services ({businessServices.length})</h2>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="py-2 pr-4">Service</th>
              <th className="py-2 pr-4">Criticality</th>
              <th className="py-2 pr-4">Downtime cost/hr</th>
              <th className="py-2 pr-4">RTO</th>
              <th className="py-2 pr-4">RPO</th>
            </tr>
          </thead>
          <tbody>
            {businessServices.map((s) => (
              <tr key={s.serviceId} className="border-b border-border/60 last:border-0">
                <td className="py-2 pr-4 font-medium text-textPrimary">{s.name}</td>
                <td className="py-2 pr-4 text-textSecondary">{Math.round(s.criticality * 100)}%</td>
                <td className="py-2 pr-4 text-textSecondary">{formatINR(s.downtimeCostPerHour)}</td>
                <td className="py-2 pr-4 text-textSecondary">{s.rtoHours}h</td>
                <td className="py-2 pr-4 text-textSecondary">{s.rpoHours}h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </FadeIn>

      <div className="grid gap-4 lg:grid-cols-2">
        <FadeIn delay={0.24} className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-textPrimary">Financial parameters</h2>
          <div className="flex flex-col divide-y divide-border text-sm">
            {financialParameters.map((p) => (
              <div key={p.parameterId} className="flex items-center justify-between py-2">
                <div>
                  <div className="text-textPrimary">{p.name}</div>
                  <div className="text-xs text-textSecondary">{p.sourceType} · {p.sourceDescription}</div>
                </div>
                <span className="font-medium text-textPrimary">
                  {p.unit.startsWith("INR") ? formatINR(p.value) : p.value.toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={0.3} className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-textPrimary">Applicable frameworks</h2>
          <div className="flex flex-col gap-2">
            {complianceFrameworks.map((f) => (
              <div key={f.frameworkId} className="flex items-center justify-between text-sm">
                <span className="text-textSecondary">{f.name}</span>
                <span className={f.applicable ? "badge bg-success/15 text-success" : "badge bg-textSecondary/15 text-textSecondary"}>
                  {f.applicable ? "Applicable" : "Not applicable"}
                </span>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-textSecondary">{label}</div>
      <div className="font-medium text-textPrimary">{value}</div>
    </div>
  );
}
