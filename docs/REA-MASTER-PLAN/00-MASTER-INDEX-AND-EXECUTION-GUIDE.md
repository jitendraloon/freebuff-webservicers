# REA MASTER PLAN — WebServicers Unified Platform
**Version:** 1.0 | **Date:** 2026-12-03 | **Status:** Living Document

---

## 📋 Executive Summary

WebServicers is a **modular, full-stack SaaS platform** combining three integrated product lines:

| Product Line | Description | Tech Stack |
|--------------|-------------|------------|
| **Commerce OS** | Order management, billing, subscriptions, SMM panel, CRM, support desk | Next.js 15, Prisma, MySQL, Tailwind CSS |
| **SEO Suite** | Technical audits, rank tracking, keyword research, AI/GEO visibility, backlinks, local SEO | Next.js App Router, DataForSEO MCP, custom crawler |
| **Admin Console** | Unified operations dashboard for commerce, fulfillment, platform health | React 19, Server Components, Server Actions |

**Architecture Philosophy:**
- **No mock/static data** — All UI connects to live backend APIs
- **Separate dev/prod builds** — `.next-dev` vs `.next` via `next.config.mjs`
- **Central Integration Hub** — `/api/integrations` + `server/integrations/*` for all 3rd-party services
- **Backend-connected frontend** — Server Components + Server Actions + typed API routes
- **Modular apps** — Route groups: `(marketing)`, `(portal)`, `(admin)` with isolated layouts

---

## 🗂️ Documentation Index

| File | Purpose | Audience |
|------|---------|----------|
| **00-MASTER-INDEX-AND-EXECUTION-GUIDE.md** | This file — master index, execution phases, cross-references | All |
| **01-EXACT-UI-UX-DESIGN-SYSTEM.md** | Design tokens, components, theming, accessibility, CopilotKit integration | Design, Frontend |
| **02-PUBLIC-FRONTEND-SPEC.md** | Marketing site, landing pages, service catalog, checkout flow | Marketing, Frontend |
| **03-USER-DASHBOARD-SPEC.md** | Customer portal: orders, wallet, SMM, SEO workspace, tickets, billing | Product, Frontend |
| **04-ADMIN-PANEL-SPEC.md** | Admin console: commerce, SMM, SEO ops, users, settings, platform health | Product, Backend, Ops |
| **05-DATABASE-AND-API-ARCHITECTURE.md** | Prisma schema (1365 lines), 70 API routes, RBAC, webhooks, queue | Backend, DevOps |
| **06-BUG-REPORT-AND-MISSING-FEATURES.md** | Known gaps, technical debt, migration path, priority roadmap | All |

---

## 🎯 Execution Phases

### Phase 0 — Foundation (Week 0-1) ✅ **COMPLETE**
- [x] Next.js 15 + React 19 + TypeScript strict mode
- [x] Prisma schema with 60+ models (MySQL)
- [x] Authentication: JWT sessions, 2FA, OAuth (Google/Microsoft/GitHub)
- [x] RBAC: roles, permissions, admin impersonation
- [x] Route groups: `(marketing)`, `(portal)`, `(admin)`
- [x] Server.js with cPanel/Phusion Passenger support, self-healing `.next` artifacts
- [x] Separate dev/prod output dirs (`.next-dev` / `.next`)
- [x] Tailwind CSS v4 + CSS variables design system

### Phase 1 — Commerce OS Hardening (Week 1-3) 🔄 **IN PROGRESS**
| Task | Status | Reference |
|------|--------|-----------|
| Replace all mock data in `admin-store.ts` with Prisma queries | 🔄 | 05-DATABASE-AND-API-ARCHITECTURE.md |
| Implement real checkout flow with 8 gateways (Stripe, PayPal, Razorpay, Wise, Coinbase, Paddle, Adyen, Manual) | 🔄 | 04-ADMIN-PANEL-SPEC.md §3.2 |
| SMM Panel: PerfectPanel v2 integration (live sync, orders, balance) | ✅ Done | 05-DATABASE-AND-API-ARCHITECTURE.md §4.3 |
| Invoice lifecycle: PDF generation, formalization (VAT, e-invoice), dunning | ⏳ | 04-ADMIN-PANEL-SPEC.md §3.3 |
| Subscription management: Stripe Billing Portal, proration, up/downgrade | ⏳ | 04-ADMIN-PANEL-SPEC.md §3.4 |
| Abandoned checkout recovery: email templates, discount codes, webhook | ⏳ | 04-ADMIN-PANEL-SPEC.md §3.5 |

