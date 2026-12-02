import crypto from "node:crypto";
import { cookies } from "next/headers";
import { CSRF_COOKIE_NAME, SESSION_COOKIE_NAME } from "@/lib/constants";
import { db } from "@/server/db";

const DEFAULT_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export interface CreateSessionOptions {
  ttlSeconds?: number;
  setCookie?: boolean;
}

export interface ValidatedSession<TUser = unknown> {
  session: {
    id: string;
    userId: string;
    expiresAt: Date;
  };
  user: TUser;
}

/** Create a DB-backed session, set the HttpOnly cookie, and issue a CSRF cookie. */
export async function createSession(
  userId: string,
  options: CreateSessionOptions = {},
): Promise<{ token: string; csrfToken: string; expiresAt: Date }> {
  const token = randomToken();
  const ttlSeconds = options.ttlSeconds ?? DEFAULT_SESSION_TTL_SECONDS;
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

  await db.session.create({
    data: { userId, tokenHash: hashToken(token), expiresAt },
  });

  const csrfToken = randomToken(24);

  if (options.setCookie !== false) {
    const cookieStore = await cookies();
    const secure = process.env.NODE_ENV === "production";
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      expires: expiresAt,
    });
    // CSRF cookie is intentionally readable by client JS (double-submit pattern).
    cookieStore.set(CSRF_COOKIE_NAME, csrfToken, {
      httpOnly: false,
      sameSite: "lax",
      secure,
      path: "/",
      expires: expiresAt,
    });
  }

  return { token, csrfToken, expiresAt };
}

/** Validate a raw session token against the DB. */
export async function validateSession<TUser = unknown>(
  token: string,
): Promise<ValidatedSession<TUser> | null> {
  if (!token) return null;
  const record = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!record) return null;

  if (record.expiresAt <= new Date()) {
    await db.session.delete({ where: { id: record.id } }).catch(() => undefined);
    return null;
  }
  if (!record.user || record.user.status !== "ACTIVE") return null;

  return {
    session: { id: record.id, userId: record.userId, expiresAt: record.expiresAt },
    user: record.user as unknown as TUser,
  };
}

/** Destroy the current session (by token or cookie) and clear cookies. */
export async function destroySession(token?: string): Promise<void> {
  const cookieStore = await cookies();
  const activeToken = token ?? cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (activeToken) {
    await db.session.deleteMany({ where: { tokenHash: hashToken(activeToken) } });
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(CSRF_COOKIE_NAME);
}

/** Read + validate the session from the request cookies. */
export async function getSessionFromCookies<TUser = unknown>(): Promise<ValidatedSession<TUser> | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return validateSession<TUser>(token);
}