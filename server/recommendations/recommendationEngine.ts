// Candidate mitigation recommendations per
// CyberQuant_SDD_Spec/08_scenarios_optimization/MITIGATION_RECOMMENDATION_SPEC.md.
// Cost and risk reduction come from the deterministic risk/scenario engines —
// nothing here is LLM-generated; only the `reason` narrative is a template.

import { assumptionsVersion, riskModelVersion, securityControls } from "../data/dataset";
import { currentFindings, resolveChain, controlStateFor } from "../data/graph";
import { assessFinding } from "../risk/readModel";
import { investmentFor } from "../scenarios/scenarioEngine";
import { formatINR } from "../../lib/format";
import type { ControlChangeSet } from "../risk/riskEngine";
import type { RecommendationRecord, VulnerabilityFinding } from "../data/types";
import type { FindingChain } from "../data/graph";

function priorityFor(finding: VulnerabilityFinding, riskReduction: number): RecommendationRecord["priority"] {
  if (finding.severity === "CRITICAL" || riskReduction >= 10_000_000) return "HIGH";
  if (finding.severity === "HIGH" || riskReduction >= 2_000_000) return "MEDIUM";
  return "LOW";
}

function priorityRank(p: RecommendationRecord["priority"]): number {
  return p === "HIGH" ? 3 : p === "MEDIUM" ? 2 : 1;
}

function buildReason(finding: VulnerabilityFinding, chain: FindingChain, controlName: string, riskReduction: number): string {
  const scenario = chain.threatScenarios[0];
  const scenarioText = scenario ? `the inferred "${scenario.name}" scenario` : "the associated threat scenario";
  return `${finding.title} on ${chain.asset.canonicalName} feeds ${scenarioText}, which reaches ${chain.service.name}. Deploying ${controlName} is modeled to reduce annualized loss exposure by ${formatINR(riskReduction)}.`;
}

let cache: RecommendationRecord[] | null = null;

export function generateRecommendations(): RecommendationRecord[] {
  if (cache) return cache;
  const recs: RecommendationRecord[] = [];
  let counter = 0;

  for (const finding of currentFindings()) {
    const chain = resolveChain(finding.findingId);
    if (!chain) continue;
    const category = chain.threatScenarios[0]?.category ?? "REMOTE_CODE_EXECUTION";

    const candidate = securityControls
      .filter((c) => (c.effectivenessByCategory[category] ?? 0) > 0)
      .map((c) => ({
        control: c,
        baseline: controlStateFor(c.controlId, chain.asset.assetId)?.coverage ?? 0,
      }))
      .filter((x) => x.baseline < 0.85)
      .sort((a, b) => (b.control.effectivenessByCategory[category] ?? 0) - (a.control.effectivenessByCategory[category] ?? 0))[0];

    if (!candidate) continue;

    const changeSet: ControlChangeSet = { enabledControls: [candidate.control.controlId] };
    const current = assessFinding(finding.findingId)!;
    const projected = assessFinding(finding.findingId, changeSet)!;
    const riskReduction = current.eal - projected.eal;
    if (riskReduction <= 1000) continue;

    const cost = investmentFor(changeSet);
    const rosi = cost > 0 ? riskReduction / cost : 0;
    counter += 1;

    recs.push({
      recommendationId: `REC-${String(counter).padStart(3, "0")}`,
      findingId: finding.findingId,
      assetId: chain.asset.assetId,
      serviceId: chain.service.serviceId,
      controlId: candidate.control.controlId,
      action: `Deploy ${candidate.control.name}`,
      reason: buildReason(finding, chain, candidate.control.name, riskReduction),
      currentEal: current.eal,
      projectedEal: projected.eal,
      riskReduction,
      cost,
      rosi,
      priority: priorityFor(finding, riskReduction),
      threatScenario: chain.threatScenarios[0]?.name ?? "Unspecified",
      provenanceType: "DERIVED",
      assumptionsVersion,
      modelVersion: riskModelVersion,
    });
  }

  cache = recs.sort((a, b) => priorityRank(b.priority) - priorityRank(a.priority) || b.rosi - a.rosi);
  return cache;
}

export function getRecommendation(recommendationId: string): RecommendationRecord | undefined {
  return generateRecommendations().find((r) => r.recommendationId === recommendationId);
}
