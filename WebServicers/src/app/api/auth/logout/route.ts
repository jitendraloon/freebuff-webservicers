import { NextResponse, type NextRequest } from "next/server";
import { destroySession } from "@/server/auth/session";
import { assertSameOrigin, verifyCsrf } from "@/server/api-helpers";

/** POST /api/auth/logout — destroy the current session. */
export async function POST(request: NextRequest) {
  const csrfError = verifyCsrf(request);
  if (csrfError) return csrfError;
  const originError = assertSameOrigin(request);
  if (originError) return originError;

  await destroySession();
  return NextResponse.json({ ok: true });
}