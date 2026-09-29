import { NextResponse } from "next/server";
import { requireAdmin } from "../../../../lib/api";
import { appendAudit } from "../../../../server/audit/auditService";
import { getRiskSummary } from "../../../../server/risk/readModel";

export async function POST(request: Request) {
  const { user, error } = requireAdmin();
  if (!user) return error;
  const body = await request.json().catch(() => ({}));
  const summary = getRiskSummary();
  appendAudit({
    eventType: "RISK_ASSESSMENT_CREATED",
    actorId: user.userId,
    actorRole: user.role,
    targetType: "RiskAssessment",
    targetId: "RA-ORG",
    details: `Manual recalculation (${body.reason ?? "MANUAL"}). EAL = ${Math.round(summary.enterpriseEal).toLocaleString("en-IN")}`,
  });
  return NextResponse.json({ jobId: `JOB-${Date.now()}`, status: "SUCCEEDED", summary });
}
