import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/api";
import { getTopContributors } from "../../../../server/risk/readModel";

export async function GET(request: Request) {
  const { user, error } = requireUser();
  if (!user) return error;
  const limit = Number(new URL(request.url).searchParams.get("limit") ?? 6);
  return NextResponse.json({ contributors: getTopContributors(limit), calculatedAt: new Date().toISOString() });
}
