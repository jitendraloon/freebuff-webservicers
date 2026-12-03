# ADMIN PANEL SPEC — Unified Operations Console
**Version:** 1.0 | **Route Group:** `(admin)` | **Base:** `http://localhost:3000/admin`

---

## 1. Route Map — Admin Pages

| Route | File | Domain | Purpose |
|-------|------|--------|---------|
| `/admin` | `page.tsx` | Overview | KPIs, focus queues, health, recent orders/SMM |
| `/admin/orders` | `orders/page.tsx` | Commerce | Order list — filter, search, bulk actions |
| `/admin/orders/[id]` | `orders/[id]/page.tsx` | Commerce | Order detail — timeline, brief, messages, fulfill |
| `/admin/orders/create` | `orders/create/page.tsx` | Commerce | Manual order creation wizard |
| `/admin/orders/new` | `orders/new/page.tsx` | Commerce | Quick order from customer |
| `/admin/orders/abandoned-checkouts` | `orders/abandoned-checkouts/page.tsx` | Commerce | Abandoned checkout recovery |
| `/admin/orders/cancellations` | `orders/cancellations/page.tsx` | Commerce | Cancellation requests — approve/deny |
| `/admin/products` | `products/page.tsx` | Commerce | Product catalog — CRUD, tiers, addons, requirements |
| `/admin/products/[id]` | `products/[id]/page.tsx` | Commerce | Product detail — edit, clone, archive |
| `/admin/products/create` | `products/create/page.tsx` | Commerce | Create new service product |
| `/admin/products/new` | `products/new/page.tsx` | Commerce | Create from template |
| `/admin/products/addons` | `products/addons/page.tsx` | Commerce | Addon management |
| `/admin/products/categories` | `products/categories/page.tsx` | Commerce | Category hierarchy |
| `/admin/products/requirements` | `products/requirements/page.tsx` | Commerce | Requirement field library |
| `/admin/services` | `services/page.tsx` | Fulfillment | Active services — suspend, renew, transfer, up/down |
| `/admin/services/transfers` | `services/transfers/page.tsx` | Fulfillment | Service ownership transfers |
| `/admin/services/updowngrades` | `services/updowngrades/page.tsx` | Fulfillment | Package change requests |
| `/admin/billing` | `billing/page.tsx` | Billing | Billing overview — revenue, receivables, subscriptions |
| `/admin/billing/invoices` | `billing/invoices/page.tsx` | Billing | Invoice list — PDF, mark paid, formalize, VAT |
| `/admin/billing/invoices/new` | `billing/invoices/new/page.tsx` | Billing | Create manual invoice |
| `/admin/billing/subscriptions` | `billing/subscriptions/page.tsx` | Billing | Subscription management — Stripe sync |
| `/admin/billing/cash` | `billing/cash/page.tsx` | Billing | Cash vault — inflows, outflows, reserves |
| `/admin/checkout` | `checkout/page.tsx` | Commerce | Gateway config — 8 providers, modules, webhooks |
| `/admin/payment-gateways` | `payment-gateways/page.tsx` | Commerce | Gateway credentials, health, fee rules |
| `/admin/payments` | `payments/page.tsx` | Commerce | Payment links, transactions, refunds |
| `/admin/payments/payment-links` | `payments/payment-links/page.tsx` | Commerce | Hosted payment links — create, track |
| `/admin/payments/transactions` | `payments/transactions/page.tsx` | Commerce | Transaction log — search, export |
| `/admin/coupons` | `coupons/page.tsx` | Commerce | Coupon codes — percent/fixed, caps, expiry |
| `/admin/pricing` | `pricing/page.tsx` | Commerce | Pricing console — FX, multipliers, rounding |
| `/admin/customers` | `customers/page.tsx` | CRM | Customer list — KYC, workspaces, LTV |
| `/admin/customers/registered` | `customers/registered/page.tsx` | CRM | Registered users — impersonate, activity |
| `/admin/customers/registered/[id]` | `customers/registered/[id]/page.tsx` | CRM | Customer 360 — orders, invoices, tickets, services |
| `/admin/customers/leads` | `customers/leads/page.tsx` | CRM | Lead pipeline — Kanban, assign, convert |
| `/admin/customers/partners` | `customers/partners/page.tsx` | CRM | Partner/affiliate management |
| `/admin/customers/kyc` | `customers/kyc/page.tsx` | Compliance | KYC review — documents, approve/reject |
| `/admin/customers/gdpr` | `customers/gdpr/page.tsx` | Compliance | GDPR requests — export, delete |
| `/admin/affiliates` | `affiliates/page.tsx` | Marketing | Affiliate program — commissions, payouts |
| `/admin/support` | `support/page.tsx` | Support | Support home — inbox, KB, notifications |
| `/admin/support/inbox` | `support/inbox/page.tsx` | Support | Shared inbox — assign, SLA, macros |
| `/admin/support/tickets` | `support/tickets/page.tsx` | Support | Ticket queue — filters, bulk, merge |
| `/admin/support/canned` | `support/canned/page.tsx` | Support | Canned replies — categories, variables |
| `/admin/support/fields` | `support/fields/page.tsx` | Support | Custom ticket fields |
| `/admin/support/statuses` | `support/statuses/page.tsx` | Support | Custom status workflow |
| `/admin/support/replies` | `support/replies/page.tsx` | Support | Reply templates |
| `/admin/support/bulk-notifications` | `support/bulk-notifications/page.tsx` | Support | Broadcast — email, push, in-app |
| `/admin/support/kb` | `support/kb/page.tsx` | Support | Knowledge base admin — publish, SEO |
| `/admin/tickets` | `tickets/page.tsx` | Support | Admin ticket view — all customers |
| `/admin/inbox` | `inbox/page.tsx` | Support | Unified inbox — email, chat, ticket |
| `/admin/analytics` | `analytics/page.tsx` | Intelligence | Business analytics — cohorts, LTV, churn |
| `/admin/reports` | `reports/page.tsx` | Intelligence | Scheduled reports — builder, export |
| `/admin/seo` | `seo/page.tsx` | SEO Ops | SEO operations — projects, quotas, budgets |
| `/admin/seo/ai-visibility` | `seo/ai-visibility/page.tsx` | SEO Ops | GEO monitoring — brand, competitors |
| `/admin/seo/audits` | `seo/audits/page.tsx` | SEO Ops | Audit queue — schedule, review, assign |
| `/admin/seo/keywords` | `seo/keywords/page.tsx` | SEO Ops | Keyword research — bulk, API usage |
| `/admin/seo/health` | `seo/health/page.tsx` | SEO Ops | Platform health — crawler, APIs, quotas |
| `/admin/seo/tools` | `seo/tools/page.tsx` | SEO Ops | Internal tools — indexer, schema validator |
| `/admin/seo/limits` | `seo/limits/page.tsx` | SEO Ops | Rate limits — per project, per provider |
| `/admin/seo/operations` | `seo/operations/page.tsx` | SEO Ops | Operational metrics — crawl depth, speed |
| `/admin/seo/data-sources` | `seo/data-sources/page.tsx` | SEO Ops | Data providers — DataForSEO, GSC, custom |
| `/admin/seo/api` | `seo/api/page.tsx` | SEO Ops | API keys — usage, rotation, quotas |
| `/admin/integrations` | `integrations/page.tsx` | Platform | Integration registry — 30+ providers |
| `/admin/integrations/[id]` | `integrations/[id]/page.tsx` | Platform | Integration config — encrypted, test |
| `/admin/integrations/stripe` | `integrations/stripe/page.tsx` | Platform | Stripe specific — webhooks, products, prices |
| `/admin/integrations/dataforseo` | `integrations/dataforseo/page.tsx` | Platform | DataForSEO — login, budget, endpoints |
| `/admin/gateways` | `gateways/page.tsx` | Platform | Payment gateway registry (duplicate of checkout) |
| `/admin/api-keys` | `api-keys/page.tsx` | Platform | API key management — scopes, rotation |
| `/admin/webhooks` | `webhooks/page.tsx` | Platform | Webhook logs — retry, dead letter |
| `/admin/cron` | `cron/page.tsx` | Platform | Cron jobs — schedule, history, manual run |
| `/admin/queues` | `queues/page.tsx` | Platform | Job queues — monitor, retry, pause |
| `/admin/logs` | `logs/page.tsx` | Platform | Application logs — search, filter, export |
| `/admin/audit-logs` | `audit-logs/page.tsx` | Compliance | Audit trail — actor, action, target, IP |
| `/admin/incidents` | `incidents/page.tsx` | Platform | Incident management — statuspage.io sync |
| `/admin/health` | `health/page.tsx` | Platform | Health dashboard — latency, errors, uptime |
| `/admin/backups` | `maintenance/backups/page.tsx` | Platform | Backup management — schedule, verify, restore |
| `/admin/maintenance` | `maintenance/page.tsx` | Platform | Maintenance mode — toggle, message |
| `/admin/maintenance/updates` | `maintenance/updates/page.tsx` | Platform | Platform updates — check, install, rollback |
| `/admin/updates` | `updates/page.tsx` | Platform | Update center — releases, changelog |
| `/admin/updates/check` | `updates/check/page.tsx` | Platform | Check for updates |
| `/admin/updates/install` | `updates/install/page.tsx` | Platform | Install update |
| `/admin/updates/rollback` | `updates/rollback/page.tsx` | Platform | Rollback to previous |
| `/admin/updates/status` | `updates/status/page.tsx` | Platform | Installation status |
| `/admin/updates/logs` | `updates/logs/page.tsx` | Platform | Update logs |
| `/admin/updates/providers` | `updates/providers/page.tsx` | Platform | Update providers — GitHub, S3, manual |
| `/admin/updates/upload` | `updates/upload/page.tsx` | Platform | Manual upload — ZIP, signature verify |
| `/admin/updates/reset` | `updates/reset/page.tsx` | Platform | Reset update state |
| `/admin/updates/cancel` | `updates/cancel/page.tsx` | Platform | Cancel in-progress update |
| `/admin/automation` | `automation/page.tsx` | Platform | Workflow automation — triggers, actions |
| `/admin/automations` | `automations/page.tsx` | Platform | Automation library — templates |
| `/admin/ai` | `ai/page.tsx` | AI | AI Copilot — skills, usage, costs |
| `/admin/ai/copilot` | `ai/copilot/page.tsx` | AI | Copilot configuration |
| `/admin/announcements` | `announcements/page.tsx` | Comms | Announcements — in-app, email, push |
| `/admin/navigation` | `navigation/page.tsx` | CMS | Navigation menus — hierarchy, permissions |
| `/admin/pages` | `pages/page.tsx` | CMS | Static pages — content, SEO, publish |
| `/admin/blog` | `blog/page.tsx` | CMS | Blog posts — editor, categories, schedule |
| `/admin/kb` | `kb/page.tsx` | CMS | Knowledge base — articles, categories |
| `/admin/media` | `media/page.tsx` | CMS | Media library — upload, transform, CDN |
| `/admin/store` | `store/page.tsx` | CMS | Store settings — currency, tax, shipping |
| `/admin/store/pages` | `store/pages/page.tsx` | CMS | Store pages — checkout, success, account |
| `/admin/departments` | `departments/page.tsx` | HR | Departments — ticket routing, SLAs |
| `/admin/staff` | `staff/page.tsx` | HR | Staff users — roles, permissions, activity |
| `/admin/staff/roles` | `staff/roles/page.tsx` | HR | Role permissions — module/action matrix |
| `/admin/staff/hiring` | `staff/hiring/page.tsx` | HR | Hiring pipeline — candidates, interviews |
| `/admin/roles` | `roles/page.tsx` | HR | Role definitions |
| `/admin/users` | `users/page.tsx` | HR | All users — admin + staff + customers |
| `/admin/profile` | `profile/page.tsx` | Personal | Admin profile — preferences, 2FA |
| `/admin/settings` | `settings/page.tsx` | Config | Settings hub — 12 sections |
| `/admin/settings/general` | `settings/general/page.tsx` | Config | General — name, logo, timezone, locale |
| `/admin/settings/auth` | `settings/auth/page.tsx` | Config | Auth — providers, 2FA, session, password policy |
| `/admin/settings/billing` | `settings/billing/page.tsx` | Config | Billing — tax, invoicing, currency, gateways |
| `/admin/settings/compliance` | `settings/compliance/page.tsx` | Config | Compliance — GDPR, KYC, retention |
| `/admin/settings/developer` | `settings/developer/page.tsx` | Config | Developer — API, webhooks, sandbox |
| `/admin/settings/invoicing` | `settings/invoicing/page.tsx` | Config | Invoicing — templates, numbering, VAT |
| `/admin/settings/localization` | `settings/localization/page.tsx` | Config | Localization — languages, currencies, RTL |
| `/admin/settings/notifications` | `settings/notifications/page.tsx` | Config | Notifications — channels, templates, digest |
| `/admin/settings/security` | `settings/security/page.tsx` | Config | Security — CSP, rate limit, IP allowlist |
| `/admin/settings/seo` | `settings/seo/page.tsx` | Config | SEO — defaults, robots, sitemap |
| `/admin/settings/support` | `settings/support/page.tsx` | Config | Support — SLA, auto-assign, satisfaction |

