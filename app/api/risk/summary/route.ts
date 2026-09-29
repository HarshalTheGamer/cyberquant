import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/api";
import { getRiskSummary } from "../../../../server/risk/readModel";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  return NextResponse.json(getRiskSummary());
}
