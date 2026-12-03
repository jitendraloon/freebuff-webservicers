# WebServicers — Mock Data, Seed & Known Bugs

**Part of:** REA Master Plan (`/docs/REA-MASTER-PLAN/00-master-index.md`)  
**Document:** 06 of 7

---

## 1. Client-side mock data — `portal-store.ts`

**File:** `src/app/(portal)/dashboard/_data/portal-store.ts` (`"use client"`)
- React store `usePortalStore()` with `localStorage` persistence (key `ws_portal_state_v1`)
- Seeded with `INITIAL_PORTAL_STATE`; rehydrates from `localStorage` on mount
- **Important:** the portal dashboard reads from this mock store, **not** from `/api/*` endpoints. Server-side API and client mock state are disconnected.

**`INITIAL_PORTAL_STATE` contents:**

Profile — Alex Morgan, alex.morgan@webservicers.io, Northstar Digital Labs, tz America/New_York, supportPin "482910", 2FA false, SSO: Google connected (2026-09-12), Microsoft disconnected, GitHub connected (2026-10-03).

Orders (3):
- WS-2026-1042 — SEO & AI Search Optimization, Growth, MONTHLY, IN_PROGRESS, $1,499.00, inv_9012; brief: target domain webservicers.io, competitors ahrefs/semrush; 2 deliverables; timeline: placed/brief-verified/in-progress/current
- WS-2026-1038 — Website Design & UI Systems, Enterprise, ONCE, COMPLETED, $3,999.00, inv_9008
- WS-2026-1031 — Google Search Ads, Standard, MONTHLY, PENDING, $799.00, inv_9015; awaiting payment

Invoices (3):
- INV-2026-9015 — UNPAID $799.00, due 2026-12-02 (order ord_1031)
- INV-2026-9012 — PAID $1,499.00 via Stripe (order ord_1042)
- INV-2026-9008 — PAID $3,999.00 via PayPal (order ord_1038), $200.00 discount, items incl. "Custom SVG Iconography Add-on" $200.00

Balance movements (3):
- mov_501 CREDIT +$300.00 "Wallet top-up via Stripe" (DEP-STR-88412)
- mov_502 DEBIT -$19.50 "SMM Order #7701 — Instagram High-Retention Followers (2,500)"
- mov_503 DEBIT -$32.00 "SMM Order #7704 — YouTube Organic Views (10,000)"
→ Computed wallet balance: $248.50

Tickets (2):
- TKT-2026-301 — "Verify Google Search Console property for WS-2026-1042", SEO & Analytics, AWAITING_REPLY, HIGH, 2 messages
- TKT-298 — "Need VAT ID added to future billing invoices", Billing & Accounts, RESOLVED, LOW

SMM services (10): Instagram followers $7.80/1k (100–50k), Instagram likes $2.40/1k, YouTube views $3.20/1k (500–500k), YouTube subscribers $28.50/1k, TikTok views $0.95/1k (1k–1M), TikTok followers $6.40/1k, LinkedIn followers $22.00/1k, LinkedIn engagement $14.50/1k, X impressions $1.80/1k, Telegram members $4.50/1k. Each with min/max qty, avgTime, refillSupported.

SMM orders (2): SMM-7704 YouTube views 10,000 $32.00 IN_PROGRESS (startCount 1420, remains 3400, link youtube.com/watch?v=dQw4w9WgXcQ); SMM-7701 Instagram followers 2,500 $19.50 COMPLETED.

**Store actions:** `addFunds`, `payInvoice`, `placeServiceOrder`, `placeSmmOrder` (charge = round((qty/1000)*ratePerThousand*100), wallet-debit validated), `refreshSmmOrder` (artificial state machine: PENDING→IN_PROGRESS with remains ×0.45, else COMPLETED with remains 0), `createTicket`, `replyToTicket`, `updateTicketStatus`, `updateProfile`, `computeWalletBalanceCents`.

## 2. Service catalog mock — `services.ts`