### Phase 2 — SEO Suite Production Ready (Week 3-5)
| Task | Status | Reference |
|------|--------|-----------|
| DataForSEO MCP integration: keyword research, SERP, backlinks, on-page | 🔄 | 03-USER-DASHBOARD-SPEC.md §4 |
| Technical site crawler: Core Web Vitals, schema, indexation, JS rendering | ⏳ | 03-USER-DASHBOARD-SPEC.md §4.3 |
| Rank tracking: daily/weekly/monthly schedules, location/device, competitor | ⏳ | 03-USER-DASHBOARD-SPEC.md §4.4 |
| AI/GEO Visibility: prompt tracking across ChatGPT, Claude, Gemini, Perplexity | 🔄 | 03-USER-DASHBOARD-SPEC.md §4.5 |
| Local SEO: Google Business Profile API, citation sync, grid rank tracking | ⏳ | 03-USER-DASHBOARD-SPEC.md §4.6 |
| Executive reports: AI-generated, scheduled, white-label PDF | ⏳ | 03-USER-DASHBOARD-SPEC.md §4.7 |

### Phase 3 — Admin Console Operational Excellence (Week 5-7)
| Task | Status | Reference |
|------|--------|-----------|
| Real-time KPIs: revenue, receivables, SMM providers, gateway health | 🔄 | 04-ADMIN-PANEL-SPEC.md §2 |
| Fulfillment queues: brief verification, delivery, QA, transfer, up/downgrade | ⏳ | 04-ADMIN-PANEL-SPEC.md §3.1 |
| Audit logs: actor (USER/ADMIN/SYSTEM/COPILOT), target, IP, UA, searchable | ✅ Done | 05-DATABASE-AND-API-ARCHITECTURE.md §2.7 |
| Platform updates: GitHub/S3/manual providers, signature verification, rollback | 🔄 | 05-DATABASE-AND-API-ARCHITECTURE.md §5 |
| Backup system: pre-update snapshots, verification, restore, S3-compatible | 🔄 | 05-DATABASE-AND-API-ARCHITECTURE.md §5 |

### Phase 4 — Integration Hub & Extensibility (Week 7-9)
| Task | Status | Reference |
|------|--------|-----------|
| Central `/api/integrations` registry with encrypted config storage | 🔄 | 05-DATABASE-AND-API-ARCHITECTURE.md §3 |
| Webhook framework: Stripe, PayPal, Razorpay, PerfectPanel, DataForSEO | 🔄 | 05-DATABASE-AND-API-ARCHITECTURE.md §3.2 |
| Email/SMS providers: SendGrid, Postmark, Twilio, Plivo (configurable) | ⏳ | 05-DATABASE-AND-API-ARCHITECTURE.md §3.3 |
| AI Copilot: CopilotKit + custom skills (order lookup, SEO audit, billing) | 🔄 | 01-EXACT-UI-UX-DESIGN-SYSTEM.md §5 |
| Plugin system: checkout modules (ZIP upload, validation, sandbox) | ⏳ | 04-ADMIN-PANEL-SPEC.md §3.6 |

### Phase 5 — Quality, Observability, Launch (Week 9-11)
| Task | Status | Reference |
|------|--------|-----------|
| E2E tests: Playwright (marketing, portal, admin critical paths) | ⏳ | 06-BUG-REPORT-AND-MISSING-FEATURES.md §2 |
| Load testing: k6 (checkout, SEO API, SMM sync) | ⏳ | 06-BUG-REPORT-AND-MISSING-FEATURES.md §2 |
| Observability: OpenTelemetry, structured logs, health endpoints (`/health`) | ✅ Done | server.js |
| Security: CSP, rate limiting, CSRF, dependency scanning, secret rotation | ⏳ | 06-BUG-REPORT-AND-MISSING-FEATURES.md §3 |
| Documentation: API reference (OpenAPI), runbooks, onboarding guides | ⏳ | This index |

---

## 🔗 Cross-Reference Matrix

