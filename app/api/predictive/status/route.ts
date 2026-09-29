import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/api";
import { getPredictiveStatus } from "../../../../server/predictive/predictiveService";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  return NextResponse.json(getPredictiveStatus());
}
