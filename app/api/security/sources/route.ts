import { NextResponse } from "next/server";
import { requireUser } from "../../../../lib/api";
import { listSources } from "../../../../server/admin/adminService";

export async function GET() {
  const { user, error } = requireUser();
  if (!user) return error;
  return NextResponse.json({ sources: listSources() });
}
