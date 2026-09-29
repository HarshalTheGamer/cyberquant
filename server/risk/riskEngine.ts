// Deterministic, explainable risk quantification per
// CyberQuant_SDD_Spec/07_risk_engine/RISK_ENGINE_SPEC.md.
//
// Principle enforced here: Likelihood and Loss Magnitude are modeled separately
// and multiplied into EAL. CVSS is never mapped directly to a rupee amount.
// Every number produced is traceable to the inputs computed below (see
// RiskAssessment.drivers / lossBreakdown), and nothing here is LLM-generated.

import { financialParameters, riskModelVersion, assumptionsVersion } from "../data/dataset";
import { controlStateFor, getControl, resolveChain } from "../data/graph";
import { seededRandom } from "../../lib/rng";
import type { LossBreakdown, RiskAssessment, RiskDriver, VulnerabilityFinding } from "../data/types";

export interface ControlChangeSet {
  enabledControls?: string[]; // control ids pushed to near-full deployment
  patchCoverage?: number; // override for CTRL-PATCH coverage, 0..1
  edrCoverage?: number; // override for CTRL-EDR coverage, 0..1
  remediationDelayDays?: number; // delay remediation by N days (increases probability)
}

const THREAT_ACTIVITY_BY_CATEGORY: Record<string, number> = {
  REMOTE_CODE_EXECUTION: 0.7,
  ACCOUNT_TAKEOVER: 0.6,
  DATA_EXPOSURE: 0.55,
  DEFACEMENT: 0.4,
  RANSOMWARE: 0.65,
};

const DOWNTIME_HOURS_BY_SEVERITY: Record<VulnerabilityFinding["severity"], number> = {
  CRITICAL: 18,
  HIGH: 10,
  MEDIUM: 5,
  LOW: 2,
};

const SEVERITY_MULTIPLIER: Record<VulnerabilityFinding["severity"], number> = {
  CRITICAL: 1.5,
  HIGH: 1.0,
  MEDIUM: 0.6,
  LOW: 0.3,
};

function param(name: string, fallback: number): number {
  return financialParameters.find((p) => p.name === name)?.value ?? fallback;
}

export function effectiveCoverage(controlId: string, assetId: string | undefined, changeSet?: ControlChangeSet): number {
  const baseline = controlStateFor(controlId, assetId)?.coverage ?? 0;
  if (!changeSet) return baseline;
  if (changeSet.enabledControls?.includes(controlId)) return Math.max(baseline, 0.95);
  if (controlId === "CTRL-PATCH" && changeSet.patchCoverage != null) return changeSet.patchCoverage;
  if (controlId === "CTRL-EDR" && changeSet.edrCoverage != null) return changeSet.edrCoverage;
  return baseline;
}

export function controlEffectFor(category: string, assetId: string | undefined, changeSet?: ControlChangeSet): number {
  const controls = getAllControlIds();
  let effect = 0;
  for (const controlId of controls) {
    const control = getControl(controlId);
    const perCategory = control?.effectivenessByCategory[category] ?? 0;
    if (perCategory <= 0) continue;
    const coverage = effectiveCoverage(controlId, assetId, changeSet);
    effect += perCategory * coverage;
  }
  return Math.min(0.9, effect);
}

function getAllControlIds(): string[] {
  return ["CTRL-MFA", "CTRL-PATCH", "CTRL-SEGMENT", "CTRL-EDR", "CTRL-BACKUP", "CTRL-PAM", "CTRL-MONITOR"];
}

function daysBetween(fromIso: string, toIso: string): number {
  return Math.max(0, (new Date(toIso).getTime() - new Date(fromIso).getTime()) / 86_400_000);
}

export interface FindingAssessmentInput {
  finding: VulnerabilityFinding;
  category: string;
  changeSet?: ControlChangeSet;
}

interface SingleAssessment {
  findingId: string;
  probability: number;
  expectedLossMagnitude: number;
  lossBreakdown: LossBreakdown;
  riskScore: number;
  driverContributions: Record<string, number>;
}