---

## 2. Admin Overview (`/admin`) — Real-Time KPI Dashboard

### 2.1 Data Source
```typescript
// GET /api/admin/overview
// Returns: kpis, focusQueues, health, recentOrders, recentSmmOrders
```

### 2.2 KPI Cards (4)
| KPI | Source | Refresh |
|-----|--------|---------|
| Collected Revenue | `Invoice` (PAID) sum | 30s |
| Open Receivables | `Invoice` (UNPAID/OVERDUE) sum | 30s |
| SMM Orders | `SmmOrder` count | 30s |
| Agency Workspaces | `Customer.workspaceCount` sum | 60s |

### 2.3 Focus Queues (5)
| Queue | Condition | Tone | Link |
|-------|-----------|------|------|
| Orders Awaiting Brief | `Order.status = AWAITING_BRIEF` | warning | `/admin/orders?status=AWAITING_BRIEF` |
| Fulfillment In Review | `Order.status = IN_REVIEW` | primary | `/admin/orders?status=IN_REVIEW` |
| Overdue Receivables | `Invoice.status = OVERDUE` | danger | `/admin/billing/invoices?status=OVERDUE` |
| Abandoned Checkouts | `AbandonedCheckout.status = OPEN` | lilac | `/admin/orders/abandoned-checkouts` |
| Pending Service Transfers | `ServiceTransfer.status = PENDING` | neutral | `/admin/services/transfers` |

