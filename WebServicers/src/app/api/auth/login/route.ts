import { NextResponse, type NextRequest } from "next/server";
import { loginSchema } from "@/lib/validators";
import {
  parseJsonBody,
  assertSameOrigin,
  verifyCsrf,
  handleApiError,
  writeAuditLog,
} from "@/server/api-helpers";
import { db } from "@/server/db";
import { verifyPassword } from "@/server/auth/password";
import { verifyTotpToken } from "@/server/auth/totp";
import { createSession } from "@/server/auth/session";

/** "Remember me" keeps the session for 30 days; otherwise the default TTL applies. */
const REMEMBER_ME_TTL_SECONDS = 60 * 60 * 24 * 30;

/** Only allow same-site relative redirects (no open redirect). */
function safeNext(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

/**
 * POST /api/auth/login — inbuilt email + password SSO.
 * Verifies credentials against the DB, enforces optional TOTP 2FA, then
 * creates a DB-backed session and returns the role-based redirect target.
 */
export async function POST(request: NextRequest) {
  try {
    const originCheck = assertSameOrigin(request);
    if (originCheck) return originCheck;
    const csrfCheck = verifyCsrf(request);
    if (csrfCheck) return csrfCheck;

    const parsed = await parseJsonBody(request, loginSchema);
    if (!parsed.ok) return parsed.response;
    const { email, password, rememberMe, totpCode } = parsed.data;
    const next = safeNext(request.nextUrl.searchParams.get("next"));

    const user = await db.user.findUnique({ where: { email } });

    // Generic response so we never reveal whether an email exists.
    const invalid = NextResponse.json(
      { ok: false, error: "Invalid email or password." },
      { status: 401 },
    );

    if (!user || !user.passwordHash) return invalid;

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) return invalid;

    if (user.status === "SUSPENDED" || user.status === "BANNED") {
      return NextResponse.json(
        { ok: false, error: "This account is not active. Contact support." },
        { status: 403 },
      );
    }

    if (user.twoFactorEnabled && user.twoFactorSecret) {
      if (!totpCode || !verifyTotpToken(user.twoFactorSecret, totpCode)) {
        return NextResponse.json(
          {
            ok: false,
            code: "totp_required",
            error: totpCode
              ? "Invalid 2FA code. Please try again."
              : "Enter your 2FA authenticator code to continue.",
          },
          { status: 401 },
        );
      }
    }

    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    await createSession(
      user.id,
      rememberMe ? { ttlSeconds: REMEMBER_ME_TTL_SECONDS } : undefined,
    );

    await writeAuditLog({
      actorType: user.role === "ADMIN" ? "ADMIN" : "USER",
      actorId: user.id,
      action: "AUTH_PASSWORD_LOGIN",
      targetType: "User",
      targetId: user.id,
      metadata: { rememberMe: Boolean(rememberMe) },
      ip: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      userAgent: request.headers.get("user-agent"),
    });

    const redirectTo =
      next ?? (user.role === "ADMIN" || user.role === "STAFF" ? "/admin" : "/dashboard");

    return NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, role: user.role },
      redirectTo,
    });
  } catch (err) {
    return handleApiError(err, "login");
  }
}