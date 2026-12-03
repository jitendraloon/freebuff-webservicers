# WebServicers — Auth, Sessions & RBAC

**Part of:** REA Master Plan (`/docs/REA-MASTER-PLAN/00-master-index.md`)  
**Document:** 04 of 7

---

## Session lifecycle

**Cookie:** `ws_session` (constant `SESSION_COOKIE_NAME` in `src/lib/constants.ts`)
- HttpOnly: `true`
- SameSite: `lax`
- Secure: `true` only when `NODE_ENV === "production"`
- Path: `/`
- TTL: 30 days by default (`DEFAULT_SESSION_TTL_SECONDS = 60*60*24*30`); login with `rememberMe` false → 7 days

**Token storage (server-side):**
- Raw token = 32 random bytes hex (`crypto.randomBytes(32).toString("hex")`)
- Stored as `tokenHash` = SHA-256(raw token) in Prisma `Session.tokenHash` (@unique)
- Raw token is only returned to the caller to set the cookie; never persisted in plaintext

**Core functions** (`src/server/auth/session.ts`):
- `createSession(userId, { impersonatedByAdminId?, ttlSeconds?, setCookie? })` — creates `Session` record, sets cookie unless `setCookie: false`, returns `{ token, expiresAt }`
- `validateSession(token)` — hashes token, looks up `Session` (includes `user`), deletes if expired, returns `null` if user missing or `user.status === "SUSPENDED"`; returns `ValidatedSession { session, user }`
- `destroySession(token?)` — deletes session by cookie or passed token, clears cookie
- `getSessionFromCookies()` — reads `ws_session` via `next/headers` cookies and validates

## Password

**File:** `src/server/auth/password.ts`
- Algorithm: bcryptjs, `SALT_ROUNDS = 12`
- `hashPassword(password)` → bcrypt hash
- `verifyPassword(password, hash)` → boolean; returns `false` if either input empty

## TOTP (two-factor auth)

**File:** `src/server/auth/totp.ts` (self-contained, no external OTP library)
- RFC 6238, SHA-1, 6 digits, 30-second step, verification window ±1 step
- `generateTotpSecret(byteLength = 20)` — Base32 (RFC 4648, no padding) of 20 random bytes
- `verifyTotpToken(secret, token, window = 1)` — constant-time comparison via `crypto.timingSafeEqual`; normalizes spaces/dashes; requires `^\d{6}$`
- `getTotpUri(email, secret, issuer = "Webservicers")` — `otpauth://totp/` URI for authenticator apps
- Custom Base32 encode/decode implementations (`base32Encode` / `base32Decode`)

**At-rest handling** (in `src/app/api/auth/login/route.ts`, `resolveTotpSecret`):
- If stored `twoFactorSecret` contains `:`, it is decrypted via `decrypt()` from `src/server/crypto.ts`; otherwise used raw. The encryption contract is ambiguous (mix of encrypted/plaintext secrets possible).

## OAuth

**Routes:**
- `GET|POST /api/auth/oauth/[provider]` — initiate OAuth for provider
- `GET /api/auth/oauth/[provider]/callback` — OAuth callback
- Implementation: `src/server/auth/oauth.ts`
- No OAuth providers are enabled by default (all `auth`/`mail`/etc integrations seeded `enabled: false`); provider keys/config expected encrypted at rest.

## 2FA endpoint

**Route:** `POST /api/auth/2fa` (also GET)
- GET: returns TOTP enrollment status / provisioning URI
- POST: verify TOTP code and enable/disable 2FA on the user record (`twoFactorEnabled`, `twoFactorSecret`)

## RBAC (Role-Based Access Control)

**File:** `src/server/auth/rbac.ts`
- `AuthError` class with `statusCode` (401 = unauthenticated, 403 = insufficient permissions)
- `requireRole(allowedRoles: readonly UserRole[])` — gets session via `getSessionFromCookies()`; throws 401 if no session; throws 403 if user role not in allowed list; returns `ValidatedSession<SessionUserRecord>`
- `hasPermission(userId, module, action)` —
  1. Returns `false` if missing args
  2. Loads user (`id`, `role`, `status`, `roleGroupId`); returns `false` if not found or `status === "SUSPENDED"`
  3. Returns `true` if `user.role === "ADMIN"` (admin bypasses all permission checks)
  4. Returns `false` if no `roleGroupId`
  5. Queries `RolePermission` where `roleId = roleGroupId` and matches `{module, action}` OR `{module, action: "*"}` OR `{module: "*", action: "*"}`