### 2.4 Health Panel
| Metric | Source | Threshold |
|--------|--------|-----------|
| SEO API Quota | DataForSEO budget | >80% = warning |
| SEO API Latency | `/api/seo/health` p95 | >500ms = warning |
| Active Gateways | `PaymentGateway.enabled = true` | <80% = warning |
| SMM Providers Online | PerfectPanel `action=balance` | <100% = danger |

---

## 3. Commerce Operations

### 3.1 Order Management (`/admin/orders`)

#### 3.1.1 List View
- **Columns**: Reference, Customer, Status, Payment, Total, Assignee, Created
- **Filters**: Status (multi), Date range, Customer search, Assignee, Payment method
- **Bulk Actions**: Assign, Update status, Export CSV, Send email, Generate invoices
- **Pagination**: Server-side, 50/page, cursor-based

#### 3.1.2 Detail View (`/admin/orders/[id]`)
```typescript
interface AdminOrder {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: "PAID" | "UNPAID" | "PARTIAL" | "REFUNDED";
  totalCents: number;
  currency: string;
  invoiceId: string;
  invoiceNumber: string;
  items: AdminOrderItem[];
  brief: Record<string, unknown>;
  requirementResponses: Record<string, unknown>;
  requirementsStatus: "PENDING" | "SUBMITTED" | "APPROVED" | "REJECTED";
  conversations: AdminConversation[];
  lifecycle: AdminLifecycleEvent[];
  cancellationRequested: boolean;
  cancellationReason: string;
  cancellationStatus: "PENDING" | "APPROVED" | "DENIED";
}
```

