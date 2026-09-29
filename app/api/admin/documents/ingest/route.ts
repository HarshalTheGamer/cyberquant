import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAdmin } from "../../../../../lib/api";
import { ingestDocument } from "../../../../../server/admin/adminService";

const schema = z.object({ documentId: z.string() });

export async function POST(request: Request) {
  const { user, error } = requireAdmin();
  if (!user) return error;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "documentId is required.", 400, parsed.error.flatten());
  const job = ingestDocument(parsed.data.documentId);
  if (!job) return jsonError("NOT_FOUND", `Document ${parsed.data.documentId} not found.`, 404);
  return NextResponse.json(job);
}
