# WebServicers — Features & Modules

**Part of:** REA Master Plan (`/docs/REA-MASTER-PLAN/00-master-index.md`)  
**Document:** 05 of 7

---

## 1. Marketing site (`(marketing)` group)

**Service catalog** — data source `src/data/services.ts` (`SERVICES`, 16 items)
- Categories: Presence, Promote, Analytics
- Slugs: `website`, `website-design`, `seo`, `google-my-business`, `google-search-ads`, `google-shopping-ads`, `facebook-ads`, `instagram-ads`, `youtube-ads`, `tiktok-marketing`, `linkedin-marketing`, `android-marketing`, `marketing-analytics`, `social-media-marketing`
- Each service: `slug`, `href`, `name`, `shortName`, `category`, `iconName`, `priceUsd`, `period` ("mo"), `tagline`, `description`, `highlights[]`, `trips [Standard/Growth/Enterprise]` with `priceUsd`, `description`, `features[]`, `popular` flag, `deliverables[]`, `process[4 steps]`, `metrics[]`, `faqs[]`
- Helpers: `getServiceBySlug(slug)`, `getServicesByCategory(category)`, `CURRENCY_RATES` (USD/EUR/GBP/CAD/AUD/INR), `formatServicePrice(priceUsd, currency, annualDiscount)`
- Prices (USD/mo): website 49, website-design 149, seo 199, google-my-business 49, google-search-ads 149, google-shopping-ads 249, facebook-ads 149, instagram-ads 149, youtube-ads 199, tiktok-marketing 249, linkedin-marketing 299, android-marketing 249, marketing-analytics 99, social-media-marketing 199

**Blog** — data source `src/lib/blog-data.ts` (`BLOG_ARTICLES`, 5 articles)
- Slugs: `technical-seo-architecture-playbook`, `google-search-ads-roas-guardrails`, `high-converting-service-landing-pages`, `ga4-server-side-attribution-blueprint`, `unifying-seo-and-paid-media-budget`
- Categories: SEO, Paid Ads, Web Design, Analytics, Growth Strategy
- Helper: `getArticleBySlug(slug)`

**Marketing pages:** `/`, `/about`, `/contact`, `/pricing`, `/services`, `/services/[slug]`, `/pages/social-media-marketing-services`, `/blog`, `/blog/[slug]`, `/careers`, `/help`, `/tools`, `/talk-to-an-expert`, `/press`, `/legal`, `/terms`, `/privacy`, `/cookies`, `/cookie-settings`, `/install`, `/sitemap`, plus all 14 service landing pages. `/login`, `/register`.

## 2. Customer portal (`(portal)` group, `/dashboard/*`)

**Core pages:** dashboard, account, profile, security, 2fa, plans, pricing, billing, billing/[id], invoices, invoices/[id], orders, orders/new, orders/create, orders/[id], funds, add-funds, topup, wallet, balance, team, sub-accounts, affiliate, tickets, tickets/new, support, support/new, integrations, settings, website, services, smm, smm/services, smm/orders, smm/new, smm/new-order, smm/create.

**SEO workspace** (`/dashboard/seo/*` + `/dashboard/seo/workspace/*`): agent, agent-setup, audit, backlinks, briefs, citations, competitors, context, dashboard, domain-overview, gsc, gsc-insights, health, keywords, keyword-research, local, local-seo, meta-studio, on-page, prompts, prompt-explorer, prompt-research, prompt-tracking, rank-tracking, rankings, ranks, reports, saved-keywords, schema, serp, settings, site-audit, writer.

**Data layer:** The portal UI consumes `src/app/(portal)/dashboard/_data/portal-store.ts` — a client-side React store (`usePortalStore`) backed by `localStorage` key `ws_portal_state_v1`, seeded with `INITIAL_PORTAL_STATE`. It is **not** backed by `/api/*` calls (see `06-mock-data-seed-bugs.md`).

**Mock portal state contents (`INITIAL_PORTAL_STATE`):**
- Profile: Alex Morgan, alex.morgan@webservicers.io, Northstar Digital Labs, supportPin 482910, 2FA off, SSO: Google (connected), Microsoft (disconnected), GitHub (connected)
- Orders (3): WS-2026-1042 (SEO, Growth, IN_PROGRESS, $1,499.00), WS-2026-1038 (Website Design, Enterprise, COMPLETED, $3,999.00), WS-2026-1031 (Google Search Ads, Standard, PENDING, $799.00)
- Invoices (3): INV-2026-9015 (UNPAID $799.00, due 2026-12-02), INV-2026-9012 (PAID $1,499.00 via Stripe), INV-2026-9008 (PAID $3,999.00 via PayPal, $200.00 discount)
- Balance movements (3): +$300.00 Stripe top-up, -$19.50 SMM-7701 IG followers, -$32.00 SMM-7704 YouTube views → wallet balance $248.50
- Tickets (2): TKT-2026-301 (GSC verification, AWAITING_REPLY, HIGH), TKT-2026-298 (VAT ID, RESOLVED, LOW)
- SMM services (10): Instagram followers/likes, YouTube views/subscribers, TikTok views/followers, LinkedIn followers/engagement, X impressions, Telegram members — each with `ratePerThousand`, `minQty`, `maxQty`, `avgTime`, `refillSupported`
- SMM orders (2): SMM-7704 YouTube views 10,000 (IN_PROGRESS, $32.00), SMM-7701 Instagram followers 2,500 (COMPLETED, $19.50)

