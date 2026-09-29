import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { generateRecommendations } from "../../../server/recommendations/recommendationEngine";
import { PriorityBadge } from "../../../components/ui/Badges";
import { EmptyState } from "../../../components/ui/States";
import { PageHeader } from "../../../components/ui/PageHeader";
import { StaggerGroup, StaggerItem } from "../../../components/ui/FadeIn";
import { formatINR } from "../../../lib/format";

export default function RecommendationsPage() {
  const recommendations = generateRecommendations();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Recommendations"
        description="Candidate mitigations, prioritized and quantified through the same risk engine that drives the dashboard — not guessed by the assistant."
      />

      {recommendations.length === 0 ? (
        <EmptyState title="No recommendations available" description="Recommendations are generated from current open findings." />
      ) : (
        <StaggerGroup className="flex flex-col gap-3">
          {recommendations.map((r) => {
            const reductionPct = r.currentEal > 0 ? (r.riskReduction / r.currentEal) * 100 : 0;
            return (
              <StaggerItem key={r.recommendationId}>
                <Link
                  href={`/recommendations/${r.recommendationId}`}
                  className="card card-interactive group flex flex-col gap-4 p-5 hover:border-accent/30 hover:shadow-glow-accent sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <PriorityBadge priority={r.priority} />
                      <span className="text-xs text-textMuted">{r.threatScenario} · {r.findingId}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-textPrimary">
                      <Zap size={14} className="text-accent" />
                      {r.action}
                    </div>
                    <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-bg2">
                      <div className="h-full rounded-full bg-gradient-to-r from-success to-accent transition-all duration-700" style={{ width: `${Math.min(100, reductionPct)}%` }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6 text-right sm:gap-8">
                    <div>
                      <div className="text-[10px] uppercase tracking-wide text-textMuted">Reduction</div>
                      <div className="font-mono text-sm font-semibold text-success">{formatINR(r.riskReduction)}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wide text-textMuted">Cost</div>
                      <div className="font-mono text-sm font-semibold text-textPrimary">{formatINR(r.cost)}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wide text-textMuted">ROSI</div>
                      <div className="font-mono text-sm font-semibold text-accent">{r.rosi.toFixed(1)}x</div>
                    </div>
                  </div>

                  <ArrowRight size={16} className="hidden shrink-0 text-textSecondary transition-transform group-hover:translate-x-1 sm:block" />
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      )}
    </div>
  );
}
