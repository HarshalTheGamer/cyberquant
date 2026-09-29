import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireUser } from "../../../../lib/api";
import { optimizeForBudget } from "../../../../server/optimization/optimizer";

const schema = z.object({ budget: z.number().min(0) });

export async function POST(request: Request) {
  const { user, error } = requireUser();
  if (!user) return error;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return jsonError("VALIDATION_ERROR", "budget must be a non-negative number.", 400, parsed.error.flatten());
  return NextResponse.json(optimizeForBudget(parsed.data.budget));
}