**Tabs:**
1. **Overview** — Status, payment, timeline, quick actions
2. **Brief & Requirements** — Editable key-value, requirement responses, approve/reject
3. **Conversation** — Threaded (client, admin, system), internal notes, file attachments
4. **Fulfillment** — Assign specialist, set due date, upload deliverables, mark review/complete
5. **Invoices** — Linked invoices, payment events, PDF download
6. **Lifecycle** — Immutable audit trail (who, what, when)

**Actions:**
- `Update Status` → Dropdown (PENDING → AWAITING_BRIEF → IN_PROGRESS → IN_REVIEW → COMPLETED)
- `Assign Specialist` → Staff picker (role-based)
- `Request Cancellation` → Reason, approve/deny workflow
- `Transfer Service` → Initiate transfer to another customer
- `Up/Downgrade` → Select target package, calculate proration

### 3.2 Product Catalog (`/admin/products`)

#### 3.2.1 Product Model
```typescript
interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  categoryId: string;
  categoryName: string;
  type: "service" | "digital" | "smm";
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  tagline: string;
  description: string;
  basePriceCents: number;
  tiers: AdminTier[];
  addonIds: string[];
  requirementIds: string[];
  activeSubscriptions: number;
}

interface AdminTier {
  id: string;
  name: "Standard" | "Growth" | "Enterprise";
  priceCents: number;
  annualDiscountPct: number;
  deliveryDays: number;
  features: string[];
}
```

#### 3.2.2 CRUD Operations
| Action | API | Validation |
|--------|-----|------------|
| Create | `POST /api/admin/products` | Unique slug, valid category, ≥1 tier |
| Update | `PATCH /api/admin/products/[id]` | Partial, status transitions |
| Clone | `POST /api/admin/products/[id]/clone` | New slug, status=DRAFT |
| Archive | `PATCH /api/admin/products/[id]` | `status: ARCHIVED` |
| Reorder | `PATCH /api/admin/products/reorder` | Array of `{id, sortOrder}` |

