import { NextResponse } from "next/server";
import { getSessionUser } from "../server/auth/session";
import type { SessionUser } from "../server/data/types";

export function jsonError(code: string, message: string, status: number, details?: unknown) {
  return NextResponse.json({ error: { code, message, details } }, { status });
}

export type Guard = { user: SessionUser; error: null } | { user: null; error: NextResponse };

export function requireUser(): Guard {
  const user = getSessionUser();
  if (!user) return { user: null, error: jsonError("UNAUTHENTICATED", "Sign in required.", 401) };
  return { user, error: null };
}

export function requireAdmin(): Guard {
  const result = requireUser();
  if (!result.user) return result;
  if (result.user.role !== "ADMIN") {
    return { user: null, error: jsonError("FORBIDDEN", "Admin role required.", 403) };
  }
  return { user: result.user, error: null };
}
