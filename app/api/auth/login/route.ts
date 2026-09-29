import { NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_USERS, SESSION_COOKIE, encodeSession } from "../../../../server/auth/session";
import { jsonError } from "../../../../lib/api";

const schema = z.object({ role: z.enum(["ADMIN", "USER"]) });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "role must be ADMIN or USER", 400, parsed.error.flatten());
  }
  const user = DEMO_USERS[parsed.data.role];
  const response = NextResponse.json({ user });
  response.cookies.set(SESSION_COOKIE, encodeSession(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
