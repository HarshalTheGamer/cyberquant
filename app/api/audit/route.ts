import { NextResponse } from "next/server";
import { requireUser } from "../../../lib/api";
import { queryAudit } from "../../../server/audit/auditService";

export async function GET(request: Request) {
  const { user, error } = requireUser();
  if (!user) return error;
  const params = new URL(request.url).searchParams;
  const records = queryAudit({
    eventType: params.get("eventType") ?? undefined,
    actorId: params.get("actorId") ?? undefined,
    targetType: params.get("targetType") ?? undefined,
    targetId: params.get("targetId") ?? undefined,
  });
  return NextResponse.json({ records, total: records.length });
}
