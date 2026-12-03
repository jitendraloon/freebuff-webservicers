# BUG REPORT & MISSING FEATURES — WebServicers Platform
**Version:** 1.0 | **Status:** Living Document | **Last Audit:** 2026-12-03

---

## 1. Critical Bugs (P0 — Blockers)

### 1.1 Mock Data in Production Components
| Location | Issue | Impact | Fix |
|----------|-------|--------|-----|
| `src/app/(portal)/dashboard/_data/portal-store.ts` | 1153 lines of hardcoded mock data used by dashboard, orders, invoices, SMM, tickets | **All portal data is fake** — no backend connection | Replace with SWR + API routes (`/api/portal/*`), Server Components |
| `src/server/admin-store.ts` | 1380 lines of mock data for admin console (customers, orders, invoices, SMM, gateways) | **Admin console shows fake data** — cannot operate | Replace with Prisma queries, real-time SSE |
| `src/app/(portal)/dashboard/seo/workspace/dashboard/page.tsx` | `DEMO_OVERVIEW` constant with fake SEO metrics | SEO workspace shows demo data | Connect to `/api/seo/overview` |
| `src/app/(admin)/admin/page.tsx` | Uses `getAdminStore()` mock | Admin overview shows fake KPIs | Already uses `/api/admin/overview` ✅ (but store is mock) |

### 1.2 Authentication Gaps
| Issue | Location | Risk |
|-------|----------|------|
| No rate limiting on `/api/auth/login` | `src/app/api/auth/login/route.ts` | Brute force |
| No account lockout after failed attempts | `src/server/auth/session.ts` | Credential stuffing |
| OAuth state parameter not validated | `src/app/api/auth/oauth/[provider]/route.ts` | CSRF on OAuth |
| Session cookie missing `__Host-` prefix | `src/server/auth/session.ts` | Subdomain cookie leakage |
| No concurrent session limit | `src/server/auth/session.ts` | Account sharing |

### 1.3 Payment Security
| Issue | Location | Risk |
|-------|----------|------|
| Webhook signature verification not enforced for all gateways | `src/app/api/payments/webhook/[gateway]/route.ts` | Payment spoofing |
| No idempotency keys on payment creation | `src/app/api/payments/checkout/route.ts` | Duplicate charges |
| Manual gateway (`manual_cash`) allows arbitrary amount | `src/server/admin-store.ts` | Internal fraud |

### 1.4 Data Integrity
| Issue | Location | Risk |
|-------|----------|------|
| No foreign key enforcement on `OrderItem.packageId` (nullable, no restrict) | `prisma/schema.prisma:468` | Orphaned order items |
| `Invoice.orderId` nullable but should be required for order invoices | `prisma/schema.prisma:520` | Invoices unlinked from orders |
| `SmmOrder.externalOrderId` nullable but required for sync | `prisma/schema.prisma:855` | Cannot sync status |
| No unique constraint on `SeoRankKeyword.keyword` per domain | `prisma/schema.prisma:967` | Duplicate keyword tracking |

---

## 2. High Priority Missing Features (P1)

### 2.1 Portal — Real Backend Connection
| Feature | Required API Routes | Effort |
|---------|---------------------|--------|
| **Dashboard Overview** | `GET /api/portal/overview` | 2 days |
| **Order List/Detail** | `GET /api/orders`, `GET /api/orders/[id]` | 3 days |
| **Invoice List/Detail/Pay** | `GET /api/invoices`, `POST /api/invoices/[id]/pay` | 3 days |
| **Wallet Balance/Ledger** | `GET /api/wallet`, `POST /api/wallet/topup` | 2 days |
| **SMM Services/Orders** | `GET /api/smm/services`, `POST /api/smm/orders` | 2 days |
| **Ticket List/Detail/Create** | `GET /api/crm/tickets`, `POST /api/crm/tickets` | 3 days |
| **Profile/Security/2FA** | `GET/PATCH /api/auth/me`, `POST /api/auth/2fa` | 2 days |
| **Sub-accounts/Team** | `GET/POST /api/user/sub-accounts` | 3 days |

