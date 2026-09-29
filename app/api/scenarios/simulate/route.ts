import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireUser } from "../../../../lib/api";
import { simulateScenario } from "../../../../server/scenarios/scenarioEngine";

const schema = z.object({
  enabledControls: z.array(z.string()).optional(),
  patchCoverage: z.number().min(0).max(1).optional(),
  edrCoverage: z.number().min(0).max(1).optional(),
  remediationDelayDays: z.number().min(0).max(3650).optional(),
});

export async function POST(request: Request) {
  const { user, error } = requireUser();
  if (!user) return error;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "Invalid scenario input.", 400, parsed.error.flatten());
  return NextResponse.json(simulateScenario(parsed.data));
}