- Roles enum (`UserRole`): USER, ADMIN, STAFF
- Seeded roles: Super Admin (`*/*`), Support Agent (tickets `*`, orders `read`, customers `read`, kb `*`), SEO Specialist (seo `*`, reports `*`), Billing Manager (billing `*`, payments `*`, coupons `*`)

## API request helpers (`src/server/api-helpers.ts`)

| Helper | Behavior |
|--------|----------|
| `parseJsonBody(request, schema)` | Parses JSON + Zod `safeParse`; returns `{ok:true,data}` or `{ok:false,response}` (400) |
| `requireAuth(allowedRoles?)` | Session via cookie; 401 if none, 403 if role mismatch, 503 `{fallback:true}` if DB unavailable, 500 on unexpected |
| `getOptionalSession()` | Session without throwing; returns `{session, dbUnavailable}` |
| `toJsonSafe(value)` | Recursively converts `BigInt` → number (or string if unsafe), handles arrays/dates/objects |
| `writeAuditLog(params)` | Best-effort `db.auditLog.create`; swallows errors (never throws); records actorType/actorId/action/target/ip/userAgent |
| `handleApiError(err, context)` | Maps `AuthError`→status, DB-unavailable→503 fallback, unexpected→500 |
| `isDbUnavailableError(err)` | Detects Prisma P1001/P1002/P1003/P1008/P1017, ECONNREFUSED, ETIMEDOUT, init/panic errors |
| `getClientIp(request)` | `x-forwarded-for` (first) or `x-real-ip` |
| `maskSecret(secret)` / `maskConfigObject(config)` | Masking for secrets in admin responses |

## Middleware guards (`src/middleware.ts`)

- Public path allow-list (see `02-routes-and-endpoints.md`) bypasses session check entirely.
- `/dashboard` or `/admin` without `ws_session` cookie → 302 redirect to `/login?redirect=<path>`.
- Middleware does **not** enforce roles on `/admin`; role enforcement is server-side in pages/layouts/API handlers. Cookie presence is the only middleware gate.

## Login flow (`POST /api/auth/login`)

1. Validate body with `loginSchema` (email, password, optional `totpCode`, `rememberMe`)
2. `db.user.findUnique` by email (selects id, name, email, role, status, passwordHash, twoFactorEnabled, twoFactorSecret)
3. If no user or no `passwordHash` → 401 "Invalid email or password."
4. `verifyPassword(password, user.passwordHash)` → 401 on failure
5. If `user.status !== "ACTIVE"` → 403 "Account is suspended or inactive."
6. If `user.twoFactorEnabled`:
   - missing `totpCode` → 401 `{requiresTwoFactor: true}`
   - no `twoFactorSecret` → 500 misconfigured
   - `verifyTotpToken(resolveTotpSecret(secret), totpCode)` → 401 `{requiresTwoFactor: true}` on failure
7. `createSession(user.id, { ttlSeconds: rememberMe ? 30d : 7d })`
8. Update `user.lastLoginAt`
9. Best-effort `db.auditLog.create` action `AUTH_LOGIN`
10. Returns `{ user: {id, name, email, role} }`

## Observations / security notes

- Session validation rejects `SUSPENDED` users but does **not** check `emailVerifiedAt` or 2FA enrollment state at validation time (2FA is enforced only at login).
- `writeAuditLog` silently swallows DB errors — audit trail may be lost during outages (best-effort by design).
- `resolveTotpSecret` falls back to raw secret if decryption fails — mixed encrypted/plaintext TOTP secrets are possible.
- Default `JWT_SECRET` fallback in `server.js` is a hardcoded dev string if `JWT_SECRET` is unset.
- `.env` commits dev secrets (`SESSION_SECRET`, `ENCRYPTION_KEY`, `CRON_SECRET`, `DATABASE_URL root/root`).

---

*Next document: `05-features-and-modules.md`.*