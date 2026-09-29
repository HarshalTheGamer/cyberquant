import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireUser } from "../../../../lib/api";
import { generateReport, listReports } from "../../../../server/compliance/reportService";
import { appendAudit } from "../../../../server/audit/auditService";

const schema = z.object({
  framework: z.string(),
  reportType: z.string().default("RISK_LINKED_COMPLIANCE"),
  includeEvidence: z.boolean().optional(),
});

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  return NextResponse.json({ reports: listReports() });
}

export async function POST(request: Request) {
  const { user, error } = requireUser();
  if (!user) return error;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "Invalid report request.", 400, parsed.error.flatten());
  const report = generateReport(parsed.data);
  appendAudit({ eventType: "COMPLIANCE_REPORT_GENERATED", actorId: user.userId, actorRole: user.role, targetType: "ComplianceReport", targetId: report.reportId, payloadHash: report.payloadHash, details: `${parsed.data.framework} / ${parsed.data.reportType}` });
  return NextResponse.json(report);
}
