import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/api";
import { getPredictiveStatus } from "../../../../server/predictive/predictiveService";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  // Per PREDICTIVE_RISK_SPEC.md: never fabricate a forecast. Always NOT_READY
  // until a real model/training strategy is selected (ADR-009).
  return NextResponse.json(getPredictiveStatus());
}
