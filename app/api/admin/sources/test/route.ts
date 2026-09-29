import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAdmin } from "../../../../../lib/api";
import { testSource } from "../../../../../server/admin/adminService";

const schema = z.object({ sourceId: z.string() });

export async function POST(request: Request) {
  const { user, error } = requireAdmin();
  if (!user) return error;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "sourceId is required.", 400, parsed.error.flatten());
  const result = testSource(parsed.data.sourceId);
  if (!result) return jsonError("NOT_FOUND", `Source ${parsed.data.sourceId} not found.`, 404);
  return NextResponse.json(result);
}
