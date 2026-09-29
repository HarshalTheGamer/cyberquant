import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/api";
import { getAssetsView } from "../../../../server/security/securityViewService";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  const rows = getAssetsView();
  return NextResponse.json({ assets: rows, total: rows.length });
}
