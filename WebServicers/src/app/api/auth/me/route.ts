import { NextResponse } from "next/server";
import { getOptionalSession } from "@/server/api-helpers";

/** GET /api/auth/me — return the current authenticated user. */
export async function GET() {
  const { session, dbUnavailable } = await getOptionalSession();
  if (dbUnavailable) {
    return NextResponse.json({ ok: false, error: "Database unavailable.", fallback: true }, { status: 503 });
  }
  if (!session) {
    return NextResponse.json({ ok: false, error: "Not authenticated." }, { status: 401 });
  }
  const u = session.user;
  return NextResponse.json({
    ok: true,
    user: {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      twoFactorEnabled: u.twoFactorEnabled,
      createdAt: u.createdAt,
    },
  });
}