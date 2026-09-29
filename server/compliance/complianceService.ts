import { complianceFrameworks, complianceRequirements, evidence, mappingVersion } from "../data/dataset";
import { getControl } from "../data/graph";
import { assessOrganization } from "../risk/readModel";
import type { ComplianceStatus } from "../data/types";

export interface FrameworkSummary {
  code: string;
  name: string;
  coveragePercent: number;
  gapCount: number;
  evidenceCount: number;
  lastAssessedAt: string;
}

const STATUS_SCORE: Record<ComplianceStatus, number> = {
  COMPLIANT: 1,
  PARTIAL: 0.5,
  NON_COMPLIANT: 0,
  UNKNOWN: 0,
  NOT_APPLICABLE: 1,
};

export function listFrameworkSummaries(): FrameworkSummary[] {
  return complianceFrameworks
    .filter((f) => f.applicable)
    .map((f) => {
      const reqs = complianceRequirements.filter((r) => r.frameworkId === f.frameworkId);
      const coveragePercent = reqs.length
        ? Math.round((reqs.reduce((s, r) => s + STATUS_SCORE[r.status], 0) / reqs.length) * 100)
        : 0;
      const gapCount = reqs.filter((r) => r.status === "PARTIAL" || r.status === "NON_COMPLIANT" || r.status === "UNKNOWN").length;
      const evidenceCount = new Set(reqs.flatMap((r) => r.evidenceIds)).size;
      const lastAssessedAt = reqs.reduce((latest, r) => (r.lastAssessedAt > latest ? r.lastAssessedAt : latest), reqs[0]?.lastAssessedAt ?? "");
      return { code: f.code, name: f.name, coveragePercent, gapCount, evidenceCount, lastAssessedAt };
    });
}

export interface RequirementDetail {
  requirementId: string;
  reference: string;
  description: string;
  status: ComplianceStatus;
  evidenceCount: number;
  relatedControls: string[];
  lastAssessedAt: string;
  mappingVersion: string;
}

export function getFrameworkDetail(code: string) {
  const framework = complianceFrameworks.find((f) => f.code === code);
  if (!framework) return undefined;
  const reqs = complianceRequirements.filter((r) => r.frameworkId === framework.frameworkId);
  const requirements: RequirementDetail[] = reqs.map((r) => ({
    requirementId: r.requirementId,
    reference: r.reference,
    description: r.description,
    status: r.status,
    evidenceCount: r.evidenceIds.length,
    relatedControls: r.relatedControlIds.map((id) => getControl(id)?.name ?? id),
    lastAssessedAt: r.lastAssessedAt,
    mappingVersion: r.mappingVersion,
  }));
  return { framework: framework.code, name: framework.name, requirements };
}

export function evidenceFor(evidenceIds: string[]) {
  return evidence.filter((e) => evidenceIds.includes(e.evidenceId));
}

export function complianceGapRiskExposure(): number {
  // Illustrative link between compliance gaps and financial exposure: the
  // enterprise EAL attributable to findings behind non-compliant/partial controls.
  const org = assessOrganization();
  return org.eal;
}

export { mappingVersion };
