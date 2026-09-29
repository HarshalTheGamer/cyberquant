import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireUser } from "../../../../lib/api";
import { answerQuery } from "../../../../server/assistant/assistantService";

const schema = z.object({ question: z.string().min(1).max(2000) });

export async function POST(request: Request) {
  const { user, error } = requireUser();
  if (!user) return error;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "question is required.", 400, parsed.error.flatten());
  const result = await answerQuery(parsed.data.question);
  return NextResponse.json(result);
}
