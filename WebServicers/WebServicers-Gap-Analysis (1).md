# WebServicers — Reference vs. Rebuild Gap Analysis

**Reference (old source):** `/workspace/app` (read-only, v1.0.14)
**Rebuild (new website):** `/workspace/app/WebServicers` (v2.0.0, fresh code, DB-backed)
**Date:** 2026-12-03

---

## 1. Executive Summary

The rebuild is a **deliberately narrowed, fully database-backed** re-implementation of the reference. The reference is a very large "everything" platform (~258 pages, ~70 API routes, 62 data models, 10 backend subsystems). The rebuild currently ships a **core vertical slice** (~43 pages, ~11 API routes, 36 data models, 5 backend subsystems) that is production-shaped and DB-driven, but covers roughly **15–20% of the reference surface area**.

The gaps fall into four buckets:

1. **Marketing site** — 27 of 37 public pages are not built (most are static content/landing pages in the reference).
2. **Customer Dashboard (portal)** — the entire **SEO Suite (~50 pages)**, **SMM panel**, and most account/billing/self-service pages are missing (80 of 90 portal pages).
3. **Admin Console** — 108 of 131 admin pages are missing (most of the reference admin is placeholder breadth).
4. **Backend subsystems & data model** — payments, queue/worker, cron, SEO providers, SMM (PerfectPanel), AI, mail/SMS/storage/captcha integrations, updater/OTA, installer, DB dumper, and ~27 Prisma models are absent.

> Note on intent: the original brief specified a *"limited, fully DB-backed feature set"* with *no mock/static data*. Many reference pages are static/marketing-only or placeholder admin screens. This document separates **functional gaps** (real backend behavior that is missing) from **breadth gaps** (pages that are mostly static content in the reference).

---

## 2. Quantitative Comparison

| Dimension | Reference | Rebuild | Delta |
|---|---|---|---|
| Total pages | 258 | 43 | **−215** |
| Marketing pages | 37 | 10 | −27 |
| Customer portal pages | 90 | 10 | −80 |
| Admin pages | 131 | 23 | −108 |
| API routes | 70 | 11 | −59 |
| Prisma models | 62 | 36 | -27 (rebuild adds PasswordReset; 27 reference models absent) |
| Prisma enums | 31 | 20 | −11 |
| Server subsystems (dirs) | 10 | 5 | −5 |
| Runtime deps | 13 | 11 | −2 (removed `jose` usage remains, `@types/*` moved to dev) |

**New pages present (43):**
- Marketing (10): `/`, `/services`, `/services/[slug]`, `/blog`, `/blog/[slug]`, `/kb`, `/kb/[slug]`, `/login`, `/forgot-password`, `/reset-password`
- Portal (10): `/dashboard`, `/dashboard/orders`, `/dashboard/orders/new`, `/dashboard/orders/[id]`, `/dashboard/invoices`, `/dashboard/invoices/[id]`, `/dashboard/balance`, `/dashboard/profile`, `/dashboard/support`, `/dashboard/support/[id]`
- Admin (23): `/admin`, orders (list/new/[id]), products (list/new/[id]/categories/requirements/addons), billing (list/[id]), coupons, customers, users, support (list/[id]/replies/fields/statuses/notifications), kb, integrations

**New API routes (11):** `auth/csrf`, `auth/login`, `auth/logout`, `auth/me`, `auth/forgot-password`, `auth/reset-password`, `auth/oauth/[provider]`, `auth/oauth/[provider]/callback`, `health`, `integrations`, `invoices/[id]/download`

---

## 3. Marketing Site — Missing Pages (27 of 37)

The reference marketing site is largely **static content** driven by `src/data/services.ts` (69 KB). The rebuild made marketing DB-driven but implemented only the core funnel.

### 3.1 Missing marketing pages

