import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAdmin } from "../../../../../lib/api";
import { runSource } from "../../../../../server/admin/adminService";

const schema = z.object({ sourceId: z.string(), trigger: z.enum(["MANUAL", "SCHEDULED"]).optional() });

export async function POST(request: Request) {
  const { user, error } = requireAdmin();
  if (!user) return error;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "sourceId is required.", 400, parsed.error.flatten());
  const job = runSource(parsed.data.sourceId);
  if (!job) return jsonError("NOT_FOUND", `Source ${parsed.data.sourceId} not found.`, 404);
  return NextResponse.json(job);
}