| Feature | Database | API Routes | Admin UI | Portal UI | Marketing UI |
|---------|----------|------------|----------|-----------|--------------|
| **Users & Auth** | `User`, `Session`, `OAuthAccount` | `/api/auth/*` | `/admin/customers/*` | `/dashboard/account` | `/login`, `/register` |
| **Products & Orders** | `Product`, `Order`, `OrderItem` | `/api/orders/*`, `/api/admin/orders/*` | `/admin/orders/*`, `/admin/products/*` | `/dashboard/orders/*` | `/services/*`, `/pricing` |
| **Billing & Invoices** | `Invoice`, `InvoiceItem`, `PaymentEvent` | `/api/payments/*`, `/api/admin/billing/*` | `/admin/billing/*`, `/admin/invoices/*` | `/dashboard/billing/*`, `/dashboard/invoices/*` | — |
| **Wallet & Balance** | `BalanceMovement`, `CashVault` | `/api/admin/billing` | `/admin/wallet` | `/dashboard/balance`, `/dashboard/funds` | — |
| **SMM Panel** | `SmmProvider`, `SmmService`, `SmmOrder` | `/api/smm/*`, `/api/admin/smm/*` | `/admin/smm/*` | `/dashboard/smm/*` | `/services/social-media-marketing` |
| **SEO Suite** | `SeoProject`, `SeoAudit`, `SeoRank*` | `/api/seo/*` | `/admin/seo/*` | `/dashboard/seo/workspace/*` | `/seo`, `/tools` |
| **Support & CRM** | `Ticket`, `Lead`, `Department` | `/api/crm/*`, `/api/admin/inbox` | `/admin/support/*`, `/admin/tickets` | `/dashboard/support`, `/dashboard/tickets` | `/contact`, `/help` |
| **Settings & Config** | `Setting`, `Integration`, `PaymentGateway` | `/api/admin/settings`, `/api/admin/integrations` | `/admin/settings/*` | `/dashboard/settings` | — |

---

## 🌐 External References

| Reference | Purpose | Link |
|-----------|---------|------|
| **PerfectPanel API** | SMM provider integration (services, orders, balance, status) | https://demo.perfectpanel.com/api |
| **Open SEO (every-app)** | SEO suite inspiration: crawl, rank, keywords, AI visibility | https://github.com/every-app/open-seo |
| **DataForSEO MCP** | Keyword research, SERP, backlinks, on-page, local SEO | Internal integration |
| **CopilotKit** | AI assistant in admin/portal (skills, actions, context) | https://copilotkit.ai |

---

## 🚀 Quick Start Commands

```bash
# Development (uses .next-dev)
npm run dev          # Starts on http://localhost:3000

# Production build (uses .next)
npm run build
npm run start        # Starts on PORT (default 3000)

# Database
npm run db:generate  # Prisma generate
npm run db:push      # Push schema to MySQL
npm run db:migrate   # Run migrations
npm run db:studio    # Prisma Studio
npm run db:seed      # Seed initial data

# Linting
npm run lint
```

---

## 📍 Live Application URLs

| Environment | URL | Notes |
|-------------|-----|-------|
| **Local Dev** | http://localhost:3000 | `npm run dev` — Turbopack enabled |
| **Local Prod Build** | http://localhost:3000 | `npm run build && npm run start` |
| **cPanel/Passenger** | Per domain config | `server.js` auto-detects `PORT` env |

> **Note:** User mentioned port 3100 but the dev server runs on **3000** (see `server.js:241` and `package.json:6`).

---

## 📝 Maintenance Notes

1. **Always run `npm run db:generate` after schema changes**
2. **Session cookies**: `ws_session` (HttpOnly, SameSite=Lax, Secure in prod)
3. **CSRF header**: `x-csrf-token` required for mutating Server Actions
4. **Environment loading**: `server.js` loads `.env.local` → `.env` at boot; `ensureEnvLoaded()` in `server/env.ts` refreshes at runtime
5. **Active release directory**: Symlink `current` or `active-release.json` points to deployed version (see `server.js:125-140`)
6. **Self-healing**: `healNextArtifacts()` fixes `routes-manifest.json`, `required-server-files.json`, `preview-props.json` on every boot

---

*End of Master Index — See individual spec files for exhaustive detail.*
## Phased Execution

See `07-PHASED-EXECUTION-PLAN.md` for milestone-by-milestone plan with references.
