import { NextResponse } from "next/server";
import { requireAdmin } from "../../../../../lib/api";
import { listIngestionJobs } from "../../../../../server/admin/adminService";

export async function GET() {
  const { user, error } = requireAdmin();
  if (!user) return error;
  return NextResponse.json({ jobs: listIngestionJobs() });
}