**File:** `src/data/services.ts`
- `SERVICES: ServiceCatalogItem[]` — 16 services (see `05-features-and-modules.md` for full list and prices)
- Each: tiers [Standard, Growth, Enterprise], deliverables[], process[4 steps], metrics[], faqs[]
- `getServiceBySlug(slug)`, `getServicesByCategory(category)`
- `SERVICE_FILTER_CATEGORIES`: ["All","Presence","Promote","Analytics"]
- `CURRENCY_RATES`: USD 1, EUR 0.92, GBP 0.79, CAD 1.38, AUD 1.52, INR 84
- `formatServicePrice(priceUsd, currency, annualDiscount)` — 20% annual discount
- Note: `ServiceCategory` type in `services.ts` is "Presence"\|"Promote"\|"Analytics" while `src/lib/constants.ts` `SERVICE_CATEGORIES` is a different list (WEB_DESIGN, SEO, SOCIAL_MEDIA, ...) — **inconsistent taxonomy** between modules.

## 3. Blog mock — `blog-data.ts`

**File:** `src/lib/blog-data.ts`
- `BLOG_ARTICLES`: 5 articles with slugs, titles, categories, readTime, author, takeaways, sections
- `BLOG_CATEGORIES`: ["All","SEO","Paid Ads","Web Design","Analytics","Growth Strategy"]
- `getArticleBySlug(slug)`

## 4. Prisma seed — `seed.ts`

**Command:** `npm run db:seed` (`npx tsx prisma/seed.ts`) — idempotent upserts.

Seed order: roles → users → catalog → payment gateways → currencies → integrations.

**Users seeded:**
- `admin@webservicers.com` / `Admin@123456` — ADMIN, Super Admin roleGroup, email verified
- `client@webservicers.com` / `Client@123456` — USER, email verified

**Roles seeded:** Super Admin (`*/*`), Support Agent (tickets `*`, orders `read`, customers `read`, kb `*`), SEO Specialist (seo `*`, reports `*`), Billing Manager (billing `*`, payments `*`, coupons `*`)

**Catalog:** 3 categories (Presence/Promote/Analytics), 16 products from `SERVICES`, 3 tiers each (MONTHLY billing), `social-media-marketing` typed SMM else SERVICE.

**Gateways:** wallet (enabled), bank_manual (enabled), stripe/paypal/razorpay/payu/cashfree/coinpayments (disabled) — all `isBuiltin: true`.

**Currencies:** USD/EUR/GBP/INR/AUD/CAD/CNY enabled.

**Integrations:** only `storage/local` enabled; all mail/sms/captcha/ai/seo providers disabled.

---

## 5. Known bugs, inconsistencies & risk items

### B1 — Portal dashboard uses client mock, not server API
**Location:** `src/app/(portal)/dashboard/_data/portal-store.ts`
The `/dashboard/*` pages render `INITIAL_PORTAL_STATE` (hardcoded Alex Morgan data persisted to `localStorage`) instead of calling `/api/orders`, `/api/invoices`, etc. Server-side data and client portal data can diverge; any change to the real API will not be reflected in the portal UI.

### B2 — Fragile DB-unavailability detection
**Location:** `src/server/api-helpers.ts:78`
`msg.includes("database") && msg.includes("unavailable")` is embedded as the last clause of a long `if` chain inside `isDbUnavailableError()`. It works logically but is opaque and easy to break during edits; message matching is fragile across Prisma/driver versions.

### B3 — Inconsistent Request type in login route
**Location:** `src/app/api/auth/login/route.ts:23`
Handler signature uses native `Request` while every other route uses Next.js `NextRequest`. Functionally equivalent but inconsistent with the codebase convention.

### B4 — Ambiguous TOTP secret encryption
**Location:** `src/app/api/auth/login/route.ts:12-21` (`resolveTotpSecret`)
If `twoFactorSecret` contains `:`, it is decrypted via `decrypt()` (`src/server/crypto.ts`); otherwise used raw. No clear contract for which secrets are encrypted; decryption failure silently falls back to the raw (possibly encrypted) string, which would cause TOTP verification to fail.

### B5 — Artificial SMM refresh state machine (mock only)
**Location:** `portal-store.ts` `refreshSmmOrder()`
PENDING→IN_PROGRESS sets `remains = round(remains × 0.45)`; any other non-terminal status → COMPLETED with `remains: 0`. This is client-side simulation with no real provider sync; the server `/api/smm/orders` places orders and enqueues `smm_dispatch` jobs but there is no visible provider fulfillment webhook updating `SmmOrder.status`/`remains`.