#### 3.2.3 Tier Management
- **Price Sync**: Annual price = Monthly × 12 × (1 - annualDiscountPct/100)
- **Feature Diff**: Visual comparison table (Standard vs Growth vs Enterprise)
- **Popular Badge**: Toggle per tier

#### 3.2.4 Addons (`/admin/products/addons`)
```typescript
interface AdminAddon {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  billingType: "recurring" | "one_time";
  applicableCategories: string[];
  active: boolean;
}
```

#### 3.2.5 Requirements (`/admin/products/requirements`)
```typescript
interface AdminRequirementField {
  id: string;
  key: string;
  label: string;
  category: string;
  fieldType: "text" | "textarea" | "choice" | "attachment";
  required: boolean;
  placeholder?: string;
  options?: string[];
  isMultiSelect?: boolean;
  assignedCount: number; // computed: how many products use this
}
```

### 3.3 Checkout & Gateways (`/admin/checkout`, `/admin/payment-gateways`)

#### 3.3.1 Gateway Configuration
```typescript
interface PaymentGatewayConfig {
  id: string;
  code: string; // stripe, paypal, razorpay, wise, coinbase, paddle, adyen, manual
  name: string;
  region: string;
  mode: "LIVE" | "SANDBOX";
  enabled: boolean;
  supportedCurrencies: string[];
  feePercent: number;
  fixedFeeCents: number;
  webhookUrl: string;
  credentialsConfigured: boolean;
  publicKeyMasked: string;
  lastHealthCheck: string;
}
```

#### 3.3.2 Gateway Health Checks
- **Stripe**: `GET /v1/account` → verify `charges_enabled`, `payouts_enabled`
- **PayPal**: `GET /v1/identity/oauth2/token` → validate client credentials
- **Razorpay**: `GET /v1/payments` → test auth
- **Wise**: `GET /v1/profiles` → validate token
- **Coinbase**: `GET /v1/charges` → validate API key
- **Manual**: Always healthy (internal)

#### 3.3.3 Checkout Modules (`/admin/checkout` — Modules tab)
- **Upload**: ZIP file → validate `manifest.json` → extract to `modules/`
- **Manifest Schema**:
```json
{
  "name": "Klarna Pay-in-3",
  "version": "1.4.2",
  "entry": "klarna-checkout.js",
  "configSchema": { "merchantId": "string", "sharedSecret": "string" },
  "supportedGateways": ["klarna"],
  "minPlatformVersion": "1.0.0"
}
```
- **Sandbox**: Isolated iframe for testing before activation

### 3.4 Billing & Invoices (`/admin/billing/*`)

#### 3.4.1 Invoice Lifecycle
```
DRAFT → UNPAID → PAID → (OVERDUE) → CANCELLED/REFUNDED
```

#### 3.4.2 Invoice Actions
| Action | Trigger | Effect |
|--------|---------|--------|
| Mark Paid | Manual / Webhook | `status=PAID`, `paidAt=now`, create `BalanceMovement` (CREDIT) |
| Formalize | Button | Generate PDF with VAT/e-invoice, `formalization=STANDARD|VAT_EINVOICE|PROFORMA` |
| Send Reminder | Cron / Manual | Email with payment link, increment `recoverySentCount` |
| Cancel | Manual | `status=CANCELLED`, void payment auth, release inventory |
| Refund | Manual / Stripe | `status=REFUNDED`, create `PaymentEvent` (REFUNDED), `BalanceMovement` (DEBIT) |

#### 3.4.3 Tax & Compliance
- **VAT**: EU/UK — auto-calculate based on customer country, B2B reverse charge
- **GST**: India — HSN codes, CGST/SGST/IGST split, e-invoice IRN generation
- **US Sales Tax**: Nexus-based, TaxJar/Avalara integration (configurable)
- **Invoice Numbering**: Sequential per year (`INV-2026-XXXX`), no gaps

#### 3.4.4 Subscriptions (`/admin/billing/subscriptions`)
- **Source**: Stripe Billing Portal sync (webhook `customer.subscription.*`)
- **Actions**: Pause, Resume, Cancel (at period end), Upgrade/Downgrade (proration)
- **Dunning**: Automatic retry (3× over 14 days), then cancel → `PAST_DUE`

### 3.5 Cash Vault (`/admin/billing/cash`)
```typescript
interface CashVaultEntry {
  id: string;
  reference: string;
  type: "INFLOW" | "OUTFLOW" | "TRANSFER" | "RESERVE";
  method: "STRIPE" | "WISE" | "BANK_WIRE" | "SETTLEMENT" | "PETTY_CASH" | "INTERNAL";
  description: string;
  amountCents: number; // positive for inflow, negative for outflow
  currency: string;
  recordedBy: string;
  createdAt: string;
}
```
- **Reconciliation**: Daily Stripe payout match, Wise settlement match
- **Reserves**: Chargeback reserve (configurable %), petty cash float
- **Export**: CSV for accounting (Xero, QuickBooks compatible)

