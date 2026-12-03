# WebServicers — Routes & Endpoints

**Part of:** REA Master Plan (`/docs/REA-MASTER-PLAN/00-master-index.md`)  
**Document:** 02 of 7

---

## Summary

| Surface | Count |
|---------|-------|
| Next.js pages (`page.tsx`) | 258 |
| API routes (`route.ts`) | 70 |
| Root layouts (`layout.tsx`) | 6 |
| Route groups | `(marketing)`, `(portal)`, `(admin)` |

All API routes live under `src/app/api/`. All responses are JSON. The canonical API error envelope is `{ ok: boolean, error?: string, ... }`. Monetary `BigInt` fields are normalized to JSON-safe numbers via `toJsonSafe()`.

## Middleware (`src/middleware.ts`)

Matcher: `/((?!_next/static|_next/image|favicon.ico).*)` — every request except static assets.

**Public paths (no session required):**
`/`, `/login`, `/register`, `/pricing`, `/services`, `/about`, `/blog`, `/contact`, `/careers`, `/help`, `/tools`, `/talk-to-an-expert`, `/terms`, `/privacy`, `/sitemap`, `/press`, `/cookie-settings`, all service marketing pages (`/website`, `/website-design`, `/seo`, `/google-my-business`, `/google-search-ads`, `/google-shopping-ads`, `/facebook-ads`, `/instagram-ads`, `/youtube-ads`, `/tiktok-marketing`, `/linkedin-marketing`, `/android-marketing`, `/marketing-analytics`), plus `/api/auth/*`, `/api/health`, `/api/cron/*`, `/api/install/*`, `/api/admin`, `/install`, `/blog/*`, `/pages/*`, and static file extensions.

**Session guard:** requests to `/dashboard` or `/admin` without cookie `ws_session` are redirected 302 to `/login?redirect=<path>`. Admin role enforcement is performed server-side (middleware only asserts cookie presence).

---

## A. Marketing pages — `(marketing)` group

Public, no auth required.

| Route | Page | Purpose |
|-------|------|---------|
| `/` | `page.tsx` | Home / landing |
| `/about` | `page.tsx` | Company about |
| `/contact` | `page.tsx` | Contact form |
| `/pricing` | `page.tsx` | Pricing plans |
| `/services` | `page.tsx` | Service catalog index |
| `/services/[slug]` | `page.tsx` | Individual service detail |
| `/pages/social-media-marketing-services` | `page.tsx` | SMM services page |
| `/blog` | `page.tsx` | Blog index |
| `/blog/[slug]` | `page.tsx` | Blog article detail |
| `/careers` | `page.tsx` | Careers |
| `/help` | `page.tsx` | Help center / KB |
| `/tools` | `page.tsx` | Free tools |
| `/talk-to-an-expert` | `page.tsx` | Expert consultation |
| `/press` | `page.tsx` | Press |
| `/legal` | `page.tsx` | Legal |
| `/terms` | `page.tsx` | Terms of service |
| `/privacy` | `page.tsx` | Privacy policy |
| `/cookies` | `page.tsx` | Cookie policy |
| `/cookie-settings` | `page.tsx` | Cookie preferences |
| `/install` | `page.tsx` | Installer entry |
| `/sitemap` | `page.tsx` | Sitemap |
| Marketing service pages (each `page.tsx`): `/website`, `/website-design`, `/seo`, `/google-my-business`, `/google-search-ads`, `/google-shopping-ads`, `/facebook-ads`, `/instagram-ads`, `/youtube-ads`, `/tiktok-marketing`, `/linkedin-marketing`, `/android-marketing`, `/marketing-analytics` | — | Per-service landing pages; data from `src/data/services.ts` |
| `/login` | `page.tsx` | Customer login |
| `/register` | `page.tsx` | Customer registration |

## B. Portal pages — `(portal)` group (`/dashboard/*`)

Requires `ws_session` cookie (customer role). Each entry is a `page.tsx`.

