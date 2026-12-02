import { NextRequest, NextResponse } from "next/server";
import type { z } from "zod";
import type { ActorType, Prisma } from "@prisma/client";
import type { UserRole } from "@/lib/types";
import { CSRF_COOKIE_NAME, CSRF_HEADER } from "@/lib/constants";
import { db } from "@/server/db";
import { getSessionFromCookies, type ValidatedSession } from "@/server/auth/session";
import { AuthError, type SessionUserRecord } from "@/server/auth/rbac";
import { safeEqual } from "@/server/crypto";

/** Safely parse + Zod-validate a JSON request body. */
export async function parseJsonBody<T>(
  request: NextRequest,
  schema: z.ZodType<T>,
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ ok: false, error: "Invalid JSON request body." }, { status: 400 }),
    };
  }
  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Validation failed.", issues: parsed.error.flatten().fieldErrors },
        { status: 400 },
      ),
    };
  }
  return { ok: true, data: parsed.data };
}

/** Detect database connectivity / initialization failures. */
export function isDbUnavailableError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; name?: string; message?: string };
  if (e.name === "PrismaClientInitializationError" || e.name === "PrismaClientRustPanicError") {
    return true;
  }
  if (e.code && ["P1001", "P1002", "P1003", "P1008", "P1017", "ECONNREFUSED", "ETIMEDOUT"].includes(e.code)) {
    return true;
  }
  return false;
}

/** Resolve the current session without throwing when the DB is down. */
export async function getOptionalSession(): Promise<{
  session: ValidatedSession<SessionUserRecord> | null;
  dbUnavailable: boolean;
}> {
  try {
    const session = (await getSessionFromCookies()) as ValidatedSession<SessionUserRecord> | null;
    return { session, dbUnavailable: false };
  } catch (err) {
    if (isDbUnavailableError(err)) return { session: null, dbUnavailable: true };
    throw err;
  }
}

/** Require an authenticated session, optionally restricted to certain roles. */
export async function requireAuth(
  allowedRoles?: readonly UserRole[],
): Promise<
  { ok: true; session: ValidatedSession<SessionUserRecord> } | { ok: false; response: NextResponse }
> {
  try {
    const session = (await getSessionFromCookies()) as ValidatedSession<SessionUserRecord> | null;
    if (!session) {
      return { ok: false, response: NextResponse.json({ ok: false, error: "Authentication required." }, { status: 401 }) };
    }
    if (allowedRoles && !allowedRoles.includes(session.user.role)) {
      return {
        ok: false,
        response: NextResponse.json({ ok: false, error: "Insufficient role permissions." }, { status: 403 }),
      };
    }
    return { ok: true, session };
  } catch (err) {
    if (err instanceof AuthError) {
      return { ok: false, response: NextResponse.json({ ok: false, error: err.message }, { status: err.statusCode }) };
    }
    if (isDbUnavailableError(err)) {
      return {
        ok: false,
        response: NextResponse.json({ ok: false, error: "Database unavailable.", fallback: true }, { status: 503 }),
      };
    }
    return { ok: false, response: NextResponse.json({ ok: false, error: "Unable to verify session." }, { status: 500 }) };
  }
}

/** Explicit role gate (use inside routes that already have a session). */
export function requireRole(sessionUser: { role: UserRole }, allowedRoles: readonly UserRole[]): NextResponse | null {
  if (!allowedRoles.includes(sessionUser.role)) {
    return NextResponse.json({ ok: false, error: "Insufficient role permissions." }, { status: 403 });
  }
  return null;
}

/**
 * Double-submit CSRF check for state-changing requests.
 * Compares the `x-csrf-token` header against the `ws_csrf` cookie.
 */
export function verifyCsrf(request: NextRequest): NextResponse | null {
  const header = request.headers.get(CSRF_HEADER);
  const cookie = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  if (!header || !cookie || !safeEqual(header, cookie)) {
    return NextResponse.json({ ok: false, error: "Invalid CSRF token." }, { status: 403 });
  }
  return null;
}

/** Reject cross-origin state-changing requests (defense in depth alongside CSRF). */
export function assertSameOrigin(request: NextRequest): NextResponse | null {
  const origin = request.headers.get("origin");
  if (!origin) return null; // non-browser clients (CLI/cron) may omit Origin
  const expected = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  const requestOrigin = new URL(request.url).origin;
  if (origin !== expected && origin !== requestOrigin) {
    return NextResponse.json({ ok: false, error: "Cross-origin request rejected." }, { status: 403 });
  }
  return null;
}

/** Convert BigInt (and nested BigInt fields) into JSON-safe values. */
export function toJsonSafe<T>(value: T): T {
  if (typeof value === "bigint") {
    const num = Number(value);
    return (Number.isSafeInteger(num) ? num : value.toString()) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => toJsonSafe(item)) as unknown as T;
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = toJsonSafe(v);
    return out as T;
  }
  return value;
}

export function maskSecret(secret: string): string {
  const trimmed = secret.trim();
  if (!trimmed) return "";
  if (trimmed.length <= 8) return "••••••••";
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

export function maskConfigObject(config: Record<string, unknown>): Record<string, unknown> {
  const sensitive = /(key|secret|token|password|webhook|pass|auth|private)/i;
  const masked: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(config)) {
    if (typeof v === "string" && sensitive.test(k)) {
      masked[k] = maskSecret(v);
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      masked[k] = maskConfigObject(v as Record<string, unknown>);
    } else {
      masked[k] = v;
    }
  }
  return masked;
}

export function getClientIp(request: NextRequest): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? null;
  return request.headers.get("x-real-ip") ?? null;
}

/** Best-effort audit logging; never throws. */
export async function writeAuditLog(params: {
  actorType: ActorType;
  actorId?: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  metadata?: Prisma.InputJsonValue;
  ip?: string | null;
  userAgent?: string | null;
}): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        actorType: params.actorType,
        actorId: params.actorId ?? null,
        action: params.action,
        targetType: params.targetType ?? null,
        targetId: params.targetId ?? null,
        metadata: params.metadata,
        ip: params.ip ?? null,
        userAgent: params.userAgent ?? null,
      },
    });
  } catch (err) {
    console.warn("[writeAuditLog] skipped:", err instanceof Error ? err.message : err);
  }
}

/** Standard error response helper. */
export function handleApiError(err: unknown, context: string): NextResponse {
  if (err instanceof AuthError) {
    return NextResponse.json({ ok: false, error: err.message }, { status: err.statusCode });
  }
  if (isDbUnavailableError(err)) {
    console.warn(`[${context}] database unavailable`);
    return NextResponse.json({ ok: false, error: "Database unavailable.", fallback: true }, { status: 503 });
  }
  console.error(`[${context}] unexpected error:`, err);
  return NextResponse.json({ ok: false, error: "Internal server error." }, { status: 500 });
}