import { NextResponse } from "next/server";
import { requireUser } from "../../../lib/api";
import { generateRecommendations } from "../../../server/recommendations/recommendationEngine";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  return NextResponse.json({ recommendations: generateRecommendations() });
}