| Route | Page | Purpose |
|-------|------|---------|
| `/dashboard` | `page.tsx` | Dashboard home |
| `/dashboard/account` | `page.tsx` | Account settings |
| `/dashboard/profile` | `page.tsx` | Profile |
| `/dashboard/security` | `page.tsx` | Security |
| `/dashboard/2fa` | `page.tsx` | Two-factor auth |
| `/dashboard/plans` | `page.tsx` | Subscription plans |
| `/dashboard/pricing` | `page.tsx` | Billing pricing |
| `/dashboard/billing` | `page.tsx` | Billing overview |
| `/dashboard/billing/[id]` | `page.tsx` | Invoice/bill detail |
| `/dashboard/invoices` | `page.tsx` | Invoice list |
| `/dashboard/invoices/[id]` | `page.tsx` | Invoice detail |
| `/dashboard/orders` | `page.tsx` | Order list |
| `/dashboard/orders/new` | `page.tsx` | New order |
| `/dashboard/orders/create` | `page.tsx` | Create order |
| `/dashboard/orders/[id]` | `page.tsx` | Order detail |
| `/dashboard/funds` | `page.tsx` | Wallet / funds |
| `/dashboard/add-funds` | `page.tsx` | Add funds / top-up |
| `/dashboard/topup` | `page.tsx` | Top-up page |
| `/dashboard/wallet` | `page.tsx` | Wallet |
| `/dashboard/balance` | `page.tsx` | Balance |
| `/dashboard/team` | `page.tsx` | Team / sub-accounts |
| `/dashboard/sub-accounts` | `page.tsx` | Sub-accounts |
| `/dashboard/affiliate` | `page.tsx` | Affiliate program |
| `/dashboard/tickets` | `page.tsx` | Support tickets |
| `/dashboard/tickets/new` | `page.tsx` | New ticket |
| `/dashboard/support` | `page.tsx` | Support hub |
| `/dashboard/support/new` | `page.tsx` | New support request |
| `/dashboard/integrations` | `page.tsx` | Connected integrations |
| `/dashboard/settings` | `page.tsx` | Settings |
| `/dashboard/website` | `page.tsx` | Managed website |
| `/dashboard/services` | `page.tsx` | Active services |
| `/dashboard/smm` | `page.tsx` | SMM panel index |
| `/dashboard/smm/services` | `page.tsx` | SMM services catalog |
| `/dashboard/smm/orders` | `page.tsx` | SMM order list |
| `/dashboard/smm/new` | `page.tsx` | New SMM order |
| `/dashboard/smm/new-order` | `page.tsx` | New SMM order (alt) |
| `/dashboard/smm/create` | `page.tsx` | Create SMM order |
| SEO workspace (`/dashboard/seo/*`): `page.tsx`, `agent/`, `agent-setup/`, `audit/`, `backlinks/`, `briefs/`, `citations/`, `competitors/`, `context/`, `dashboard/`, `domain-overview/`, `gsc/`, `gsc-insights/`, `health/`, `keywords/`, `keyword-research/`, `local/`, `local-seo/`, `meta-studio/`, `on-page/`, `page.tsx` (index), `prompts/`, `prompt-explorer/`, `prompt-research/`, `prompt-tracking/`, `rank-tracking/` (x2: top-level + workspace), `rankings/`, `ranks/`, `reports/`, `saved-keywords/`, `schema/`, `serp/`, `settings/`, `site-audit/` (top-level + workspace), `writer/`, `workspace/` (index + `agent-setup`, `backlinks`, `citations`, `context`, `dashboard`, `domain-overview`, `gsc-insights`, `health`, `keyword-research`, `local-seo`, `meta-studio`, `on-page`, `page.tsx`, `prompt-explorer`, `prompt-research`, `prompt-tracking`, `rank-tracking`, `reports`, `saved-keywords`, `schema`, `serp`, `settings`, `site-audit`, `writer`) | — | Full SEO suite (see `05-features-and-modules.md`) |

Portal data note: the dashboard reads primarily from the client-side mock store `src/app/(portal)/dashboard/_data/portal-store.ts` (`INITIAL_PORTAL_STATE`, persisted to `localStorage` key `ws_portal_state_v1`), **not** directly from `/api/*` endpoints. See `06-mock-data-seed-bugs.md`.

## C. Admin pages — `(admin)` group (`/admin/*`)

Requires authenticated session + staff/admin role (enforced server-side).