### 2.2 Admin — Real Data & Operations
| Feature | Status | Effort |
|---------|--------|--------|
| **Customer 360 View** | `/admin/customers/registered/[id]` exists but uses mock | 3 days |
| **Order Fulfillment Workflow** | Status transitions, assign, deliverables | 5 days |
| **Invoice PDF Generation** | `POST /api/admin/billing/invoices/[id]/formalize` | 4 days |
| **Subscription Management** | Stripe sync, pause, cancel, prorate | 4 days |
| **Abandoned Checkout Recovery** | Email templates, discount codes, tracking | 3 days |
| **Coupon Engine** | Validation, application, usage tracking | 2 days |
| **Pricing Console** | FX rates, multipliers, rounding rules | 3 days |
| **SMM Provider Health Monitoring** | Auto-sync, alert on failure | 2 days |

### 2.3 SEO Suite — Production Ready
| Feature | Status | Effort |
|---------|--------|--------|
| **DataForSEO MCP Integration** | Partial (`/api/seo/research`, `/api/seo/audit`) | 10 days |
| **Technical Site Crawler** | Skeleton only | 15 days |
| **Rank Tracking Engine** | Models exist, no worker | 10 days |
| **AI/GEO Visibility Tracking** | Models exist, no LLM integration | 12 days |
| **Local SEO (GBP API)** | Models exist, no OAuth flow | 8 days |
| **Backlink Analysis** | Models exist, no DataForSEO integration | 5 days |
| **Content Brief Generator** | AI-assisted, requires MCP | 8 days |
| **White-label Reports** | PDF generation, scheduling | 6 days |

### 2.4 Platform Infrastructure
| Feature | Status | Effort |
|---------|--------|--------|
| **Email/SMS Delivery** | Providers configured, no send logic | 3 days |
| **Webhook Retry + Dead Letter** | Basic handler only | 2 days |
| **Audit Log Streaming** | Written to DB, no export/stream | 2 days |
| **Backup Restore Testing** | Create works, restore untested | 3 days |
| **Update Rollback Automation** | Manual only | 4 days |
| **Feature Flags System** | Not implemented | 3 days |
| **API Rate Limiting (Redis)** | In-memory only | 2 days |
| **Structured Logging + Metrics** | Console only | 3 days |

---

## 3. Medium Priority (P2 — Enhancements)

### 3.1 User Experience
| Feature | Description | Effort |
|---------|-------------|--------|
| **PWA Support** | `next-pwa`, offline tickets/orders | 5 days |
| **Keyboard Shortcuts** | `cmd+k` search, `g+d` dashboard, `g+o` orders | 3 days |
| **Bulk Actions** | Multi-select orders → bulk download, bulk pay, bulk status | 4 days |
| **Custom Dashboards** | Drag-drop widgets, saved layouts per user | 8 days |
| **Timezone-Aware Dates** | All dates in user IANA timezone | 3 days |
| **Advanced Search** | Global search (cmd+k) — orders, customers, invoices, tickets | 5 days |

### 3.2 Admin Enhancements
| Feature | Description | Effort |
|---------|-------------|--------|
| **Workflow Automation Builder** | Visual (n8n-style), triggers: order.created, invoice.paid | 15 days |
| **Advanced Analytics** | Cohort analysis, LTV, churn prediction, revenue forecasting | 10 days |
| **White-Label Admin** | Custom domain, branding, feature toggles per tenant | 10 days |
| **Multi-Tenant Admin** | Agency reseller view — manage sub-accounts | 12 days |
| **Mobile Admin PWA** | React Native / PWA for on-call ops | 15 days |

### 3.3 SEO Suite Enhancements
| Feature | Description | Effort |
|---------|-------------|--------|
| **Competitor Gap Analysis** | Keyword/content gaps vs top 5 competitors | 8 days |
| **Content Optimizer** | Real-time SEO scoring in writer | 10 days |
| **Schema Markup Library** | Templates for 50+ schema types | 5 days |
| **SERP Feature Tracking** | Featured snippets, PAA, knowledge panels | 6 days |
| **International SEO** | hreflang audit, geo-targeting | 5 days |

---

## 4. Technical Debt (P3 — Refactoring)

### 4.1 Code Quality
| Area | Issue | Effort |
|------|-------|--------|
| **TypeScript `any` usage** | 200+ occurrences, especially in admin-store, API handlers | 5 days |
| **React `use client` overuse** | 60% of components could be Server Components | 10 days |
| **Zod schema duplication** | Same validators in `lib/validators.ts` and API routes | 3 days |
| **CSS variable inconsistency** | Some components use Tailwind colors directly | 3 days |
| **Error boundary coverage** | Only 2 error boundaries (root, admin) | 2 days |