function assessSingleFinding({ finding, category, changeSet }: FindingAssessmentInput): SingleAssessment {
  const chain = resolveChain(finding.findingId);
  if (!chain) {
    throw new Error(`Cannot resolve organization chain for finding ${finding.findingId}`);
  }
  const { asset, affectedServices } = chain;
  const threatActivity = THREAT_ACTIVITY_BY_CATEGORY[category] ?? 0.5;

  const sevTerm = (finding.cvss / 10) * 0.5;
  const exploitTerm = finding.exploitability * 0.25;
  const exposureTerm = asset.internetExposed ? 0.15 : 0.04;
  const threatTerm = threatActivity * 0.1;
  const daysOpen = daysBetween(finding.firstSeenAt, finding.lastSeenAt);
  const ageTerm = finding.patchAvailable ? Math.min(daysOpen / 365, 1) * 0.05 : 0.02;

  let rawProbability = sevTerm + exploitTerm + exposureTerm + threatTerm + ageTerm;

  if (changeSet?.remediationDelayDays && finding.patchAvailable && finding.status !== "RESOLVED") {
    const delayFactor = 1 + Math.min(changeSet.remediationDelayDays, 180) / 180 /* fraction of 6mo */ * 0.15;
    rawProbability *= delayFactor;
  }
  rawProbability = clamp(rawProbability, 0.03, 0.97);

  const controlEffect = controlEffectFor(category, asset.assetId, changeSet);
  const probability = clamp(rawProbability * (1 - controlEffect), 0.01, 0.97);

  const downtimeHours = DOWNTIME_HOURS_BY_SEVERITY[finding.severity];
  const severityMultiplier = SEVERITY_MULTIPLIER[finding.severity];
  const downtimeCostSum = affectedServices.reduce((s, svc) => s + svc.downtimeCostPerHour, 0);
  const downtimeLoss = downtimeHours * downtimeCostSum;
  const revenueSum = affectedServices.reduce((s, svc) => s + (svc.revenueDependencyPerDay ?? 0) / 24, 0);
  const lostRevenue = downtimeHours * revenueSum;
  const incidentResponse = param("Base incident response cost (critical)", 2_000_000) * severityMultiplier;
  const recovery = 1_500_000 * severityMultiplier;

  let regulatoryLegal = 0;
  let customerNotification = 0;
  const regBenchmark = param("Regulatory penalty benchmark — critical incident", 50_000_000);
  if (category === "DATA_EXPOSURE") {
    // Scale exposure by the asset's own criticality rather than a flat count
    // per classification — a lower-criticality secondary database plausibly
    // holds a smaller slice of the customer base than the core system of record,
    // even when both carry the same PII/PCI tag.
    const baseRecords = asset.dataClassification === "PCI" ? 180_000 : asset.dataClassification === "PII" ? 220_000 : 40_000;
    const recordsAffected = Math.round(baseRecords * asset.criticality);
    const costPerRecord =
      asset.dataClassification === "PCI"
        ? param("Cost per PCI record exposed", 250)
        : param("Cost per PII record exposed", 150);
    customerNotification = recordsAffected * costPerRecord;
    regulatoryLegal = regBenchmark * (severityMultiplier / 1.5);
  } else {
    const regulated = affectedServices.some((s) => (s.regulatorySensitivity ?? 0) > 0.7);
    regulatoryLegal = (regulated ? regBenchmark * 0.3 : 0) * (severityMultiplier / 1.5);
  }
  const secondaryImpact = 0.08 * (downtimeLoss + lostRevenue);

  const lossBreakdown: LossBreakdown = {
    downtimeLoss,
    lostRevenue,
    incidentResponse,
    recovery,
    regulatoryLegal,
    customerNotification,
    secondaryImpact,
  };
  const expectedLossMagnitude = Object.values(lossBreakdown).reduce((a, b) => a + b, 0);

  const exposureScoreTerm = (asset.internetExposed ? 1 : 0.3) * asset.criticality;
  const vulnTerm = finding.cvss / 10;
  const controlGapTerm = 1 - controlEffect;
  const criticalityTerm = Math.max(...affectedServices.map((s) => s.criticality));
  const weighted = {
    "Internet exposure": 0.25 * exposureScoreTerm,
    "Vulnerability severity (CVSS)": 0.25 * vulnTerm,
    "Threat activity": 0.15 * threatActivity,
    "Control gaps": 0.2 * controlGapTerm,
    "Business service criticality": 0.15 * criticalityTerm,
  };
  const riskScore = Math.round(100 * Object.values(weighted).reduce((a, b) => a + b, 0));

  return {
    findingId: finding.findingId,
    probability,
    expectedLossMagnitude,
    lossBreakdown,
    riskScore: clamp(riskScore, 0, 100),
    driverContributions: weighted,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = clamp(Math.ceil((p / 100) * sorted.length) - 1, 0, sorted.length - 1);
  return sorted[idx];
}

function emptyLossBreakdown(): LossBreakdown {
  return {
    downtimeLoss: 0,
    lostRevenue: 0,
    incidentResponse: 0,
    recovery: 0,
    regulatoryLegal: 0,
    customerNotification: 0,
    secondaryImpact: 0,
  };
}

export interface AssessScopeOptions {
  changeSet?: ControlChangeSet;
  categoryByFindingId?: Record<string, string>;
  iterations?: number;
}

/**
 * Assess a scope (finding / asset / service / business unit / organization) by
 * summing per-finding EAL and running a portfolio Monte Carlo simulation for
 * VaR95/VaR99. The same function serves every aggregation level in
 * RISK_ENGINE_SPEC.md — callers just choose which findings belong to the scope.
 */
export function assessScope(
  scopeType: RiskAssessment["scopeType"],
  scopeId: string,
  findings: VulnerabilityFinding[],
  options: AssessScopeOptions = {}
): RiskAssessment {
  const iterations = options.iterations ?? 5000;
  if (findings.length === 0) {
    return {
      assessmentId: `RA-${scopeId}-${Date.now()}`,
      scopeType,
      scopeId,
      probability: 0,
      expectedLossMagnitude: 0,
      eal: 0,
      var95: 0,
      var99: 0,
      riskScore: 0,
      drivers: [],
      lossBreakdown: emptyLossBreakdown(),
      calculatedAt: new Date().toISOString(),
      modelVersion: riskModelVersion,
      assumptionsVersion,
    };
  }

  const perFinding = findings.map((finding) => {
    const category = options.categoryByFindingId?.[finding.findingId] ?? primaryCategoryFor(finding.findingId);
    return assessSingleFinding({ finding, category, changeSet: options.changeSet });
  });

  const eal = perFinding.reduce((s, f) => s + f.probability * f.expectedLossMagnitude, 0);

  const rand = seededRandom(`${scopeId}:${JSON.stringify(options.changeSet ?? {})}`);
  const samples: number[] = [];
  for (let i = 0; i < iterations; i++) {
    let total = 0;
    for (const f of perFinding) {
      const occurred = rand() < f.probability;
      if (occurred) {
        const variedLoss = f.expectedLossMagnitude * (0.6 + rand() * 0.8);
        total += variedLoss;
      }
    }
    samples.push(total);
  }
  samples.sort((a, b) => a - b);
  const var95 = percentile(samples, 95);
  const var99 = percentile(samples, 99);

  const riskScore =
    eal > 0
      ? Math.round(perFinding.reduce((s, f) => s + f.riskScore * ((f.probability * f.expectedLossMagnitude) / eal), 0))
      : Math.round(perFinding.reduce((s, f) => s + f.riskScore, 0) / perFinding.length);

  const lossBreakdown = perFinding.reduce<LossBreakdown>((acc, f) => {
    for (const key of Object.keys(acc) as (keyof LossBreakdown)[]) {
      acc[key] += f.lossBreakdown[key];
    }
    return acc;
  }, emptyLossBreakdown());

  const driverTotals: Record<string, number> = {};
  for (const f of perFinding) {
    const findingEal = f.probability * f.expectedLossMagnitude;
    const weight = eal > 0 ? findingEal / eal : 1 / perFinding.length;
    for (const [name, value] of Object.entries(f.driverContributions)) {
      driverTotals[name] = (driverTotals[name] ?? 0) + value * weight;
    }
  }
  const totalDriverWeight = Object.values(driverTotals).reduce((a, b) => a + b, 0) || 1;
  const drivers: RiskDriver[] = Object.entries(driverTotals)
    .map(([factor, value]) => ({ factor, contribution: value / totalDriverWeight }))
    .sort((a, b) => b.contribution - a.contribution);

  return {
    assessmentId: `RA-${scopeId}-${Date.now()}`,
    scopeType,
    scopeId,
    probability: perFinding.length === 1 ? perFinding[0].probability : ealWeightedProbability(perFinding, eal),
    expectedLossMagnitude: perFinding.reduce((s, f) => s + f.expectedLossMagnitude, 0),
    eal,
    var95,
    var99,
    riskScore: clamp(riskScore, 0, 100),
    drivers,
    lossBreakdown,
    calculatedAt: new Date().toISOString(),
    modelVersion: riskModelVersion,
    assumptionsVersion,
  };
}

// An aggregate scope's "probability" isn't a single well-defined event, so we
// report the EAL-weighted average across its findings — consistent with how
// riskScore and drivers are aggregated above, and dominated by whichever
// finding actually drives most of the scope's financial exposure.
function ealWeightedProbability(perFinding: SingleAssessment[], eal: number): number {
  if (eal <= 0) return perFinding.reduce((s, f) => s + f.probability, 0) / perFinding.length;
  return perFinding.reduce((s, f) => s + f.probability * ((f.probability * f.expectedLossMagnitude) / eal), 0);
}

// A finding's "primary" threat category is the category of its first (highest
// confidence) inferred threat scenario. Kept out of riskEngine's data import
// surface by resolving lazily through the graph module.
function primaryCategoryFor(findingId: string): string {
  const chain = resolveChain(findingId);
  return chain?.threatScenarios[0]?.category ?? "REMOTE_CODE_EXECUTION";
}

export function findingRiskScoreOnly(finding: VulnerabilityFinding): number {
  const category = primaryCategoryFor(finding.findingId);
  return assessSingleFinding({ finding, category }).riskScore;
}

export function findingEalOnly(finding: VulnerabilityFinding): number {
  const category = primaryCategoryFor(finding.findingId);
  const a = assessSingleFinding({ finding, category });
  return a.probability * a.expectedLossMagnitude;
}
