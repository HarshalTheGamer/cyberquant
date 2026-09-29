import { NextResponse } from "next/server";
import { jsonError, requireUser } from "../../../../lib/api";
import { getRecommendation } from "../../../../server/recommendations/recommendationEngine";
import { resolveChain } from "../../../../server/data/graph";

export async function GET(_request: Request, { params }: { params: { recommendationId: string } }) {
  const { user, error } = requireUser();
  if (!user) return error;
  const rec = getRecommendation(params.recommendationId);
  if (!rec) return jsonError("NOT_FOUND", `Recommendation ${params.recommendationId} not found.`, 404);
  const chain = resolveChain(rec.findingId);
  return NextResponse.json({ ...rec, impactChain: chain ? { asset: chain.asset.canonicalName, service: chain.service.name, businessUnit: chain.businessUnit.name } : null });
}