### 4.2 Database
| Area | Issue | Effort |
|------|-------|--------|
| **Missing indexes** | `Order.userId + status`, `Invoice.userId + status`, `Ticket.assignedTo + status` | 1 day |
| **Soft delete pattern** | Inconsistent — some models have `deletedAt`, others use `status` | 3 days |
| **JSON column querying** | `briefJson`, `requirementResponses` not indexed for search | 2 days |
| **Migration history** | 0 migrations (schema pushed directly) | 2 days |

### 4.3 Architecture
| Area | Issue | Effort |
|------|-------|--------|
| **API versioning** | No versioning — breaking changes risk | 3 days |
| **Request validation middleware** | Duplicated in each route | 2 days |
| **CORS configuration** | Wildcard in dev, needs production lock-down | 1 day |
| **Dependency updates** | 15+ packages behind (Next.js 15.1 → 15.5, React 19.0 → 19.1) | 3 days |

---

## 5. Security Hardening (P1-P2)

### 5.1 Immediate (P1)
- [ ] Implement rate limiting on all auth endpoints (Redis-backed)
- [ ] Add account lockout after 5 failed logins (15 min)
- [ ] Enforce webhook signature verification for ALL gateways
- [ ] Add idempotency keys to payment/checkout endpoints
- [ ] Set `__Host-` prefix on session cookie
- [ ] Add CSP headers via `next.config.mjs`
- [ ] Implement concurrent session limit (configurable, default 5)

### 5.2 Short-term (P2)
- [ ] Add request signing for partner APIs (HMAC-SHA256)
- [ ] Implement audit log streaming to SIEM (Elasticsearch/Splunk)
- [ ] Add automated dependency scanning (Dependabot + Snyk)
- [ ] Implement secret rotation for encryption keys
- [ ] Add penetration testing to CI/CD pipeline
- [ ] Implement CORS policy per environment
- [ ] Add security headers: HSTS, X-Frame-Options, Referrer-Policy

---

## 6. Testing Gaps

### 6.1 Unit Tests (Current: ~0%)
| Priority | Target | Framework |
|----------|--------|-----------|
| **Validators** | `lib/validators.ts` — 100% coverage | Vitest |
| **Formatters** | `lib/formatters.ts` — 100% coverage | Vitest |
| **Auth utilities** | `server/auth/password.ts`, `totp.ts`, `session.ts` | Vitest |
| **SEO clients** | `server/seo/providers.ts` — mock DataForSEO | Vitest |
| **SMM client** | `server/smm/perfectpanel.ts` — mock PerfectPanel | Vitest |
| **Payment registry** | `server/payments/registry.ts` — all gateways | Vitest |

### 6.2 Integration Tests
| Priority | Target | Framework |
|----------|--------|-----------|
| **Auth flow** | Register → Login → 2FA → Session → Logout | Playwright |
| **Checkout flow** | Cart → Brief → Payment → Success → Order created | Playwright |
| **Order fulfillment** | Admin assigns → Specialist delivers → Client reviews | Playwright |
| **Invoice lifecycle** | Create → Send → Pay → Formalize → PDF | Playwright |
| **SMM order** | Place → Sync → Complete → Refund | Playwright |
| **SEO audit** | Trigger → Crawl → Issues → Report | Playwright |

### 6.3 E2E Tests (Critical Paths)
| Path | Scenarios |
|------|-----------|
| **New Customer** | Register → Browse services → Checkout → Pay → Dashboard |
| **Existing Customer** | Login → View orders → Pay invoice → Add funds → SMM order |
| **Admin Operations** | Login → View overview → Process order → Generate invoice → Run backup |
| **SEO Workspace** | Create project → Run audit → Track keywords → Generate report |

### 6.4 Load Testing (k6)
| Endpoint | Target RPS | Duration |
|----------|------------|----------|
| `GET /api/admin/overview` | 50 | 5 min |
| `POST /api/payments/checkout` | 20 | 5 min |
| `POST /api/seo/research` | 10 | 5 min |
| `GET /api/smm/services` | 100 | 5 min |
| `POST /api/auth/login` | 30 | 2 min |

---

## 7. Documentation Gaps

