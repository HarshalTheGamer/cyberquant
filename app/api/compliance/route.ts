import { NextResponse } from "next/server";
import { requireUser } from "../../../lib/api";
import { listFrameworkSummaries } from "../../../server/compliance/complianceService";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  return NextResponse.json({ frameworks: listFrameworkSummaries() });
}
