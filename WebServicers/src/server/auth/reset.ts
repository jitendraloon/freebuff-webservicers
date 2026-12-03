import crypto from "node:crypto";
import { db } from "@/server/db";
import { hashPassword } from "@/server/auth/password";

const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

/** Create a DB-backed password reset token and return the raw token (emailed to the user). */
export async function createPasswordReset(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);
  // Invalidate any prior unused tokens for this user.
  await db.passwordReset.updateMany({ where: { userId, used: false }, data: { used: true } });
  await db.passwordReset.create({ data: { userId, tokenHash: hashToken(token), expiresAt } });
  return token;
}

export type ConsumeResult =
  | { ok: true; userId: string }
  | { ok: false; error: string };

/** Validate and consume a reset token, updating the user's password and clearing sessions. */
export async function consumePasswordReset(token: string, newPassword: string): Promise<ConsumeResult> {
  if (!token || token.length < 16) return { ok: false, error: "Invalid reset token." };
  if (newPassword.length < 8) return { ok: false, error: "Password must be at least 8 characters." };

  const record = await db.passwordReset.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!record || record.used) return { ok: false, error: "This reset link is invalid or has already been used." };
  if (record.expiresAt <= new Date()) return { ok: false, error: "This reset link has expired. Request a new one." };

  const passwordHash = await hashPassword(newPassword);
  await db.$transaction([
    db.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    db.passwordReset.update({ where: { id: record.id }, data: { used: true } }),
    // Force re-authentication everywhere after a password reset.
    db.session.deleteMany({ where: { userId: record.userId } }),
  ]);

  return { ok: true, userId: record.userId };
}