| Page | Reference nature | Priority |
|---|---|---|
| `/about` | Static company/principles page | P2 |
| `/careers` | Static jobs page | P2 |
| `/press` | Static press page | P2 |
| `/contact` | Contact form (lead capture) | P1 |
| `/help` | Help center | P2 |
| `/pricing` | Pricing table (static, currency switch) | P1 |
| `/tools` | Tools/landing hub | P2 |
| `/talk-to-an-expert` | Lead/expert booking (CTA target of nav) | P1 |
| `/register` | Self-service registration | **P0** |
| `/login` | ✅ present (inbuilt + Google/GitHub) | — |
| `/privacy`, `/terms`, `/legal`, `/cookies`, `/cookie-settings` | Legal pages | P2 |
| `/sitemap` | HTML sitemap | P3 |
| `/install` | Installer landing | P3 |
| `/seo` | SEO service landing | P2 |
| `/website`, `/website-design` | Web design landing | P2 |
| `/google-search-ads`, `/google-shopping-ads`, `/google-my-business` | Paid landing pages | P2 |
| `/facebook-ads`, `/instagram-ads`, `/linkedin-marketing`, `/tiktok-marketing`, `/youtube-ads` | Social ad landing pages | P2 |
| `/android-marketing`, `/marketing-analytics` | Niche landing pages | P3 |
| `/pages/social-media-marketing-services` | Programmatic SEO page | P3 |

### 3.2 Marketing functionality gaps

- **Service catalog breadth:** reference `services.ts` defines ~14 services (Website, SEO, Local Listings, Analytics, CRO, Search Ads, Social Ads, LinkedIn, Video, Display, Email, Content, Reputation). Rebuild seeds **5** (website-design, seo, google-ads, social-ads, analytics). Missing service categories: local-listings, cro, linkedin-ads, video-ads, display-ads, email-marketing, content-marketing, reputation.
- **Currency handling:** reference has `CURRENCY_RATES` + multi-currency price formatting on marketing; rebuild stores money as BigInt cents (single currency display).
- **Newsletter / lead capture:** reference nav CTA `talk-to-an-expert` and contact flows feed `Lead`; rebuild has `Lead` model + admin but **no public capture form** wired.
- **Cookie consent / cookie-settings:** missing.
- **Sitemap / SEO metadata at scale:** missing (only basic per-page metadata).

---

## 4. Customer Dashboard (Portal) — Missing (80 of 90)

This is the **largest functional gap**. The reference portal is dominated by a full **SEO SaaS suite** plus **SMM panel** and account/billing self-service.

### 4.1 SEO Suite (~50 pages) — entirely missing

Reference portal SEO pages include (grouped):

- **Overview:** `/dashboard/seo`, `/seo/health`, `/seo/ranks`, `/seo/rank-tracking`, `/seo/dashboard`, `/seo/domain-overview`
- **Research:** `/seo/keywords`, `/seo/keyword-research`, `/seo/serp`, `/seo/competitors`, `/seo/backlinks`, `/seo/saved-keywords`
- **AI Visibility:** `/seo/ai-visibility`, `/seo/citations`, `/seo/prompts`, `/seo/prompt-explorer`, `/seo/prompt-research`, `/seo/prompt-tracking`
- **My Site / Audit:** `/seo/audit`, `/seo/site-audit`, `/seo/on-page`, `/seo/schema`, `/seo/health`, `/seo/local`, `/seo/local-seo`, `/seo/gsc`, `/seo/gsc-insights`
- **AI Tools:** `/seo/writer`, `/seo/briefs`, `/seo/meta-studio`, `/seo/context`
- **Workspace variants:** a parallel `/dashboard/seo/workspace/*` tree (~18 pages) duplicating the above
- **Agent:** `/seo/agent`, `/seo/agent-setup`, `/seo/workspace/agent-setup`
- **Settings/Reports:** `/seo/settings`, `/seo/reports`, `/seo/workspace/settings`, `/seo/workspace/reports`

**Backend for this is also missing:** `src/server/seo/providers.ts` (waterfall over seranking, dataforseo, mangools, serper, semrush, ahrefs) and ~20 `Seo*` Prisma models.

