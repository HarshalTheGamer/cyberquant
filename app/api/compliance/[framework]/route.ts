import { NextResponse } from "next/server";
import { jsonError, requireUser } from "../../../../lib/api";
import { getFrameworkDetail } from "../../../../server/compliance/complianceService";

export async function GET(_request: Request, { params }: { params: { framework: string } }) {
  const { user, error } = requireUser();
  if (!user) return error;
  const detail = getFrameworkDetail(params.framework);
  if (!detail) return jsonError("NOT_FOUND", `Framework ${params.framework} not found.`, 404);
  return NextResponse.json(detail);
}
