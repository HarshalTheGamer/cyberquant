// Tool-calling surface for the AI assistant, per AI_SPEC.md: the LLM may only
// call these deterministic, read-only functions. It never computes probability,
// loss, EAL, VaR, control effectiveness, or optimizer output itself.

import { securityControls, evidence, documents } from "../data/dataset";
import { getAsset, resolveChain } from "../data/graph";
import { assessAsset, getRiskSummary, getTopContributors } from "../risk/readModel";
import { simulateScenario, type ControlChangeSet } from "../scenarios/scenarioEngine";
import { optimizeForBudget } from "../optimization/optimizer";
import { listFrameworkSummaries } from "../compliance/complianceService";
import { formatINR } from "../../lib/format";

export function resolveControlId(nameOrId: string): string | undefined {
  const needle = nameOrId.trim().toLowerCase();
  const exact = securityControls.find((c) => c.controlId.toLowerCase() === needle);
  if (exact) return exact.controlId;
  const byName = securityControls.find((c) => c.name.toLowerCase().includes(needle) || needle.includes(c.name.toLowerCase()));
  return byName?.controlId;
}

export function toolGetEnterpriseRisk() {
  const s = getRiskSummary();
  return {
    enterpriseEal: s.enterpriseEal,
    enterpriseEalFormatted: formatINR(s.enterpriseEal),
    var95: s.var95,
    var95Formatted: formatINR(s.var95),
    riskScore: s.riskScore,
    criticalFindings: s.criticalFindings,
    criticalAssets: s.criticalAssets,
    calculatedAt: s.calculatedAt,
  };
}

export function toolGetTopRisks(limit = 5) {
  return getTopContributors(limit).map((c) => ({ ...c, ealFormatted: formatINR(c.eal) }));
}

export function toolGetAssetRisk(assetId: string) {
  const asset = getAsset(assetId);
  if (!asset) return { error: `Unknown assetId ${assetId}` };
  const assessment = assessAsset(assetId);
  return {
    assetId,
    assetName: asset.canonicalName,
    eal: assessment.eal,
    ealFormatted: formatINR(assessment.eal),
    var95: assessment.var95,
    riskScore: assessment.riskScore,
    drivers: assessment.drivers,
  };
}

export function toolGetImpactChain(findingId: string) {
  const chain = resolveChain(findingId);
  if (!chain) return { error: `Unknown findingId ${findingId}` };
  return {
    findingId,
    findingTitle: chain.finding.title,
    severity: chain.finding.severity,
    cvss: chain.finding.cvss,
    asset: chain.asset.canonicalName,
    application: chain.application.name,
    service: chain.service.name,
    businessUnit: chain.businessUnit.name,
    threatScenarios: chain.threatScenarios.map((t) => ({ name: t.name, category: t.category, confidence: t.confidence })),
  };
}

export function toolSimulateControls(input: ControlChangeSet) {
  const result = simulateScenario(input);
  return {
    ...result,
    currentEalFormatted: formatINR(result.currentEal),
    scenarioEalFormatted: formatINR(result.scenarioEal),
    riskReductionFormatted: formatINR(result.riskReduction),
    investmentFormatted: formatINR(result.investment),
  };
}

export function toolOptimizeBudget(budget: number) {
  const result = optimizeForBudget(budget);
  return {
    ...result,
    totalCostFormatted: formatINR(result.totalCost),
    riskReductionFormatted: formatINR(result.riskReduction),
  };
}

export function toolGetComplianceSummary() {
  return listFrameworkSummaries();
}

export function toolSearchEvidence(query: string) {
  const needle = query.trim().toLowerCase();
  const evidenceMatches = evidence.filter((e) => e.label.toLowerCase().includes(needle) || e.documentName?.toLowerCase().includes(needle));
  const documentMatches = documents.filter((d) => d.filename.toLowerCase().includes(needle) || d.documentType.toLowerCase().includes(needle));
  return {
    evidence: evidenceMatches.map((e) => ({ evidenceId: e.evidenceId, label: e.label, document: e.documentName, page: e.page })),
    documents: documentMatches.map((d) => ({ documentId: d.documentId, filename: d.filename, documentType: d.documentType })),
  };
}

export const TOOL_DEFINITIONS = [
  {
    type: "function" as const,
    function: {
      name: "getEnterpriseRisk",
      description: "Get current enterprise-wide EAL, VaR95, risk score, and critical finding/asset counts.",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "getTopRisks",
      description: "Get the top financial risk contributors (business services and assets) ranked by EAL.",
      parameters: {
        type: "object",
        properties: { limit: { type: "number", description: "Max number of contributors to return, default 5" } },
        additionalProperties: false,
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "getAssetRisk",
      description: "Get the current EAL, VaR95, risk score, and risk drivers for a specific asset.",
      parameters: {
        type: "object",
        properties: { assetId: { type: "string", description: "Asset id, e.g. PAY-GW-01" } },
        required: ["assetId"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "getImpactChain",
      description: "Get the technical-to-business impact chain for a vulnerability finding (asset, application, service, threat scenarios).",
      parameters: {
        type: "object",
        properties: { findingId: { type: "string", description: "Finding id, e.g. F-1001" } },
        required: ["findingId"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "simulateControls",
      description: "Simulate deploying one or more security controls and return the resulting EAL/VaR change, cost and ROSI. Does not change live data.",
      parameters: {
        type: "object",
        properties: {
          enabledControls: { type: "array", items: { type: "string" }, description: "Control ids to enable, e.g. CTRL-MFA" },
          patchCoverage: { type: "number", description: "0..1 target patch coverage" },
          edrCoverage: { type: "number", description: "0..1 target EDR coverage" },
          remediationDelayDays: { type: "number", description: "Days of remediation delay to simulate" },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "optimizeBudget",
      description: "Given a security budget in INR, return the optimal control selection that maximizes modeled risk reduction.",
      parameters: {
        type: "object",
        properties: { budget: { type: "number", description: "Budget in INR" } },
        required: ["budget"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "getComplianceSummary",
      description: "Get compliance coverage, gap count and evidence count for each applicable framework.",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "searchEvidence",
      description: "Search organization evidence and documents by keyword.",
      parameters: {
        type: "object",
        properties: { query: { type: "string" } },
        required: ["query"],
        additionalProperties: false,
      },
    },
  },
];

export function executeTool(name: string, args: Record<string, unknown>): unknown {
  switch (name) {
    case "getEnterpriseRisk":
      return toolGetEnterpriseRisk();
    case "getTopRisks":
      return toolGetTopRisks(typeof args.limit === "number" ? args.limit : undefined);
    case "getAssetRisk":
      return toolGetAssetRisk(String(args.assetId));
    case "getImpactChain":
      return toolGetImpactChain(String(args.findingId));
    case "simulateControls":
      return toolSimulateControls(args as ControlChangeSet);
    case "optimizeBudget":
      return toolOptimizeBudget(Number(args.budget) || 0);
    case "getComplianceSummary":
      return toolGetComplianceSummary();
    case "searchEvidence":
      return toolSearchEvidence(String(args.query ?? ""));
    default:
      return { error: `Unknown tool ${name}` };
  }
}
