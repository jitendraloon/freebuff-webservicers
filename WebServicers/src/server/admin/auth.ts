import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/server/auth/session";
import type { SessionUserRecord } from "@/server/auth/rbac";

/** Roles permitted into the admin console. */
export const ADMIN_ROLES = ["ADMIN", "STAFF"] as const;

/**
 * Resolve the current admin/staff user or redirect to /login.
 * Use in admin server components/layouts. Fine-grained permission checks
 * (per module/action) are enforced in server actions via requireAdminApi.
 */
export async function requireAdmin(): Promise<SessionUserRecord> {
  const session = await getSessionFromCookies<SessionUserRecord>();
  if (!session) redirect("/login");
  if (session.user.role !== "ADMIN" && session.user.role !== "STAFF") {
    redirect("/dashboard");
  }
  return session.user;
}

/** True when the user is a full administrator (not just staff). */
export function isFullAdmin(user: { role: string }): boolean {
  return user.role === "ADMIN";
}

/**
 * Resolve the current admin/staff user for use inside server actions.
 * Throws (caught by the action wrapper) instead of redirecting.
 */
export async function requireAdminApi(): Promise<SessionUserRecord> {
  const session = await getSessionFromCookies<SessionUserRecord>();
  if (!session) throw new Error("Authentication required.");
  if (session.user.role !== "ADMIN" && session.user.role !== "STAFF") {
    throw new Error("Administrator access required.");
  }
  return session.user;
}