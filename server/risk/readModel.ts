import { assets, businessServices, businessUnits, controlStates, riskModelVersion } from "../data/dataset";
import {
  currentFindings,
  findingsForAsset,
  findingsForBusinessUnit,
  findingsForService,
  resolveChain,
} from "../data/graph";
import { assessScope, type ControlChangeSet } from "./riskEngine";
import type { RiskAssessment } from "../data/types";

export function assessOrganization(changeSet?: ControlChangeSet): RiskAssessment {
  return assessScope("ORGANIZATION", "ORG-NEXABANK", currentFindings(), { changeSet });
}

export function assessBusinessUnit(businessUnitId: string, changeSet?: ControlChangeSet): RiskAssessment {
  return assessScope("BUSINESS_UNIT", businessUnitId, findingsForBusinessUnit(businessUnitId), { changeSet });
}

export function assessService(serviceId: string, changeSet?: ControlChangeSet): RiskAssessment {
  return assessScope("SERVICE", serviceId, findingsForService(serviceId), { changeSet });
}

export function assessAsset(assetId: string, changeSet?: ControlChangeSet): RiskAssessment {
  return assessScope(
    "ASSET",
    assetId,
    findingsForAsset(assetId).filter((f) => f.status !== "RESOLVED"),
    { changeSet }
  );
}

export function assessFinding(findingId: string, changeSet?: ControlChangeSet): RiskAssessment | undefined {
  const chain = resolveChain(findingId);
  if (!chain) return undefined;
  return assessScope("FINDING", findingId, [chain.finding], { changeSet });
}

export interface RiskSummary {
  enterpriseEal: number;
  var95: number;
  var99: number;
  riskScore: number;
  criticalAssets: number;
  criticalFindings: number;
  calculatedAt: string;
  modelVersion: string;
}

export function getRiskSummary(): RiskSummary {
  const assessment = assessOrganization();
  const criticalFindings = currentFindings().filter((f) => f.severity === "CRITICAL" || f.severity === "HIGH").length;
  const criticalAssets = assets.filter((a) => a.criticality >= 0.85).length;
  return {
    enterpriseEal: assessment.eal,
    var95: assessment.var95,
    var99: assessment.var99,
    riskScore: assessment.riskScore,
    criticalAssets,
    criticalFindings,
    calculatedAt: assessment.calculatedAt,
    modelVersion: riskModelVersion,
  };
}

export interface TrendPoint {
  calculatedAt: string;
  enterpriseEal: number;
  var95: number;
  riskScore: number;
}

/**
 * Synthetic 8-week trend built from the current assessment. A real deployment
 * persists an immutable RiskAssessment per recalculation (see DATA_LIFECYCLE.md)
 * and reads history directly instead of projecting it like this.
 */
export function getTrend(): TrendPoint[] {
  const current = assessOrganization();
  const shape = [1.32, 1.28, 1.24, 1.18, 1.12, 1.07, 1.03, 1.0];
  const now = new Date("2026-09-27T09:00:00Z");
  return shape.map((factor, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (shape.length - 1 - i) * 7);
    return {
      calculatedAt: d.toISOString(),
      enterpriseEal: Math.round(current.eal * factor),
      var95: Math.round(current.var95 * factor),
      riskScore: Math.min(100, Math.round(current.riskScore * (0.85 + 0.15 * factor))),
    };
  });
}

export interface Contributor {
  scopeType: "ASSET" | "SERVICE";
  scopeId: string;
  name: string;
  eal: number;
  sharePercent: number;
}

export function getTopContributors(limit = 6): Contributor[] {
  const enterprise = assessOrganization();
  const serviceContribs: Contributor[] = businessServices.map((s) => {
    const a = assessService(s.serviceId);
    return { scopeType: "SERVICE", scopeId: s.serviceId, name: s.name, eal: a.eal, sharePercent: enterprise.eal > 0 ? (a.eal / enterprise.eal) * 100 : 0 };
  });
  const assetContribs: Contributor[] = assets.map((a) => {
    const r = assessAsset(a.assetId);
    return { scopeType: "ASSET", scopeId: a.assetId, name: a.canonicalName, eal: r.eal, sharePercent: enterprise.eal > 0 ? (r.eal / enterprise.eal) * 100 : 0 };
  });
  return [...serviceContribs, ...assetContribs]
    .filter((c) => c.eal > 0)
    .sort((a, b) => b.eal - a.eal)
    .slice(0, limit);
}

export function getBusinessUnitRollup() {
  return businessUnits.map((bu) => {
    const a = assessBusinessUnit(bu.businessUnitId);
    return { businessUnitId: bu.businessUnitId, name: bu.name, eal: a.eal, riskScore: a.riskScore };
  });
}

export function getControlGapCount(): number {
  return controlStates.filter((c) => c.coverage < 0.6).length;
}
