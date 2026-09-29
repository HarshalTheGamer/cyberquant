import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAdmin } from "../../../../../lib/api";
import { uploadDocument } from "../../../../../server/admin/adminService";

const schema = z.object({ filenames: z.array(z.string().min(1)).min(1) });

export async function POST(request: Request) {
  const { user, error } = requireAdmin();
  if (!user) return error;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "filenames is required.", 400, parsed.error.flatten());
  const docs = parsed.data.filenames.map(uploadDocument);
  return NextResponse.json({ documents: docs });
}