---

## 4. Fulfillment Operations

### 4.1 Active Services (`/admin/services`)
```typescript
interface AdminActiveService {
  id: string;
  serviceCode: string; // SRV-XXXX
  customerId: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  packageName: string;
  billingCycle: string;
  priceCents: number;
  currency: string;
  status: "ACTIVE" | "SUSPENDED" | "EXPIRED" | "CANCELLED";
  domain: string;
  nextRenewalAt: string;
  createdAt: string;
}
```

**Actions:**
- `Suspend` → Immediate, no proration, `status=SUSPENDED`
- `Reactivate` → `status=ACTIVE`, nextRenewalAt = now + cycle
- `Cancel` → Prorated refund option, `status=CANCELLED`
- `Renew Early` → Charge now, extend `nextRenewalAt`

### 4.2 Service Transfers (`/admin/services/transfers`)
```typescript
interface AdminServiceTransfer {
  id: string;
  serviceId: string;
  serviceCode: string;
  productName: string;
  fromCustomerName: string;
  fromCustomerEmail: string;
  toCustomerName: string;
  toCustomerEmail: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "DENIED" | "COMPLETED";
  requestedAt: string;
  completedAt?: string;
}
```
- **Workflow**: Request → Admin Review → Approve → Execute (update `ClientService.userId`) → Notify both parties

### 4.3 Up/Downgrades (`/admin/services/updowngrades`)
```typescript
interface AdminServiceUpDowngrade {
  id: string;
  serviceId: string;
  serviceCode: string;
  customerName: string;
  productName: string;
  currentPackage: string;
  targetPackage: string;
  direction: "UPGRADE" | "DOWNGRADE";
  prorationDeltaCents: number; // positive = charge, negative = credit
  status: "PENDING" | "APPROVED" | "APPLIED" | "DENIED";
  requestedAt: string;
}
```
- **Proration**: Daily rate × remaining days
- **Upgrade**: Immediate access, charge proration
- **Downgrade**: Effective next cycle, credit proration

---

## 5. SMM Panel Administration

### 5.1 Provider Management (`/admin/smm/providers`)
```typescript
interface SmmProvider {
  id: string;
  name: string;
  apiUrl: string;
  apiKeyEnc: string; // encrypted
  balanceUsd: number;
  status: "ACTIVE" | "INACTIVE";
  lastSyncedAt: string;
}
```
**Actions:**
- `Sync Services` → `GET /api/admin/smm/providers/[id]/sync` → PerfectPanel `action=services`
- `Check Balance` → `GET /api/admin/smm/providers/[id]/balance` → PerfectPanel `action=balance`
- `Test Connection` → Validates API key, URL reachable
- `Enable/Disable` → Toggles `status`

### 5.2 Service Catalog (`/admin/smm/services`)
- **Source**: Synced from providers (upsert on `providerId + externalId`)
- **Margin**: Global default (20%) + per-service override
- **Status**: `ACTIVE` / `INACTIVE` (hide from portal)
- **Bulk Import**: CSV → map columns → create `SmmService` records

### 5.3 Order Console (`/admin/smm/orders`)
- **Filters**: Provider, Service, Status, Customer, Date range
- **Actions**: Manual sync (single), Bulk sync (pending/in-progress), Refund, Cancel
- **Refund Logic**: `BalanceMovement` (CREDIT) + `SmmOrder.status=REFUNDED` + PerfectPanel `action=cancel` (if supported)

---

## 6. SEO Operations Admin

### 6.1 Project Oversight (`/admin/seo`)
- **Projects Table**: Name, Domain, Owner, Keywords Tracked, Last Crawl, Health, AI Visibility
- **Quota Management**: Per-project daily/monthly API caps
- **Budget Controls**: DataForSEO daily/monthly USD limits

### 6.2 Audit Queue (`/admin/seo/audits`)
- **Scheduled Audits**: Cron → `JobQueue` → Crawler worker
- **Manual Trigger**: "Run Audit Now" → priority queue
- **Review UI**: Issue list → Assign to specialist → Mark resolved → Re-crawl

### 6.3 Data Sources (`/admin/seo/data-sources`)
| Provider | Endpoints | Auth | Budget |
|----------|-----------|------|--------|
| DataForSEO | Keywords, SERP, Backlinks, On-page, Domain | Login/Password | $200/mo |
| Google Search Console | Queries, Pages, Sites | OAuth | Free |
| Google Analytics 4 | Traffic, Events | OAuth | Free |
| Custom API | Generic REST | Bearer/ApiKey | Configurable |

