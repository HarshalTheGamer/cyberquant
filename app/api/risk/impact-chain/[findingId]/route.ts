import { NextResponse } from "next/server";
import { requireUser, jsonError } from "../../../../../lib/api";
import { resolveChain } from "../../../../../server/data/graph";
import { assessFinding } from "../../../../../server/risk/readModel";

export async function GET(_request: Request, { params }: { params: { findingId: string } }) {
  const { user, error } = requireUser();
  if (!user) return error;
  const chain = resolveChain(params.findingId);
  if (!chain) return jsonError("NOT_FOUND", `Finding ${params.findingId} not found.`, 404);
  const assessment = assessFinding(params.findingId);
  const nodes = [
    { type: "VulnerabilityFinding", id: chain.finding.findingId, label: `${chain.finding.cveIdentifier} — ${chain.finding.title}` },
    { type: "Asset", id: chain.asset.assetId, label: chain.asset.canonicalName },
    { type: "Application", id: chain.application.applicationId, label: chain.application.name },
    { type: "BusinessService", id: chain.service.serviceId, label: chain.service.name },
    { type: "BusinessUnit", id: chain.businessUnit.businessUnitId, label: chain.businessUnit.name },
    ...chain.threatScenarios.map((t) => ({ type: "ThreatScenario", id: t.scenarioId, label: t.name, provenanceType: t.provenanceType, confidence: t.confidence })),
    ...(assessment ? [{ type: "RiskAssessment", id: assessment.assessmentId, label: `EAL ${Math.round(assessment.eal).toLocaleString("en-IN")}` }] : []),
  ];
  return NextResponse.json({ findingId: params.findingId, chain: nodes, assessment });
}
