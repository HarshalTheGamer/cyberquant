import { NextResponse } from "next/server";
import { requireAdmin } from "../../../../lib/api";
import { listDocuments } from "../../../../server/admin/adminService";

export async function GET() {
  const { user, error } = requireAdmin();
  if (!user) return error;
  return NextResponse.json({ documents: listDocuments() });
}