| Document | Status | Owner |
|----------|--------|-------|
| **API Reference (OpenAPI)** | Not started | Backend |
| **Database Schema Docs** | This file (partial) | Backend |
| **Deployment Runbook** | Partial (CPanel guides exist) | DevOps |
| **Incident Response Runbook** | Not started | DevOps |
| **Security Incident Playbook** | Not started | Security |
| **GDPR Data Export Procedure** | Code exists, no docs | Legal/Backend |
| **SEO Suite User Guide** | Not started | Product |
| **Admin Console Manual** | Not started | Product |
| **Developer Onboarding** | Not started | Engineering |

---

## 8. Migration Path — Mock to Real Data

### 8.1 Phase 1: Portal Dashboard (Week 1)
```
1. Create /api/portal/overview → Prisma queries
2. Update dashboard/page.tsx → Server Component + fetch
3. Remove portal-store.ts mock usage
4. Add SWR for real-time updates
```

### 8.2 Phase 2: Portal Orders/Invoices (Week 2)
```
1. Create /api/orders, /api/invoices CRUD
2. Update orders/*, invoices/* pages
3. Connect payInvoice → /api/invoices/[id]/pay
4. Add wallet balance → /api/wallet
```

### 8.3 Phase 3: Portal SMM/Tickets (Week 3)
```
1. Create /api/smm/services, /api/smm/orders
2. Update smm/* pages
3. Create /api/crm/tickets CRUD
4. Update tickets/* pages
```

### 8.4 Phase 4: Admin Console (Week 4-5)
```
1. Replace admin-store.ts with Prisma queries in /api/admin/*
2. Add real-time SSE for order status, gateway health
3. Implement invoice PDF generation
4. Add subscription management (Stripe sync)
```

### 8.5 Phase 5: SEO Suite (Week 6-10)
```
1. DataForSEO MCP integration
2. Crawler worker + JobQueue
3. Rank tracking scheduler
4. AI/GEO visibility pipeline
5. Report generation
```

---

## 9. Dependency Risk Register

| Dependency | Version | Risk | Mitigation |
|------------|---------|------|------------|
| **Next.js** | 15.1.0 → 15.5.29 | Breaking changes in App Router | Pin to 15.1.x, test upgrade in branch |
| **React** | 19.0.0 → 19.1.0 | Concurrent features, compiler | Test with `next dev --turbo` |
| **Prisma** | 6.2.0 | MySQL 8.4 compatibility | Test on staging MySQL version |
| **Tailwind CSS** | 4.0.0 → 4.3.5 | CSS variable migration | Already using v4 syntax |
| **DataForSEO API** | v3 | Rate limits, endpoint changes | Implement quota tracking, fallback |
| **PerfectPanel API** | v2 | Provider deprecated | Abstract behind interface, support multiple |
| **Stripe** | 2024-06-20 | API version sunset | Upgrade to 2025-04-30.basil |
| **Node.js** | 20.x → 22.x | LTS transition | Test on 22.x, update Docker base |

---

## 10. Definition of Done — Per Feature

A feature is **DONE** when:
- [ ] **Code complete** — Server Components, API routes, Server Actions
- [ ] **Zero mock data** — All data from Prisma/integrations
- [ ] **TypeScript strict** — No `any`, no `@ts-ignore`
- [ ] **Tests** — Unit (Vitest) + Integration (Playwright) passing
- [ ] **Accessibility** — WCAG 2.1 AA, keyboard nav, screen reader
- [ ] **Responsive** — Mobile, tablet, desktop breakpoints
- [ ] **Dark mode** — Works in both themes
- [ ] **Error handling** — Graceful degradation, user-facing messages
- [ ] **Logging** — Structured logs for success/failure
- [ ] **Documentation** — API docs updated, user guide if UI
- [ ] **Deployed** — Staging verified, production released

---

## 11. Sprint Planning — Next 12 Weeks

| Sprint | Focus | Deliverables |
|--------|-------|--------------|
| **1-2** | Portal Backend | Dashboard, Orders, Invoices, Wallet real data |
| **3-4** | Portal SMM/Tickets | SMM catalog, orders, tickets, team |
| **5-6** | Admin Commerce | Real data, fulfillment, invoices, subscriptions |
| **7-8** | Admin SMM/SEO Ops | Provider health, audit queue, budgets |
| **9-10** | SEO Suite Core | DataForSEO, crawler, rank tracking |
| **11-12** | SEO Suite Advanced | GEO, local, reports, briefs |

---

*End of Bug Report & Missing Features — This document should be updated weekly during active development.*