---

## 7. CRM & Support Admin

### 7.1 Shared Inbox (`/admin/support/inbox`, `/admin/inbox`)
- **Channels**: Email (IMAP/SMTP), Ticket portal, Chat widget, Webhook
- **Routing**: Department → Round-robin / Skills-based / Manual
- **SLA**: Response time (1h/4h/24h), Resolution time (24h/72h/1w)
- **Macros**: Canned replies with variables (`{{customer_name}}`, `{{ticket_number}}`)

### 7.2 Ticket Queue (`/admin/support/tickets`, `/admin/tickets`)
- **Views**: My tickets, Unassigned, Overdue SLA, High priority, By department
- **Bulk**: Assign, Change status, Add tag, Merge, Export
- **Merge**: Combine duplicate tickets, preserve message order

### 7.3 Knowledge Base (`/admin/support/kb`, `/admin/kb`)
- **Editor**: TipTap (markdown + blocks), SEO fields, categories, tags
- **Publish Workflow**: Draft → Review → Published → Archived
- **Analytics**: Views, helpful votes, search terms, gaps

---

## 8. Platform Administration

### 8.1 Users & RBAC (`/admin/users`, `/admin/staff`, `/admin/roles`)

#### 8.1.1 Role Permission Matrix
```typescript
// Module/Action permissions
const PERMISSIONS = {
  orders: ["view", "create", "edit", "delete", "fulfill", "cancel"],
  products: ["view", "create", "edit", "delete", "manage_tiers"],
  billing: ["view", "create_invoice", "mark_paid", "refund", "manage_gateways"],
  customers: ["view", "edit", "impersonate", "kyc", "gdpr"],
  seo: ["view", "manage_projects", "run_audits", "manage_budgets"],
  smm: ["view", "manage_providers", "sync_services", "refund_orders"],
  support: ["view", "assign", "reply", "manage_kb", "manage_sla"],
  settings: ["view", "edit_general", "edit_billing", "edit_security", "edit_seo"],
  platform: ["view_logs", "manage_updates", "manage_backups", "view_audit"],
};
```

#### 8.1.2 Staff Roles (Default)
| Role | Permissions |
|------|-------------|
| **Super Admin** | All (`*`) |
| **Operations Lead** | orders.*, billing.*, services.*, customers.view |
| **SEO Manager** | seo.*, products.view (SEO category) |
| **PPC Manager** | products.view (Promote category), orders.fulfill |
| **Support Lead** | support.*, customers.view |
| **Finance** | billing.*, cash_vault.*, customers.view (billing only) |
| **Developer** | platform.*, settings.developer, api-keys.* |

### 8.2 Platform Updates (`/admin/updates/*`)

#### 8.2.1 Update Providers
| Provider | Type | Config |
|----------|------|--------|
| GitHub | `github` | Repo, token, release pattern, verify signature |
| S3 Compatible | `s3` | Endpoint, bucket, region, access key, verify signature |
| Manual | `manual` | Upload ZIP, manifest, signature |

#### 8.2.2 Update Flow
```
1. Check → Provider API → List releases → Compare version
2. Download → Verify signature (Ed25519) → Verify checksum
3. Backup → Pre-update snapshot (DB + storage)
4. Extract → New release directory → Run migrations
5. Symlink → Switch `current` → Restart workers
6. Verify → Health checks → Mark complete
7. Rollback → On failure: restore backup, switch symlink
```

### 8.3 Backup System (`/admin/maintenance/backups`)
| Backup Type | Trigger | Retention |
|-------------|---------|-----------|
| **Pre-Update** | Auto before update | 30 days |
| **Scheduled** | Daily 02:00 UTC | 7 daily, 4 weekly, 12 monthly |
| **Manual** | On-demand | Until deleted |

**Storage Targets:** Local, S3, SFTP, R2 (configurable)
**Verification:** Checksum + test restore (staging) weekly

### 8.4 Audit Logs (`/admin/audit-logs`)
```typescript
interface AuditLog {
  id: bigint;
  actorType: "USER" | "ADMIN" | "SYSTEM" | "COPILOT";
  actorId: string;
  action: string; // e.g., "ORDER_CREATE", "INVOICE_PAID", "SETTINGS_UPDATE"
  targetType: string; // "Order", "Invoice", "User", "Setting"
  targetId: string;
  metadata: Record<string, unknown>;
  ip: string;
  userAgent: string;
  createdAt: DateTime;
}
```
- **Search**: Actor, action, target, date range, IP
- **Export**: CSV/JSON (compliance)
- **Retention**: 7 years (configurable)

---

