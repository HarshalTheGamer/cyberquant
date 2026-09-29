// Minimal server-side session for the single-organization demo MVP.
// TECH_STACK.md calls for an Auth.js-compatible implementation or "a minimal
// server-session solution appropriate to the deployment" exposing a common
// getSessionUser() abstraction — this is that minimal solution for the demo.
// Swappable for real SSO/Auth.js later without changing callers.

import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { SessionUser } from "../data/types";

export const SESSION_COOKIE = "cq_session";

const SECRET = process.env.SESSION_SECRET ?? "cyberquant-demo-session-secret-change-me";

export const DEMO_USERS: Record<"ADMIN" | "USER", SessionUser> = {
  ADMIN: { userId: "admin-1", name: "Priya Sharma", role: "ADMIN", organizationId: "ORG-NEXABANK" },
  USER: { userId: "user-1", name: "Arjun Mehta", role: "USER", organizationId: "ORG-NEXABANK" },
};

function sign(value: string): string {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

export function encodeSession(user: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  if (sign(payload) !== sig) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionUser;
  } catch {
    return null;
  }
}

/** Server Components / Route Handlers: read the current authenticated user, or null. */
export function getSessionUser(): SessionUser | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return decodeSession(token);
}

export function requireRole(role: "ADMIN" | "USER"): SessionUser | null {
  const user = getSessionUser();
  if (!user) return null;
  if (role === "ADMIN" && user.role !== "ADMIN") return null;
  return user;
}
