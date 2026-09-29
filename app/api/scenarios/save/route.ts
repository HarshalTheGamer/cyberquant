import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireUser } from "../../../../lib/api";
import { saveScenario } from "../../../../server/scenarios/scenarioStore";
import { appendAudit } from "../../../../server/audit/auditService";

const schema = z.object({
  name: z.string().min(1),
  budget: z.number().optional(),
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
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "Invalid scenario save request.", 400, parsed.error.flatten());

  const { name, budget, ...changeSet } = parsed.data;
  const scenario = saveScenario({ name, createdBy: user.userId, budget, changeSet });
  appendAudit({ eventType: "SCENARIO_SAVED", actorId: user.userId, actorRole: user.role, targetType: "Scenario", targetId: scenario.scenarioId, details: name });
  return NextResponse.json({ scenarioId: scenario.scenarioId, saved: true, inputFingerprint: scenario.inputFingerprint });
}
