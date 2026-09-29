import { NextResponse } from "next/server";
import { requireAdmin } from "../../../../lib/api";
import { queryGraph } from "../../../../server/graph/graphViewService";
import type { ProvenanceType, VerificationStatus } from "../../../../server/data/types";

export async function GET(request: Request) {
  const { user, error } = requireAdmin();
  if (!user) return error;
  const params = new URL(request.url).searchParams;
  const graph = queryGraph({
    nodeType: params.get("nodeType") ?? undefined,
    provenanceType: (params.get("provenanceType") as ProvenanceType) ?? undefined,
    verificationStatus: (params.get("verificationStatus") as VerificationStatus) ?? undefined,
    search: params.get("search") ?? undefined,
    centerNodeId: params.get("centerNodeId") ?? undefined,
    hops: params.get("hops") ? Number(params.get("hops")) : undefined,
  });
  return NextResponse.json(graph);
}