### 4.2 SMM Panel — entirely missing

- Pages: `/dashboard/smm`, `/smm/new`, `/smm/new-order`, `/smm/orders`, `/smm/services`, `/smm/create`
- Backend: `src/server/smm/perfectpanel.ts`
- Models: `SmmProvider`, `SmmService`, `SmmOrder`

### 4.3 Account, billing & self-service — missing

| Page | Purpose | Priority |
|---|---|---|
| `/dashboard/2fa` | TOTP 2FA enrollment | **P0** (login supports TOTP verify, but no enrollment UI) |
| `/dashboard/security` | Password change / sessions | **P0** |
| `/dashboard/account` | Account settings | P1 |
| `/dashboard/add-funds`, `/dashboard/topup`, `/dashboard/funds`, `/dashboard/wallet` | Wallet top-up | P1 |
| `/dashboard/billing`, `/dashboard/billing/[id]` | Billing history | P1 |
| `/dashboard/plans`, `/dashboard/pricing` | Plans & pricing | P1 |
| `/dashboard/services` | Active services management | P1 |
| `/dashboard/website` | Site settings | P2 |
| `/dashboard/integrations` | User integrations | P2 |
| `/dashboard/team`, `/dashboard/sub-accounts` | Team & sub-accounts | P2 |
| `/dashboard/affiliate` | Affiliate/reseller | P2 |
| `/dashboard/tickets`, `/dashboard/tickets/new` | (alt ticket routes) | P3 |
| `/dashboard/orders/create` | (alt order route) | P3 |
| `/portal` | Portal root alias | P3 |

### 4.4 Portal functionality gaps

- **No order → fulfillment/service activation flow beyond create** (no service management, transfers, up/downgrades).
- **No wallet/balance top-up** (balance is display-only; `listEnabledGateways` has a wallet fallback but no funding endpoint).
- **No 2FA enrollment or password change UI** even though the backend primitives exist (`totp.ts`, `password.ts`).
- **No sub-accounts / team / affiliate** concepts in UI.

---

## 5. Admin Console — Missing (108 of 131)

The rebuild admin covers the **commerce core** (orders, products, billing, coupons, customers, users, support, KB, integrations). The reference admin adds large breadth, much of it placeholder.

### 5.1 Missing admin groups (by reference sidebar)