**Portal store actions:** `computeWalletBalanceCents`, `addFunds`, `payInvoice`, `placeServiceOrder`, `placeSmmOrder`, `refreshSmmOrder` (artificial PENDING→IN_PROGRESS→COMPLETED state machine), `createTicket`, `replyToTicket`, `updateTicketStatus`, `updateProfile`.

**Payment gateways (mock, `PAYMENT_GATEWAYS`):** stripe, paypal, razorpay, payu, cashfree, coinpayments, bank_manual. `INVOICE_GATEWAYS` adds "Wallet Balance".

## 3. SMM Panel

**Models:** `SmmProvider`, `SmmService`, `SmmOrder`; wallet `BalanceMovement` debits; `JobQueue` `smm_dispatch` jobs.
**API:**
- `GET /api/smm/services` — list services (with provider)
- `GET /api/smm/providers` — list providers
- `GET /api/smm/orders` — list orders (staff see all)
- `POST /api/smm/orders` — place order: validate service active + provider active, qty within [minQty,maxQty], compute `chargeCents = ceil((qty/1000) * ratePerThousand * (1+margin/100) * 100)`, assert USD wallet balance ≥ charge, transaction: create DEBIT `BalanceMovement`, create `SmmOrder` (PENDING, remains=qty), enqueue `smm_dispatch` job, audit log `SMM_ORDER_PLACED`
**Admin pages:** `/admin/smm`, `/admin/smm/services`, `/admin/smm/providers`

## 4. Payments, billing & wallet

**Models:** `PaymentGateway`, `PaymentEvent`, `Invoice`, `InvoiceItem`, `BalanceMovement`, `Coupon`, `CashVault`, `Currency`, `Order`.
**API:**
- `GET /api/payments/gateways` — gateways (wallet + bank_manual enabled by default; stripe/paypal/razorpay/payu/cashfree/coinpayments disabled)
- `POST /api/payments/checkout` — checkout session
- `POST /api/payments/webhook/[gateway]` — per-gateway webhook
- `GET /api/orders` — list orders; creates `Invoice` + `ClientService` in same transaction
- Coupons validated at order creation (enabled, expiry, maxUses, minOrderCents; PERCENT/FIXED discount; `usedCount` incremented)
- Invoice auto-PAID if `totalCents === 0`
- Admin: `/api/admin/billing`, `/api/admin/commerce`, `/api/admin/coupons`, `/api/admin/transactions`
- Seeded currencies: USD, EUR, GBP, INR, AUD, CAD, CNY with exchange rates

## 5. Orders & service lifecycle

**Flow:** `POST /api/orders` → validate items/products active → resolve package (default first package) → subtotal (package priceCents + setupFeeCents) × qty → coupon discount → total → `ORDER` (PENDING) + `INVOICE` (UNPAID, or PAID if total=0) + `ClientService[]` (PENDING, or ACTIVE if total=0) in one `$transaction` → audit log `ORDER_CREATED`.
**Statuses:** `OrderStatus` PENDING→IN_PROGRESS→COMPLETED/CANCELLED/REFUNDED; `ServiceStatus` PENDING→ACTIVE→SUSPENDED/EXPIRED/CANCELLED.
**API:** `GET /api/orders` (paginated, staff/customer scoping), `GET /api/orders/[id]`, `GET|POST /api/orders/[id]/requirements` (product requirement fields), `GET|POST /api/orders/[id]/conversations`.
**Admin:** `/api/admin/orders`, `/api/admin/orders/abandoned`, `/api/admin/orders/cancellations`.
**Portal:** orders page shows timeline steps (Order Placed → Brief Verified → In Progress → Completed) and deliverables.

## 6. CRM, support & KYC