| Route | Page | Purpose |
|-------|------|---------|
| `/admin` | (shell) | Admin console root |
| `/admin/dashboard` / `/admin/overview` | `overview/page.tsx` | Admin overview |
| `/admin/users` | `users/page.tsx` | User management |
| `/admin/staff` | `staff/page.tsx` | Staff list |
| `/admin/staff/roles` | `staff/roles/page.tsx` | Staff roles |
| `/admin/staff/hiring` | `staff/hiring/page.tsx` | Staff hiring |
| `/admin/team` | `team/page.tsx` | Team |
| `/admin/transactions` | `transactions/page.tsx` | Transactions |
| `/admin/wallet` | `wallet/page.tsx` | Admin wallet |
| `/admin/billing` | (API-backed) | Admin billing |
| `/admin/commerce` | (API-backed) | Admin commerce |
| `/admin/coupons` | (API-backed) | Admin coupons |
| `/admin/services` | `smm/services/page.tsx` | Admin services (SMM) |
| `/admin/smm` | `smm/page.tsx` | Admin SMM |
| `/admin/smm/services` | `smm/services/page.tsx` | Admin SMM services |
| `/admin/smm/providers` | `smm/providers/page.tsx` | Admin SMM providers |
| `/admin/updates` | `updates/page.tsx` | Platform updates |
| `/admin/updates/page.tsx`? | `updates/page.tsx` | Updates index |
| `/admin/tickets` | `tickets/page.tsx` | Admin tickets |
| `/admin/support` | `support/page.tsx` | Support console |
| `/admin/support/inbox` | `support/inbox/page.tsx` | Inbox |
| `/admin/support/statuses` | `support/statuses/page.tsx` | Statuses |
| `/admin/support/replies` | `support/replies/page.tsx` | Replies |
| `/admin/support/kb` | `support/kb/page.tsx` | Knowledge base |
| `/admin/support/canned` | `support/canned/page.tsx` | Canned replies |
| `/admin/support/bulk-notifications` | `support/bulk-notifications/page.tsx` | Bulk notifications |
| `/admin/support/fields` | `support/fields/page.tsx` | Ticket fields |
| `/admin/inbox` | `inbox/page.tsx` | Global inbox |
| `/admin/health` | `health/page.tsx` | System health |
| `/admin/incidents` | `incidents/page.tsx` | Incidents |
| `/admin/store` | `store/page.tsx` | Store |
| `/admin/store/pages` | `store/pages/page.tsx` | Store pages |
| `/admin/workspaces` | `workspaces/page.tsx` | Workspaces |
| `/admin/workspace-manager` | `workspace-manager/page.tsx` | Workspace manager |
| `/admin/settings` | `settings/page.tsx` | Admin settings |
| `/admin/integrations` | (API-backed) | Admin integrations |
| `/admin/impersonate` | (API-backed) | Admin impersonation |
| `/admin/backups` | (API-backed) | Backups |

## D. API routes — all 70 (`src/app/api/`)

Each entry: `METHOD /path` — purpose — auth requirement.

### Auth
- `POST /api/auth/register` — user registration (validated by `registerSchema`) — public
- `POST /api/auth/login` — email/password login + optional TOTP; sets `ws_session` cookie — public
- `POST /api/auth/logout` — destroy session + clear cookie — authenticated
- `GET /api/auth/me` — current user profile — authenticated
- `POST /api/auth/2fa` — GET: TOTP status/URI; POST: verify/enable 2FA — authenticated
- `GET|POST /api/auth/oauth/[provider]` — OAuth initiate — public
- `GET /api/auth/oauth/[provider]/callback` — OAuth callback — public

### Health / cron
- `GET /api/health` — health status — public
- `GET /api/health/liveness` — liveness probe — public
- `GET /api/health/readiness` — readiness probe — public
- `POST /api/cron/tick` — cron tick (requires `CRON_SECRET`) — protected

### Orders (customer)
- `GET /api/orders` — list orders (filter `status`, `userId`; paginated `limit`/`offset`) — authenticated (staff see all, customers see own)
- `POST /api/orders` — create order + invoice + client services (transactional; coupon support) — authenticated
- `GET /api/orders/[id]` — order detail — authenticated
- `GET|POST /api/orders/[id]/requirements` — order requirement fields — authenticated
- `GET|POST /api/orders/[id]/conversations` — order conversations — authenticated

### SMM panel
- `GET /api/smm/services` — list SMM services — authenticated
- `GET /api/smm/providers` — list SMM providers — authenticated
- `GET /api/smm/orders` — list SMM orders (staff see all) — authenticated
- `POST /api/smm/orders` — place SMM order (wallet debit + `smm_dispatch` job) — authenticated

