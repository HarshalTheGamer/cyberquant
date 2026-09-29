import { ShieldAlert, Building2, TrendingUp } from "lucide-react";
import { RadialGauge } from "../../../components/ui/RadialGauge";
import { AnimatedNumber } from "../../../components/ui/AnimatedNumber";
import { TrendChart } from "../../../components/risk/TrendChart";
import { ContributorsChart } from "../../../components/risk/ContributorsChart";
import { Disclosure } from "../../../components/ui/Disclosure";
import { LossBreakdownList, DriverList } from "../../../components/risk/RiskBreakdown";
import { FadeIn, StaggerGroup, StaggerItem } from "../../../components/ui/FadeIn";
import { formatINR } from "../../../lib/format";
import { getRiskSummary, getTrend, getTopContributors, getBusinessUnitRollup, getControlGapCount } from "../../../server/risk/readModel";
import { assessOrganization } from "../../../server/risk/readModel";
import { securityControls, controlStates } from "../../../server/data/dataset";

export default function DashboardPage() {
  const summary = getRiskSummary();
  const trend = getTrend();
  const contributors = getTopContributors();
  const buRollup = getBusinessUnitRollup();
  const orgAssessment = assessOrganization();
  const controlGaps = getControlGapCount();

  const first = trend[0].enterpriseEal;
  const last = trend[trend.length - 1].enterpriseEal;
  const changePercent = first > 0 ? ((last - first) / first) * 100 : 0;

  return (
    <div className="flex flex-col gap-6">
      <FadeIn>
        <h1 className="text-2xl font-bold tracking-tight">Enterprise Risk Overview</h1>
        <p className="mt-1 text-sm text-textSecondary">
          Last recalculated {new Date(summary.calculatedAt).toLocaleString("en-IN")} · model {summary.modelVersion}
        </p>
      </FadeIn>

      {/* Hero band */}
      <FadeIn delay={0.05} className="card relative overflow-hidden p-6">
        <div className="pointer-events-none absolute inset-0 bg-radial-fade" />
        <div className="relative flex flex-col items-center gap-8 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-6">
            <RadialGauge value={summary.riskScore} label="RISK SCORE" />
            <div>
              <span className="text-xs font-medium uppercase tracking-wide text-textSecondary">Enterprise Annualized Loss (EAL)</span>
              <div className="mt-1 font-mono text-4xl font-bold tabular-nums text-textPrimary">
                <AnimatedNumber value={summary.enterpriseEal} format="inr" />
              </div>
              <div className={`mt-1.5 flex items-center gap-1 text-xs font-medium ${changePercent <= 0 ? "text-success" : "text-critical"}`}>
                <TrendingUp size={13} className={changePercent <= 0 ? "rotate-180" : ""} />
                {Math.abs(changePercent).toFixed(1)}% vs. 8 weeks ago
              </div>
            </div>
          </div>
          <div className="grid w-full grid-cols-2 gap-4 border-t border-border pt-5 sm:w-auto sm:grid-cols-4 sm:border-t-0 sm:border-l sm:pl-8 sm:pt-0">
            <HeroStat label="VaR95" value={formatINR(summary.var95)} />
            <HeroStat label="Critical Assets" value={String(summary.criticalAssets)} />
            <HeroStat label="Critical Findings" value={String(summary.criticalFindings)} tone={summary.criticalFindings > 0 ? "critical" : undefined} />
            <HeroStat label="Control Gaps" value={String(controlGaps)} tone={controlGaps > 0 ? "warning" : undefined} />
          </div>
        </div>
      </FadeIn>

      <div className="grid gap-4 lg:grid-cols-3">
        <FadeIn delay={0.1} className="card p-5 lg:col-span-2">
          <h2 className="mb-1 text-sm font-semibold text-textPrimary">EAL &amp; VaR95 trend (8 weeks)</h2>
          <p className="mb-2 text-xs text-textSecondary">Solid: Enterprise EAL · Dashed: VaR95</p>
          <TrendChart points={trend} />
          <Disclosure label="Where does this number come from?">
            <p className="mb-3 text-textSecondary">
              Enterprise EAL is the sum of probability × expected loss magnitude across every currently open finding, aggregated through the organization graph (finding → asset → application → business service). VaR95 is the 95th percentile of a {5000}-iteration Monte Carlo simulation over the same portfolio.
            </p>
            <DriverList drivers={orgAssessment.drivers} />
          </Disclosure>
        </FadeIn>

        <FadeIn delay={0.15} className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-textPrimary">Top financial risk contributors</h2>
          <ContributorsChart contributors={contributors} />
        </FadeIn>
      </div>

      <StaggerGroup className="grid gap-4 lg:grid-cols-3">
        <StaggerItem className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-textPrimary">
            <Building2 size={15} className="text-accentSecondary" /> Risk by business unit
          </h2>
          <div className="flex flex-col gap-3">
            {buRollup
              .sort((a, b) => b.eal - a.eal)
              .map((bu) => (
                <div key={bu.businessUnitId}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-textSecondary">{bu.name}</span>
                    <span className="font-medium text-textPrimary">{formatINR(bu.eal)}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-bg2">
                    <div
                      className="h-full rounded-full bg-accentSecondary transition-all duration-700"
                      style={{ width: `${contributors.length ? Math.min(100, (bu.eal / (contributors[0]?.eal || 1)) * 100) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </StaggerItem>

        <StaggerItem className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-textPrimary">Annualized loss breakdown</h2>
          <LossBreakdownList breakdown={orgAssessment.lossBreakdown} />
        </StaggerItem>

        <StaggerItem className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-textPrimary">
            <ShieldAlert size={15} className="text-accent" /> Control coverage
          </h2>
          <div className="flex flex-col gap-3">
            {securityControls.map((c) => {
              const state = controlStates.find((s) => s.controlId === c.controlId);
              const coverage = state?.coverage ?? 0;
              return (
                <div key={c.controlId}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-textSecondary">{c.name}</span>
                    <span className="font-medium text-textPrimary">{Math.round(coverage * 100)}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-bg2">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${coverage < 0.5 ? "bg-critical" : coverage < 0.75 ? "bg-warning" : "bg-success"}`}
                      style={{ width: `${coverage * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </StaggerItem>
      </StaggerGroup>
    </div>
  );
}

function HeroStat({ label, value, tone }: { label: string; value: string; tone?: "critical" | "warning" }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-textSecondary">{label}</div>
      <div className={`mt-0.5 font-mono text-xl font-bold ${tone === "critical" ? "text-critical" : tone === "warning" ? "text-warning" : "text-textPrimary"}`}>
        {value}
      </div>
    </div>
  );
}
