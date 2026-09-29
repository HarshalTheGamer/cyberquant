import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAdmin } from "../../../../../lib/api";
import { decideKnowledgeItem } from "../../../../../server/admin/adminService";
import { appendAudit } from "../../../../../server/audit/auditService";

const schema = z.object({
  entityId: z.string().optional(),
  relationshipId: z.string().optional(),
  itemId: z.string().optional(),
  editedFields: z.record(z.unknown()).optional(),
});

export async function POST(request: Request) {
  const { user, error } = requireAdmin();
  if (!user) return error;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "entityId, relationshipId or itemId is required.", 400, parsed.error.flatten());
  const itemId = parsed.data.itemId ?? parsed.data.relationshipId ?? parsed.data.entityId;
  if (!itemId) return jsonError("VALIDATION_ERROR", "No item identifier provided.", 400);
  const result = decideKnowledgeItem(itemId, "VERIFIED");
  if (!result) return jsonError("NOT_FOUND", `No review item or graph node ${itemId} found.`, 404);
  appendAudit({ eventType: "KNOWLEDGE_EDITED", actorId: user.userId, actorRole: user.role, targetType: result.kind === "review" ? "ReviewItem" : "GraphNode", targetId: itemId, details: JSON.stringify(parsed.data.editedFields ?? {}) });
  return NextResponse.json({ ...result, decision: "EDIT" });
}
