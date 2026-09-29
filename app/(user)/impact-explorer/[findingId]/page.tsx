import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Bug, Server, AppWindow, Building2, Landmark, Radio, Banknote, Calculator, ArrowRight } from "lucide-react";
import { resolveChain } from "../../../../server/data/graph";
import { assessFinding } from "../../../../server/risk/readModel";
import { getFindingsView } from "../../../../server/security/securityViewService";
import { FindingSwitcher } from "../../../../components/security/FindingSwitcher";
import { SeverityBadge, ProvenanceBadge, StatusBadge } from "../../../../components/ui/Badges";
import { LossBreakdownList, DriverList } from "../../../../components/risk/RiskBreakdown";
import { FadeIn, StaggerGroup, StaggerItem } from "../../../../components/ui/FadeIn";
import { formatINR, formatPercent } from "../../../../lib/format";

export default function ImpactExplorerPage({ params }: { params: { findingId: string } }) {
  const chain = resolveChain(params.findingId);
  if (!chain) notFound();
  const assessment = chain.finding.status !== "RESOLVED" ? assessFinding(params.findingId) : undefined;
  const allFindings = getFindingsView().filter((f) => f.status !== "RESOLVED");

  const steps = [
    { icon: Bug, title: chain.finding.cveIdentifier, subtitle: chain.finding.title, href: undefined as string | undefined },
    {
      icon: Server,
      title: chain.asset.canonicalName,
      subtitle: `Asset · ${chain.asset.type}${chain.asset.internetExposed ? " · internet-exposed" : ""}`,
      href: `/assets/${chain.asset.assetId}`,
    },
    { icon: AppWindow, title: chain.application.name, subtitle: "Application", href: undefined },
    { icon: Building2, title: chain.service.name, subtitle: `Business Service · criticality ${Math.round(chain.service.criticality * 100)}%`, href: undefined },
    { icon: Landmark, title: chain.businessUnit.name, subtitle: "Business Unit", href: undefined },
  ];

  return (
    <div className="flex flex-col gap-6">
      <FadeIn className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Impact Explorer</h1>
          <p className="mt-1 text-sm text-textSecondary">Technical finding → business consequence → financial risk, fully traceable.</p>
        </div>
        <FindingSwitcher current={params.findingId} findings={allFindings} />
      </FadeIn>

      <FadeIn delay={0.05} className="card relative overflow-hidden p-6">
        <div className="pointer-events-none absolute inset-0 bg-radial-fade opacity-60" />
        <div className="relative flex min-w-max items-center gap-1 overflow-x-auto pb-1">
          {steps.map((step, i) => {
            const content = (
              <div className="flex w-48 shrink-0 flex-col items-center gap-2 rounded-xl border border-border bg-bg2/80 px-3 py-4 text-center backdrop-blur transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-glow-accent">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <step.icon size={17} />
                </span>
                <div className="text-sm font-semibold text-textPrimary">{step.title}</div>
                <div className="text-xs text-textSecondary">{step.subtitle}</div>
              </div>
            );
            return (
              <div key={i} className="flex items-center gap-1">
                {step.href ? <Link href={step.href}>{content}</Link> : content}
                {i < steps.length - 1 && <ChevronRight size={18} className="shrink-0 text-accent/50" />}
              </div>
            );
          })}
        </div>
      </FadeIn>

      <StaggerGroup className="grid gap-4 lg:grid-cols-2">
        <StaggerItem className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-textPrimary">
            <Radio size={15} className="text-accentSecondary" /> Inferred threat scenarios
          </h2>
          <div className="flex flex-col gap-3">
            {chain.threatScenarios.map((t) => (
              <div key={t.scenarioId} className="rounded-lg border border-border bg-bg2 p-3 transition-colors hover:border-accentSecondary/30">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-medium text-textPrimary">{t.name}</span>
                  <ProvenanceBadge type={t.provenanceType} />
                </div>
                <p className="text-xs text-textSecondary">{t.description}</p>
                <p className="mt-2 text-xs text-textMuted">
                  Confidence {formatPercent(t.confidence)} · affects {chain.affectedServices.map((s) => s.name).join(", ")}
                </p>
              </div>
            ))}
          </div>
        </StaggerItem>

        <StaggerItem className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-textPrimary">
              <Calculator size={15} className="text-accent" /> Risk assessment
            </h2>
            <div className="flex items-center gap-2">
              <SeverityBadge severity={chain.finding.severity} />
              <StatusBadge status={chain.finding.status} />
            </div>
          </div>
          {assessment ? (
            <>
              <div className="mb-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-xs text-textSecondary">Probability</div>
                  <div className="font-semibold text-textPrimary">{formatPercent(assessment.probability)}</div>
                </div>
                <div>
                  <div className="text-xs text-textSecondary">EAL</div>
                  <div className="font-semibold text-accent">{formatINR(assessment.eal)}</div>
                </div>
                <div>
                  <div className="text-xs text-textSecondary">VaR95</div>
                  <div className="font-semibold text-textPrimary">{formatINR(assessment.var95)}</div>
                </div>
                <div>
                  <div className="text-xs text-textSecondary">Risk score</div>
                  <div className="font-semibold text-textPrimary">{assessment.riskScore}/100</div>
                </div>
              </div>
              <DriverList drivers={assessment.drivers} />
            </>
          ) : (
            <p className="text-sm text-textSecondary">This finding is resolved and no longer contributes to current risk.</p>
          )}
        </StaggerItem>
      </StaggerGroup>

      {assessment && (
        <FadeIn delay={0.1} className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-textPrimary">
            <Banknote size={15} className="text-success" /> Loss magnitude breakdown
          </h2>
          <LossBreakdownList breakdown={assessment.lossBreakdown} />
        </FadeIn>
      )}

      <FadeIn delay={0.15} className="flex justify-end">
        <Link
          href={`/scenarios?findingId=${chain.finding.findingId}`}
          className="group flex items-center gap-2 rounded-lg bg-accent-gradient px-5 py-2.5 text-sm font-semibold text-bg0 shadow-glow-accent transition-transform hover:scale-[1.02]"
        >
          Simulate remediation for this finding
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </FadeIn>
    </div>
  );
}