### B6 — No OAuth providers enabled by default
**Location:** `prisma/seed.ts` `seedIntegrations()` + auth routes
OAuth routes exist (`/api/auth/oauth/[provider]`), but every integration is seeded `enabled: false`; no provider credentials configured. Social login is non-functional out of the box.

### B7 — Most payment gateways disabled by default
**Location:** `prisma/seed.ts` `seedPaymentGateways()`
Only `wallet` and `bank_manual` are enabled; stripe/paypal/razorpay/payu/cashfree/coinpayments are seeded disabled. Real card/checkout flows require manual enablement + configEnc setup.

### B8 — Hardcoded dev secrets in `.env`
**Location:** `.env` (committed)
`DATABASE_URL="mysql://root:root@localhost:3306/webservicers"`, `SESSION_SECRET="devsecret1234567890abcdef"`, `ENCRYPTION_KEY="devencr1234567890abcdef"`, `CRON_SECRET="devcron"`. `NODE_ENV="development"`. Production deployments must rotate all of these.

### B9 — Default JWT_SECRET fallback
**Location:** `server.js:98-100`
If `JWT_SECRET` is unset, falls back to hardcoded `"webservicers-super-secure-jwt-key-default-2026"`; `NEXTAUTH_SECRET` falls back to `JWT_SECRET`. Weak default for production.

### B10 — Best-effort audit log may drop events
**Location:** `src/server/api-helpers.ts:230-256` (`writeAuditLog`)
`db.auditLog.create` errors are caught and only warned via `console.warn`. Mutating operations still succeed even if the audit record is not written — audit trail is not guaranteed.

### B11 — Session validation does not enforce email verification or 2FA
**Location:** `src/server/auth/session.ts:91` (`validateSession`)
Only `user.status === "SUSPENDED"` invalidates a session. Unverified emails and 2FA-not-enforced states do not block session validity (2FA is only challenged at login).

### B12 — Middleware does not enforce admin roles
**Location:** `src/middleware.ts:82-88`
`/admin` routes are gated only on cookie presence (`ws_session`); actual ADMIN/STAFF role checks happen server-side in pages/API handlers. A logged-in USER with a cookie can reach `/admin` paths at the middleware layer (will be rejected later server-side, but the middleware gives a false sense of protection).

### B13 — BigInt → JSON conversion may lose precision
**Location:** `src/server/api-helpers.ts:168-184` (`toJsonSafe`) and Prisma schema (price fields are `BigInt`)
`Number(value)` is used when safe; values above `Number.MAX_SAFE_INTEGER` fall back to `.toString()`. Order/invoice totals in cents are unlikely to exceed safe-integer range, but high-volume balances could serialize inconsistently (number vs string) across responses.

### B14 — SEO fetch swallows all errors silently
**Location:** `src/app/(portal)/dashboard/seo/workspace/_lib/seo-client.ts:27-29` (`fetchSeoWithFallback`)
Any `fetch` error or non-ok response returns the local `fallback` with `fromApi: false` and no error surfaced to the UI — SEO data failures are invisible to the user.

### B15 — Inconsistent service category taxonomy
**Location:** `src/data/services.ts` vs `src/lib/constants.ts`
`services.ts` `ServiceCategory` = "Presence"|"Promote"|"Analytics"; `constants.ts` `SERVICE_CATEGORIES` = WEB_DESIGN|SEO|SOCIAL_MEDIA|PAID_ADS|SMM_PANEL|CONTENT_MARKETING|BRANDING|ANALYTICS|DIGITAL_PRODUCTS. Two unrelated classifications coexist.

### B16 — Installer writes `.env` and runs seed with no visible rollback
**Location:** `src/app/api/install/*`
`/api/install/finalize` persists env and seeds. If seeding partially fails (logged as warning, see `seed.ts`/`seed.ts` try/catch), installation reports success despite missing seed rows.

---

## 6. Quick reference: default credentials

| Account | Email | Password | Role |
|---------|-------|----------|------|
| System Administrator | `admin@webservicers.com` | `Admin@123456` | ADMIN (Super Admin) |
| Demo Customer | `client@webservicers.com` | `Client@123456` | USER |

Portal mock profile: `alex.morgan@webservicers.io` (no password; localStorage-only).

---

*End of REA Master Plan (7 documents).*