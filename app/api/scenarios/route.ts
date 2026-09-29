import { NextResponse } from "next/server";
import { requireUser } from "../../../lib/api";
import { listScenarios } from "../../../server/scenarios/scenarioStore";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  const scenarios = listScenarios().map((s) => ({
    scenarioId: s.scenarioId,
    name: s.name,
    createdBy: s.createdBy,
    createdAt: s.createdAt,
    budget: s.budget,
  }));
  return NextResponse.json({ scenarios });
}
