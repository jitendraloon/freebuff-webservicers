import type { UserRole, UserStatus } from "@/lib/types";

/** Structured auth error carrying an HTTP status code. */
export class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 401) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}

/** Minimal user shape attached to a validated session. */
export interface SessionUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
  createdAt: Date;
}

/** Permission check against a role's module/action grants. */
export function hasPermission(
  permissions: Array<{ module: string; action: string }> | null,
  module: string,
  action: string,
): boolean {
  if (!permissions) return false;
  return permissions.some(
    (p) => (p.module === "*" || p.module === module) && (p.action === "*" || p.action === action),
  );
}