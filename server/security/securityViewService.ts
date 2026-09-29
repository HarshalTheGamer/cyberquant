import { assets, findings } from "../data/dataset";
import { findingsForAsset, resolveChain } from "../data/graph";
import { assessAsset, assessFinding } from "../risk/readModel";

export interface FindingRow {
  findingId: string;
  title: string;
  cveIdentifier: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  cvss: number;
  status: string;
  assetId: string;
  assetName?: string;
  serviceName?: string;
  businessUnit?: string;
  internetExposed: boolean;
  provenanceType: string;
  probability?: number;
  eal: number;
  firstSeenAt: string;
  lastSeenAt: string;
  resolvedAt?: string;
}

export function getFindingsView(): FindingRow[] {
  return findings
    .map((f) => {
      const chain = resolveChain(f.findingId);
      const assessment = f.status !== "RESOLVED" ? assessFinding(f.findingId) : undefined;
      return {
        findingId: f.findingId,
        title: f.title,
        cveIdentifier: f.cveIdentifier,
        severity: f.severity,
        cvss: f.cvss,
        status: f.status,
        assetId: f.assetId,
        assetName: chain?.asset.canonicalName,
        serviceName: chain?.service.name,
        businessUnit: chain?.businessUnit.name,
        internetExposed: chain?.asset.internetExposed ?? false,
        provenanceType: f.provenanceType,
        probability: assessment?.probability,
        eal: assessment?.eal ?? 0,
        firstSeenAt: f.firstSeenAt,
        lastSeenAt: f.lastSeenAt,
        resolvedAt: f.resolvedAt,
      };
    })
    .sort((a, b) => b.eal - a.eal);
}

export interface AssetRow {
  assetId: string;
  canonicalName: string;
  type: string;
  criticality: number;
  internetExposed: boolean;
  dataClassification?: string;
  openFindings: number;
  eal: number;
  riskScore: number;
}

export function getAssetsView(): AssetRow[] {
  return assets
    .map((a) => {
      const openFindings = findingsForAsset(a.assetId).filter((f) => f.status !== "RESOLVED");
      const assessment = assessAsset(a.assetId);
      return {
        assetId: a.assetId,
        canonicalName: a.canonicalName,
        type: a.type,
        criticality: a.criticality,
        internetExposed: a.internetExposed,
        dataClassification: a.dataClassification,
        openFindings: openFindings.length,
        eal: assessment.eal,
        riskScore: assessment.riskScore,
      };
    })
    .sort((a, b) => b.eal - a.eal);
}
