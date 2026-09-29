import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/api";
import { investmentCurve } from "../../../../server/optimization/optimizer";
import { assumptionsVersion } from "../../../../server/data/dataset";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  return NextResponse.json({ points: investmentCurve(), assumptionsVersion });
}
