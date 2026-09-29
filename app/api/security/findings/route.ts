import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/api";
import { getFindingsView } from "../../../../server/security/securityViewService";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  const rows = getFindingsView();
  return NextResponse.json({ findings: rows, total: rows.length });
}
