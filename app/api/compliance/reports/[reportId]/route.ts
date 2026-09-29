import { NextResponse } from "next/server";
import { jsonError, requireUser } from "../../../../../lib/api";
import { getReport } from "../../../../../server/compliance/reportService";

export async function GET(_request: Request, { params }: { params: { reportId: string } }) {
  const { user, error } = requireUser();
  if (!user) return error;
  const report = getReport(params.reportId);
  if (!report) return jsonError("NOT_FOUND", `Report ${params.reportId} not found.`, 404);
  return NextResponse.json(report);
}