### Payments
- `GET /api/payments/gateways` — list configured payment gateways — public/auth
- `POST /api/payments/checkout` — create checkout session — authenticated
- `POST /api/payments/webhook/[gateway]` — gateway webhook handler — public (webhook)

### Services / products (catalog)
- `GET /api/services` — public service catalog — public
- `GET /api/admin/products` — admin product management — admin
- `GET /api/admin/services` — admin services — admin

### CRM / support
- `GET|POST /api/crm/leads` — leads — authenticated (fallback to mock if DB unavailable)
- `GET|POST /api/crm/tickets` — support tickets — authenticated
- `POST /api/crm/kyc` — KYC document submission — authenticated
- `POST /api/crm/gdpr` — GDPR export/delete request — authenticated

### SEO suite
- `GET|POST /api/seo/projects` — SEO projects — authenticated
- `GET|POST /api/seo/audit` — site audits — authenticated
- `GET|POST /api/seo/research` — keyword research — authenticated
- `GET|POST /api/seo/prompts` — prompt tracking — authenticated
- `GET|POST|... /api/seo/mcp/[projectId]` — SEO MCP (Model Context Protocol) endpoint per project — authenticated

### Installer (pre-setup)
- `GET /api/install/check` — environment/install readiness — public
- `POST /api/install/database` — configure DB connection — public
- `POST /api/install/admin` — create admin account — public
- `POST /api/install/finalize` — finalize installation (writes `.env`, runs seed) — public

### Admin operations
- `GET /api/admin/overview` — admin dashboard stats — admin
- `GET /api/admin/orders` — all orders — admin
- `GET /api/admin/orders/abandoned` — abandoned orders — admin
- `GET /api/admin/orders/cancellations` — cancellations — admin
- `GET|POST /api/admin/users` — user management — admin
- `GET|POST /api/admin/staff` — staff CRUD — admin
- `GET /api/admin/settings` — settings — admin
- `GET|POST /api/admin/coupons` — coupons — admin
- `GET|POST /api/admin/billing` — billing — admin
- `GET|POST /api/admin/commerce` — commerce — admin
- `GET|POST /api/admin/integrations` — integrations — admin
- `GET|POST /api/admin/impersonate` — impersonate user — admin
- `GET|POST /api/admin/inbox` — inbox — admin

### Backups (admin)
- `GET|POST /api/admin/backups` — list/create backups — admin
- `POST /api/admin/backups/create` — create backup — admin
- `GET /api/admin/backups/download` — download backup — admin
- `POST /api/admin/backups/restore` — restore backup — admin
- `GET|POST /api/admin/backups/schedules` — backup schedules — admin
- `POST /api/admin/backups/schedules/run` — run schedule — admin
- `GET|POST /api/admin/backups/settings` — backup settings — admin
- `GET /api/admin/backups/verify` — verify backup — admin

### Updates / updater (admin)
- `GET|POST /api/admin/updates/check` — check for updates — admin
- `GET /api/admin/updates/providers` — update providers — admin
- `POST /api/admin/updates/install` — install update (background) — admin
- `GET /api/admin/updates/status` — update job status — admin
- `GET /api/admin/updates/logs` — update logs — admin
- `POST /api/admin/updates/cancel` — cancel update — admin
- `POST /api/admin/updates/rollback` — rollback update — admin
- `POST /api/admin/updates/reset` — reset update state — admin
- `POST /api/admin/updates/upload` — manual update package upload — admin

### Misc
- `GET|POST /api/affiliates` — affiliates — authenticated
- `GET|POST /api/user/sub-accounts` — user sub-accounts — authenticated
- `POST /api/copilotkit` — AI copilot endpoint — authenticated (AI lookup with fallback warning)

---

## E. Request/response conventions

- Auth: `ws_session` HttpOnly cookie; validated against `Session.tokenHash` (SHA-256). Expired/suspended sessions rejected.
- Validation: `zod` schemas in `src/lib/validators.ts` (`loginSchema`, `registerSchema`, `leadSchema`, `orderSchema`, `ticketSchema`).
- Error handling: `handleApiError(err, context)` maps `AuthError` → 401/403, DB-unavailable → 503 `{fallback:true}`, unexpected → 500.
- Audit: mutating routes call `writeAuditLog(...)` (best-effort, never throws).
- IP extraction: `getClientIp()` from `x-forwarded-for` / `x-real-ip`.

---

*Next document: `03-data-models-and-schema.md`.*