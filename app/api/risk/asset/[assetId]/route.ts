import { NextResponse } from "next/server";
import { requireUser, jsonError } from "../../../../../lib/api";
import { assessAsset } from "../../../../../server/risk/readModel";
import { getAsset, findingsForAsset } from "../../../../../server/data/graph";

export async function GET(_request: Request, { params }: { params: { assetId: string } }) {
  const { user, error } = requireUser();
  if (!user) return error;
  const asset = getAsset(params.assetId);
  if (!asset) return jsonError("NOT_FOUND", `Asset ${params.assetId} not found.`, 404);
  const assessment = assessAsset(params.assetId);
  const findings = findingsForAsset(params.assetId);
  return NextResponse.json({
    assetId: params.assetId,
    assetName: asset.canonicalName,
    eal: assessment.eal,
    var95: assessment.var95,
    var99: assessment.var99,
    riskScore: assessment.riskScore,
    criticalFindings: findings.filter((f) => f.status !== "RESOLVED" && (f.severity === "CRITICAL" || f.severity === "HIGH")).length,
    drivers: assessment.drivers,
    lossBreakdown: assessment.lossBreakdown,
    modelVersion: assessment.modelVersion,
    calculatedAt: assessment.calculatedAt,
  });
}