| Group | Missing highlights | Priority |
|---|---|---|
| **Overview** | Analytics, Incidents, Reports | P2 |
| **Clients & Users** | Registered users detail, contacts/sub-accounts, leads, affiliates, partners, GDPR, KYC | P1 (leads/KYC/GDPR are real models) |
| **Orders & Services** | Create order (alt), cancellations, abandoned checkouts, fulfillment queue, service transfers, up/downgrades, pricing & plans, checkout settings, domains/servers, provisioning | P1 |
| **Billing & Finance** | New invoice, subscriptions, cash management, discounts, wallet & payouts, payments, transactions, payment links, payment gateways, taxes | P1 (payments real) |
| **Support & Helpdesk** | Inbox, tickets (alt), replies (alt), canned responses, bulk notifications, support KB | P2 |
| **Communications & Content** | Email templates, mass mail, email logs, announcements, pages, blog admin, navigation, media | P1 (pages/blog/media/nav models exist) |
| **Integrations & API** | Integration detail, DataForSEO, Stripe, API keys & webhooks | P1 |
| **System & Maintenance** | All settings/* (general, security, auth, billing, invoicing, localization, notifications, seo, support, compliance, developer), staff/roles/hiring, roles, departments, team, audit logs, logs, security & SSO, maintenance, backups, updates, auto-updater, automations, cron, queues, health, AI copilot | P1/P2 |

### 5.2 Admin functionality gaps

- **No settings screens** at all (reference has 11 `settings/*` pages) — the rebuild stores some config as JSON in `Setting` but exposes no UI.
- **No user management beyond list** (no create/edit/roles/suspend UI).
- **No product import/requirements management UI depth**, no categories CRUD beyond list.
- **No payment gateway management UI**, no transactions.
- **No content management** (pages, blog, navigation, media) despite models existing.
- **No system/ops** (audit log viewer, cron, queues, health, backups, updates).

---

## 6. API Endpoints — Missing (59 of 70)

### 6.1 Missing API groups

| Area | Reference endpoints | Priority |
|---|---|---|
| **Payments** | `payments/checkout`, `payments/gateways`, `payments/webhook/[gateway]` | **P0/P1** (no way to actually pay) |
| **Orders** | `orders` (create), `orders/[id]`, `orders/[id]/conversations`, `orders/[id]/requirements` | P1 |
| **Services** | `services` | P1 |
| **Auth** | `auth/register`, `auth/2fa` | **P0** (register + 2FA enroll) |
| **CRM** | `crm/leads`, `crm/tickets`, `crm/kyc`, `crm/gdpr` | P1 |
| **SEO** | `seo/projects`, `seo/audit`, `seo/research`, `seo/prompts`, `seo/mcp/[projectId]` | P2 |
| **SMM** | `smm/providers`, `smm/services`, `smm/orders` | P2 |
| **Affiliates** | `affiliates` | P2 |
| **Admin ops** | `admin/*` (automation, backups/*, billing, commerce, coupons, impersonate, inbox, integrations, orders/*, overview, products, services, settings, staff, updates/*) | P1/P2 |
| **Platform** | `cron/tick`, `install/*` (admin, check, database, finalize), `health/liveness`, `health/readiness`, `copilotkit`, `user/sub-accounts` | P1 (cron/install) |

### 6.2 Critical API gaps for a "working" product

- **Payments/checkout + webhook** — currently orders can be created but **cannot be paid**; invoices stay UNPAID. This is the single biggest functional blocker.
- **Registration** — no self-service signup; accounts only via OAuth auto-create or manual seed.
- **2FA enrollment** — backend verify exists, but no enroll endpoint/QR flow exposed.

---

## 7. Backend Subsystems — Missing (5 of 10)

| Subsystem | Reference location | Status in rebuild | Impact |
|---|---|---|---|
| **Payments registry** | `src/server/payments/registry.ts` | ❌ Missing | No gateway charge/webhook; checkout impossible |
| **Queue worker** | `src/server/queue/worker.ts` | ⚠️ Model only (`JobQueue`), no worker | No background job processing |
| **Cron tick** | `src/server/cron/tick.ts` + `/api/cron/tick` | ❌ Missing | No scheduled service suspend/cancel, SMM sync, cache expiry, overdue invoices |
| **SEO providers** | `src/server/seo/providers.ts` | ❌ Missing | No SEO data (ranks, audits, keywords) |
| **SMM (PerfectPanel)** | `src/server/smm/perfectpanel.ts` | ❌ Missing | No SMM order sync |
| **Integrations: AI** | `src/server/integrations/ai.ts` | ❌ Missing | No AI copilot/writer |
| **Integrations: Mail** | `src/server/integrations/mail.ts` | ❌ Missing | Reset emails not actually sent (link only shown in dev) |
| **Integrations: SMS** | `src/server/integrations/sms.ts` | ❌ Missing | No SMS |
| **Integrations: Storage** | `src/server/integrations/storage.ts` | ❌ Missing | No S3/R2/FTP uploads |
| **Integrations: Captcha** | `src/server/integrations/captcha.ts` | ❌ Missing | No bot protection on login/leads |
| **Updater / OTA** | `src/server/updater/*` (14 files) | ❌ Missing | No auto-update, backups, migrations, providers |
| **Installer** | `src/server/install/guard.ts` + `/install/*` | ❌ Missing | No web installer |
| **DB dumper** | `src/server/database/db-dumper.ts` | ❌ Missing | No DB backup/export |

**Present in rebuild:** `auth/*` (session, password, totp, rbac, reset, oauth), `integrations/vault.ts`, `admin/*`, `dashboard/*`, `marketing/*`.

---

## 8. Data Model Gaps (26 models, 11 enums)

### 8.1 Missing Prisma models

**SEO (16):** `SeoProject`, `SeoProjectContext`, `SeoSavedKeyword`, `SeoRankDomain`, `SeoRankKeyword`, `SeoAudit`, `SeoAuditPage`, `SeoAuditIssue`, `SeoPromptTracker`, `SeoPromptTopic`, `SeoTrackedPrompt`, `SeoPromptRun`, `SeoPromptObservation`, `SeoReport`, `SeoResultCache`, `SeoProviderBudget`

**SMM (3):** `SmmProvider`, `SmmService`, `SmmOrder`

**Finance/ops (4):** `CashVault`, `EmailTemplate`, `GdprRequest`, `KycDocument`

**Platform (4):** `UpdateRelease`, `UpdateJob`, `UpdateProviderConfig`, `SystemBackup`

**Total missing: 27 models.**

> The rebuild **adds** `PasswordReset` (not in reference) to support the DB-backed forgot/reset flow. (Note: the reference has no `AbandonedCheckout` model despite an admin page by that name — abandoned checkout is page-only in the reference.)

### 8.2 Missing enums (11)

`ActiveStatus`, `AuditStatus`, `CashVaultType`, `CheckSchedule`, `DeviceType`, `GdprStatus`, `GdprType`, `IssueSeverity`, `KycDocStatus`, `PromptFrequency`, `SmmOrderStatus` (reference has 31 enums vs rebuild 20).

---

## 9. Tooling / DevOps / Deployment Gaps

The reference ships a full cPanel/LiteSpeed distribution that the rebuild does not yet replicate:

| Asset | Reference | Rebuild |
|---|---|---|
| `server.js` (custom HTTP server for cPanel/Passenger) | ✅ 14 KB | ❌ |
| `app.js` (Passenger bridge) | ✅ | ❌ |
| `scripts/build-cpanel-zip.mjs` | ✅ | ❌ |
| `scripts/package-release.mjs`, `publish-release.mjs`, `sign-release.mjs` | ✅ | ❌ |
| `scripts/cpanel-cron.mjs` | ✅ | ❌ |
| `scripts/audit_nav.js`, `audit_routes.js` | ✅ | ❌ |
| `updater/runner.cjs` | ✅ | ❌ |
| `storage/updater-providers.json` | ✅ | ❌ |
| `CPANEL_INSTALL_GUIDE.md`, `CPANEL_UPDATER_INSTALLATION.md` | ✅ | ❌ |
| `prisma/seed.ts` demo data | ❌ (reference seed is reference-data only) | ✅ (rebuild adds opt-in real demo) |

---

## 10. Functional Behavior Comparison (feature-level)

| Feature | Reference | Rebuild |
|---|---|---|
| Email + password login | ✅ `/api/auth/login` | ✅ (added) |
| Google/GitHub SSO | ✅ | ✅ |
| Microsoft SSO | ✅ (marketing page) | ❌ |
| Self-service registration | ✅ `/register` + `/api/auth/register` | ❌ |
| TOTP 2FA (verify) | ✅ | ✅ (verify only) |
| TOTP 2FA (enroll/QR) | ✅ `/dashboard/2fa` + `/api/auth/2fa` | ❌ |
| Password reset (DB) | ✅ | ✅ |
| Email delivery (SMTP/SES/etc.) | ✅ mail.ts | ❌ (dev shows link) |
| SMS (Twilio/Vonage) | ✅ | ❌ |
| Captcha (reCAPTCHA/Turnstile/hCaptcha) | ✅ | ❌ |
| Object storage (S3/R2/FTP) | ✅ | ❌ |
| Payment gateways + checkout + webhook | ✅ | ❌ |
| Wallet / add funds | ✅ | ⚠️ display only |
| Orders + items + invoices | ✅ | ✅ |
| Client services / fulfillment | ✅ | ⚠️ seed only, no mgmt |
| Subscriptions / cash vault / discounts | ✅ | ❌ |
| Tickets + predefined replies + custom fields/statuses | ✅ | ✅ (core) |
| Knowledge base | ✅ | ✅ |
| Blog / pages / navigation / media (admin) | ✅ | ⚠️ blog/KB public only |
| Leads / KYC / GDPR | ✅ | ⚠️ leads model only |
| Affiliates / partners / sub-accounts / team | ✅ | ❌ |
| SEO suite (ranks/audit/keywords/AI visibility) | ✅ | ❌ |
| SMM panel | ✅ | ❌ |
| AI copilot / content writer | ✅ | ❌ |
| Background queue + cron | ✅ | ❌ |
| Backups / OTA updater / installer | ✅ | ❌ |
| Audit logs (write) | ✅ | ✅ (write only, no viewer) |
| RBAC roles/permissions | ✅ | ✅ (core) |
| Multi-currency display | ✅ | ⚠️ single currency |

---

## 11. Prioritized Recommendations

### P0 — Required to make the current product "complete" as a sellable service
1. **Payments**: port `payments/registry.ts` + `/api/payments/checkout` + `/api/payments/webhook/[gateway]`; wire checkout UI to create a `PaymentEvent` and mark invoices PAID. (Currently orders cannot be paid.)
2. **Registration**: add `/register` page + `/api/auth/register` (email/password, `hashPassword`, role USER).
3. **2FA enrollment + password change**: `/dashboard/2fa`, `/dashboard/security`, `/api/auth/2fa`, change-password endpoint (primitives already exist).
4. **Email delivery**: port `integrations/mail.ts` so password-reset and notifications actually send.

### P1 — Expected for parity with the reference's core
5. **Wallet/add-funds + payment gateways admin** (models exist; add endpoints/UI).
6. **Client service management** (activate/suspend/cancel, transfers, up/downgrades) + cron tick for scheduled actions.
7. **Admin settings UI** (general, security, billing, invoicing, localization, notifications, support).
8. **Content management** (pages, blog, navigation, media) admin CRUD.
9. **Leads capture** (contact / talk-to-an-expert) + admin leads pipeline; KYC + GDPR.
10. **Queue worker + cron** (`/api/cron/tick`) for background jobs and scheduled maintenance.
11. **User management** (create/edit/roles/suspend) and RBAC role editor.

### P2 — Breadth / marketing / niche
12. **Marketing landing pages** (about, careers, press, contact, help, pricing, tools, legal, service-specific pages) — mostly static content; can be DB-`Page`-driven.
13. **SEO Suite** (large; requires `seo/providers.ts` + ~16 models) — biggest single effort.
14. **SMM panel** (PerfectPanel + 3 models).
15. **Integrations**: SMS, storage, captcha, AI copilot.
16. **Admin ops**: audit log viewer, health, backups, OTA updater, installer.
17. **cPanel distribution**: `server.js`, `app.js`, packaging/signing scripts, install guide.

---

## 12. What the Rebuild Does Better / Differently (not "missing")

- **100% DB-backed** marketing (reference marketing is static `services.ts`).
- **Inbuilt email/password SSO as primary** with Google/GitHub secondary (reference login is SSO-first with a static form).
- **Opt-in real demo seed** (`SEED_DEMO=true`) with idempotent, fully-working DB records.
- **PasswordReset model + DB-backed forgot/reset** (reference reset exists but rebuild's is fully DB-tokenized).
- **Cross-links** between marketing ↔ dashboard ↔ admin (role-aware).
- **Cleaner module layout** (`server/{auth,admin,dashboard,marketing,integrations}`) vs the reference's 10 sprawling modules.

---

*Generated by automated comparison of `/workspace/app` (reference) and `/workspace/app/WebServicers` (rebuild). Counts derived from `page.tsx`/`route.ts`/`model` enumeration.*