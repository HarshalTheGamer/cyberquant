import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/api";
import { getTrend } from "../../../../server/risk/readModel";
import { riskModelVersion } from "../../../../server/data/dataset";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  return NextResponse.json({ points: getTrend(), modelVersion: riskModelVersion });
}