**Models:** `Lead`, `Department`, `Ticket`, `TicketMessage`, `PredefinedReply`, `EmailTemplate`, `Notification`, `KycDocument`, `GdprRequest`, `KnowledgeBase`.
**API:**
- `GET|POST /api/crm/leads` — leads (falls back to mock if DB unavailable)
- `GET|POST /api/crm/tickets` — tickets
- `POST /api/crm/kyc` — KYC document upload (`KycDocument`, PENDING→APPROVED/REJECTED)
- `POST /api/crm/gdpr` — GDPR EXPORT/DELETE requests
**Admin pages:** `/admin/support/*` (inbox, tickets, statuses, replies, kb, canned, fields, bulk-notifications), `/admin/inbox`, `/admin/tickets`.
**Ticket statuses:** OPEN, AWAITING_REPLY, IN_PROGRESS, RESOLVED, CLOSED; priorities LOW/MEDIUM/HIGH/URGENT; `SenderType` USER/ADMIN/SYSTEM.

## 7. SEO Suite

**Models:** `SeoProject`, `SeoProjectContext`, `SeoSavedKeyword`, `SeoRankDomain`, `SeoRankKeyword`, `SeoAudit`, `SeoAuditPage`, `SeoAuditIssue`, `SeoPromptTracker`, `SeoPromptTopic`, `SeoTrackedPrompt`, `SeoPromptRun`, `SeoPromptObservation`, `SeoReport`, `SeoResultCache`, `SeoProviderBudget`.
**API:**
- `GET|POST /api/seo/projects` — projects
- `GET|POST /api/seo/audit` — audits (targetUrl, maxPages, renderJs, includeLighthouse)
- `GET|POST /api/seo/research` — keyword research
- `GET|POST /api/seo/prompts` — prompt tracking (PromptFrequency DAILY/WEEKLY/BIWEEKLY/MONTHLY)
- `GET|POST|... /api/seo/mcp/[projectId]` — per-project MCP (Model Context Protocol) endpoint
**Client helper:** `src/app/(portal)/dashboard/seo/workspace/_lib/seo-client.ts` — `fetchSeoWithFallback` / `mutateSeoWithFallback` with silent fallback to local fallback value on any error; `formatCompactNumber`, `getKdTone`, `getIntentTone`.
**Budgets:** `SeoProviderBudget` per provider (dailyCapUsd default 10, monthlyCapUsd default 200).
**Cache:** `SeoResultCache` keyed by SHA-256 `cacheKey` (@db.Char(64)), TTL via `expiresAt`.

## 8. Admin console (`(admin)` group, `/admin/*`)

**Modules & pages:** overview, users, staff, staff/roles, staff/hiring, team, transactions, wallet, billing, commerce, coupons, services, smm (services/providers), updates, tickets, support/* (inbox/statuses/replies/kb/canned/fields/bulk-notifications), inbox, health, incidents, store, store/pages, workspaces, workspace-manager, settings, integrations, impersonate, backups.
**Admin API (auth + staff/admin role):** `/api/admin/{overview,orders,orders/abandoned,orders/cancellations,users,staff,settings,coupons,billing,commerce,integrations,impersonate,inbox,backups/*,updates/*}`.

**Updates / automated updater** (`/api/admin/updates/*`): check, providers, install, status, logs, cancel, rollback, reset, upload. Backed by `src/server/updater/*` (bootstrap, runner, verifier Ed25519, provider-manager GitHub/S3/manual, migration-runner, backup-service, hosting-adapter). Releases stored in `UpdateRelease`/`UpdateJob`; backups in `SystemBackup`; provider config in `UpdateProviderConfig`.

**Installer** (`/api/install/{check,database,admin,finalize}`): pre-setup flow that writes `.env`, configures MySQL, creates admin account, runs `prisma/seed.ts`.

**Health:** `GET /api/health`, `/api/health/liveness`, `/api/health/readiness`.
**Cron:** `POST /api/cron/tick` (requires `CRON_SECRET`).

## 9. Platform infrastructure

**AI / CopilotKit:** `POST /api/copilotkit` — AI lookup with fallback warning; integrates `src/server/integrations/ai.ts` (gemini/openai/anthropic/grok/mistral/llama providers, all disabled by default).
**Integrations registry:** `src/server/integrations/{vault,storage,sms,mail,captcha,aws-sigv4,ai}.ts` + `src/server/payments/registry.ts`.
**SMM backend:** `src/server/smm/perfectpanel.ts`.
**SEO providers:** `src/server/seo/providers.ts`.
**Queue:** `src/server/queue/worker.ts` consumes `JobQueue`.
**Install guard:** `src/server/install/guard.ts`.
**Cron tick:** `src/server/cron/tick.ts`.
**Affiliates:** `GET|POST /api/affiliates`.
**User sub-accounts:** `GET|POST /api/user/sub-accounts`.
**Database dump:** `src/server/database/db-dumper.ts` (used by backup service).
**Site URL:** `src/lib/site-url.ts`; formatters `src/lib/formatters.ts`; admin types `src/lib/admin-types.ts`.

---

*Next document: `06-mock-data-seed-bugs.md`.*