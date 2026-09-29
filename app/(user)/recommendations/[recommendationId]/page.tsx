import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getRecommendation } from "../../../../server/recommendations/recommendationEngine";
import { resolveChain } from "../../../../server/data/graph";
import { PriorityBadge, ProvenanceBadge } from "../../../../components/ui/Badges";
import { MetricCard } from "../../../../components/ui/MetricCard";
import { PageHeader } from "../../../../components/ui/PageHeader";
import { FadeIn, StaggerGroup, StaggerItem } from "../../../../components/ui/FadeIn";
import { formatINR } from "../../../../lib/format";

export default function RecommendationDetailPage({ params }: { params: { recommendationId: string } }) {
  const rec = getRecommendation(params.recommendationId);
  if (!rec) notFound();
  const chain = resolveChain(rec.findingId);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={rec.action} description={`${rec.recommendationId} · addresses ${rec.threatScenario}`} action={<PriorityBadge priority={rec.priority} />} />

      <StaggerGroup className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StaggerItem>
          <MetricCard label="Current EAL" value="" numericValue={rec.currentEal} format="inr" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Projected EAL" value="" numericValue={rec.projectedEal} format="inr" tone="success" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Risk reduction" value="" numericValue={rec.riskReduction} format="inr" tone="success" />
        </StaggerItem>
        <StaggerItem>
          <MetricCard label="Cost / ROSI" value={`${formatINR(rec.cost)} · ${rec.rosi.toFixed(2)}x`} tone="accent" />
        </StaggerItem>
      </StaggerGroup>

      <FadeIn delay={0.1} className="card p-5">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-textPrimary">
          Reasoning <ProvenanceBadge type={rec.provenanceType} />
        </h2>
        <p className="text-sm text-textSecondary">{rec.reason}</p>
        {chain && (
          <p className="mt-3 text-xs text-textSecondary">
            Asset:{" "}
            <Link href={`/assets/${chain.asset.assetId}`} className="text-accent hover:underline">
              {chain.asset.canonicalName}
            </Link>{" "}
            · Service: {chain.service.name} · Business unit: {chain.businessUnit.name}
          </p>
        )}
        <p className="mt-3 text-xs text-textMuted">
          Model {rec.modelVersion} · assumptions {rec.assumptionsVersion}
        </p>
      </FadeIn>

      <FadeIn delay={0.15} className="flex gap-3">
        <Link
          href={`/scenarios?findingId=${rec.findingId}`}
          className="group flex items-center gap-2 rounded-lg bg-accent-gradient px-4 py-2 text-sm font-semibold text-bg0 shadow-glow-accent transition-transform hover:scale-[1.03]"
        >
          Simulate this control
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
        <Link href="/investment" className="rounded-lg border border-border bg-bg2 px-4 py-2 text-sm font-medium text-textPrimary transition-colors hover:border-accent">
          Add to budget optimizer
        </Link>
      </FadeIn>
    </div>
  );
}