## 9. Settings Hub (`/admin/settings/*`) — 12 Sections

| Section | Route | Key Settings |
|---------|-------|--------------|
| General | `/general` | App name, logo, favicon, timezone, default locale, maintenance mode |
| Auth | `/auth` | OAuth providers, 2FA enforcement, session TTL, password policy, magic links |
| Billing | `/billing` | Tax engine, invoice template, numbering, default currency, dunning rules |
| Compliance | `/compliance` | GDPR contact, data retention, KYC requirements, cookie policy |
| Developer | `/developer` | API rate limits, webhook secrets, sandbox mode, feature flags |
| Invoicing | `/invoicing` | PDF template, formalization types, VAT rates, e-invoice endpoints |
| Localization | `/localization` | Languages (7), currencies (6), date formats, RTL support |
| Notifications | `/notifications` | Email/SMS/Push providers, templates, digest frequency, unsubscribe |
| Security | `/security` | CSP, rate limits, IP allowlist, CORS, HSTS, referrer policy |
| SEO | `/seo` | Default meta, robots.txt, sitemap config, structured data defaults |
| Support | `/support` | SLA tiers, auto-assign rules, satisfaction survey, business hours |

---

## 10. API Endpoints — Admin (Server Actions + REST)

| Method | Route | Purpose |
|--------|-------|---------|
| GET | `/api/admin/overview` | Dashboard KPIs |
| GET | `/api/admin/orders` | Paginated order list |
| GET | `/api/admin/orders/[id]` | Order detail |
| PATCH | `/api/admin/orders/[id]` | Update status, assignee, notes |
| POST | `/api/admin/orders` | Create manual order |
| POST | `/api/admin/orders/[id]/transfer` | Initiate transfer |
| POST | `/api/admin/orders/[id]/updown` | Request up/downgrade |
| GET | `/api/admin/products` | Product catalog |
| POST | `/api/admin/products` | Create product |
| PATCH | `/api/admin/products/[id]` | Update product |
| GET | `/api/admin/billing/invoices` | Invoice list |
| POST | `/api/admin/billing/invoices` | Create invoice |
| POST | `/api/admin/billing/invoices/[id]/formalize` | Generate PDF |
| GET | `/api/admin/smm/providers` | Provider list |
| POST | `/api/admin/smm/providers/[id]/sync` | Sync services |
| POST | `/api/admin/smm/providers/[id]/balance` | Check balance |
| GET | `/api/admin/seo/projects` | SEO project list |
| POST | `/api/admin/seo/audits` | Trigger audit |
| GET | `/api/admin/settings` | All settings (sectioned) |
| PATCH | `/api/admin/settings/[section]` | Update section |
| GET | `/api/admin/audit-logs` | Paginated audit trail |
| GET | `/api/admin/health` | Platform health |
| POST | `/api/admin/updates/check` | Check for updates |
| POST | `/api/admin/updates/install` | Install update |
| POST | `/api/admin/backups/create` | Create backup |
| POST | `/api/admin/backups/restore` | Restore backup |

---

## 11. Real-Time Admin Features

| Feature | Tech | Events |
|---------|------|--------|
| **Order Status** | SSE | `order.status_changed`, `order.assigned`, `order.message` |
| **Gateway Health** | Polling (60s) + SSE | `gateway.health_changed` |
| **SMM Sync** | Manual + Cron | `smm.provider_synced`, `smm.order_updated` |
| **Update Progress** | SSE | `update.step_started`, `update.step_completed`, `update.failed` |
| **Backup Status** | SSE | `backup.started`, `backup.completed`, `backup.failed` |
| **Queue Depth** | Polling (10s) | `queue.depth_changed` |

---

## 12. Missing / To Implement

| Feature | Priority | Notes |
|---------|----------|-------|
| **Advanced Analytics Dashboard** | High | Cohort analysis, LTV, churn prediction, revenue forecasting |
| **Workflow Automation Builder** | Medium | Visual (n8n-style), triggers: order.created, invoice.paid, ticket.escalated |
| **White-Label Admin** | Low | Custom domain, branding, feature toggles per tenant |
| **Multi-Tenant Admin** | Medium | Agency reseller view — manage sub-accounts, shared services |
| **AI-Powered Insights** | High | Copilot: "Why did revenue drop?", "Which customers at risk?" |
| **Mobile Admin App** | Low | React Native / PWA for on-call ops |
| **Audit Log Streaming** | Medium | Elasticsearch/OpenSearch integration |
| **Disaster Recovery Drill** | High | Quarterly automated restore test + runbook |

---

*End of Admin Panel Spec — See 05-DATABASE-AND-API-ARCHITECTURE.md for backend detail.*