# DATABASE & API ARCHITECTURE — WebServicers Platform
**Version:** 1.0 | **Schema:** `prisma/schema.prisma` (1365 lines, 60+ models) | **API:** 70+ routes

---

## 1. Database Schema — Complete Model Map

### 1.1 Enums (28 Total)

| Enum | Values | Used By |
|------|--------|---------|
| `UserRole` | USER, ADMIN, STAFF | User |
| `KycStatus` | NONE, PENDING, VERIFIED, REJECTED | User |
| `UserStatus` | ACTIVE, SUSPENDED, BANNED | User |
| `ProductType` | SERVICE, DIGITAL, SMM | Product |
| `ProductStatus` | ACTIVE, DRAFT, ARCHIVED | Product |
| `PackageTier` | STANDARD, GROWTH, ENTERPRISE | ProductPackage |
| `BillingCycle` | MONTHLY, QUARTERLY, ANNUALLY, ONCE | ProductPackage, ClientService |
| `RequirementFieldType` | TEXT, TEXTAREA, SELECT, FILE, URL, EMAIL, PHONE | ProductRequirement |
| `OrderStatus` | PENDING, IN_PROGRESS, COMPLETED, CANCELLED, REFUNDED | Order |
| `ServiceStatus` | PENDING, ACTIVE, SUSPENDED, EXPIRED, CANCELLED | ClientService |
| `InvoiceStatus` | DRAFT, UNPAID, PAID, OVERDUE, CANCELLED, REFUNDED | Invoice |
| `MovementType` | CREDIT, DEBIT | BalanceMovement |
| `PaymentEventStatus` | INITIATED, SUCCESS, FAILED, REFUNDED | PaymentEvent |
| `CouponType` | PERCENT, FIXED | Coupon |
| `CashVaultType` | INCOME, EXPENSE, TRANSFER | CashVault |
| `LeadStatus` | NEW, CONTACTED, QUALIFIED, CONVERTED, LOST | Lead |
| `TicketStatus` | OPEN, AWAITING_REPLY, IN_PROGRESS, RESOLVED, CLOSED | Ticket |
| `TicketPriority` | LOW, MEDIUM, HIGH, URGENT | Ticket |
| `SenderType` | USER, ADMIN, SYSTEM | TicketMessage |
| `KycDocStatus` | PENDING, APPROVED, REJECTED | KycDocument |
| `GdprType` | EXPORT, DELETE | GdprRequest |
| `GdprStatus` | PENDING, PROCESSING, COMPLETED | GdprRequest |
| `ActiveStatus` | ACTIVE, INACTIVE | SmmProvider, SmmService |
| `SmmOrderStatus` | PENDING, IN_PROGRESS, COMPLETED, PARTIAL, CANCELLED, REFUNDED | SmmOrder |
| `DeviceType` | DESKTOP, MOBILE | SeoRankDomain |
| `CheckSchedule` | DAILY, WEEKLY, MONTHLY | SeoRankDomain |
| `AuditStatus` | PENDING, RUNNING, COMPLETED, FAILED | SeoAudit |
| `IssueSeverity` | ERROR, WARNING, INFO | SeoAuditIssue |
| `PromptFrequency` | DAILY, WEEKLY, BIWEEKLY, MONTHLY | SeoPromptTracker |
| `JobStatus` | PENDING, RUNNING, COMPLETED, FAILED, DEAD | JobQueue |
| `ActorType` | USER, ADMIN, SYSTEM, COPILOT | AuditLog |

---

### 1.2 Core Domain Models (Grouped by Bounded Context)

#### A. Identity & Access (7 models)
```
User ◄── OAuthAccount
User ◄── Session (impersonation support)
User ◄── Role ◄── RolePermission
User ◄── Department
```
**Key Fields:**
- `User.trustScore` (0-100, fraud detection)
- `User.supportPin` (6-digit, phone verification)
- `Session.tokenHash` (SHA-256, HttpOnly cookie)
- `RolePermission`: module/action matrix with wildcards (`*`, `module:*`)

#### B. Commerce & Orders (8 models)
```
Category ◄── Product ◄── ProductPackage (tiers)
Product ◄── ProductAddon
Product ◄── ProductRequirement
User ◄── Order ◄── OrderItem ◄── Product/Package
Order ◄── ClientService (fulfillment lifecycle)
```
**Key Fields:**
- `Order.briefJson` (flexible onboarding data)
- `ProductPackage.features` / `deliverables` (JSON arrays)
- `ClientService.scheduledAction` / `scheduledActionAt` (automation)

#### C. Billing & Wallet (8 models)
```
Invoice ◄── InvoiceItem
User ◄── BalanceMovement (wallet ledger)
PaymentGateway ◄── PaymentEvent (webhook events)
Coupon (discount rules)
CashVault (internal accounting)
```
**Key Fields:**
- `Invoice.formalization` (STANDARD, VAT_EINVOICE, PROFORMA)
- `PaymentGateway.configEnc` (encrypted credentials)
- `PaymentEvent.metadata` (gateway-specific response)
- `BalanceMovement.reference` (links to Invoice/Order/SmmOrder)

#### D. CRM & Support (8 models)
```
Lead (pipeline)
Department ◄── Ticket ◄── TicketMessage
Department ◄── PredefinedReply
EmailTemplate (transactional/marketing)
Notification (in-app)
KycDocument (identity verification)
GdprRequest (compliance)
KnowledgeBase (public/private)
```
**Key Fields:**
- `Ticket.assignedTo` (staff user)
- `KycDocument.reviewedBy` / `reviewedAt`
- `GdprRequest.completedAt` (audit)

#### E. SMM Panel (3 models)
```
SmmProvider ◄── SmmService ◄── SmmOrder
```
**Key Fields:**
- `SmmProvider.apiKeyEnc` (AES-256-GCM encrypted)
- `SmmService.marginPercent` (platform markup)
- `SmmOrder.externalOrderId` (provider reference)
- `SmmOrder.startCount` / `remains` (progress tracking)

#### F. SEO Suite (14 models)
```
SeoProject ◄── SeoProjectContext
SeoProject ◄── SeoSavedKeyword
SeoProject ◄── SeoRankDomain ◄── SeoRankKeyword
SeoProject ◄── SeoAudit ◄── SeoAuditPage
SeoAudit ◄── SeoAuditIssue
SeoProject ◄── SeoPromptTracker ◄── SeoPromptTopic ◄── SeoTrackedPrompt
SeoPromptTracker ◄── SeoPromptRun ◄── SeoPromptObservation
SeoProject ◄── SeoReport
SeoResultCache (provider response cache)
SeoProviderBudget (rate limiting)
```
**Key Fields:**
- `SeoAudit.renderJs` / `includeLighthouse` (crawler config)
- `SeoRankKeyword.position` / `previousPosition` (delta tracking)
- `SeoPromptObservation.rawResponse` (full LLM output)
- `SeoResultCache.cacheKey` (SHA-256 of request params)

#### G. System Infrastructure (8 models)
```
Integration (3rd party config)
JobQueue (background jobs)
AuditLog (immutable trail)
Setting (key-value config)
Page (CMS)
NavigationItem (menus)
Media (uploads)
Currency (FX rates)
BlogPost (content)
```
**Plus: Update & Backup Infrastructure (4 models)**
```
UpdateRelease ◄── UpdateJob
UpdateProviderConfig
SystemBackup
```

---

### 1.3 Relationship Diagram (Mermaid)

```mermaid
erDiagram
    User ||--o{ OAuthAccount : has
    User ||--o{ Session : owns
    User }|--o{ Role : belongs_to
    Role ||--o{ RolePermission : grants
    User }|--o{ Department : belongs_to
    
    Category ||--o{ Product : contains
    Product ||--o{ ProductPackage : has_tiers
    Product ||--o{ ProductAddon : has_addons
    Product ||--o{ ProductRequirement : requires
    
    User ||--o{ Order : places
    Order ||--o{ OrderItem : contains
    OrderItem }|--|| Product : references
    OrderItem }|--o| ProductPackage : references
    Order ||--o{ ClientService : fulfills
    User ||--o{ ClientService : owns
    
    User ||--o{ Invoice : receives
    Invoice ||--o{ InvoiceItem : details
    Invoice ||--o{ PaymentEvent : tracks
    PaymentGateway ||--o{ PaymentEvent : processes
    
    User ||--o{ BalanceMovement : wallet
    User ||--o{ Lead : assigned
    User ||--o{ Ticket : submits
    Ticket ||--o{ TicketMessage : threads
    
    SmmProvider ||--o{ SmmService : offers
    User ||--o{ SmmOrder : purchases
    SmmService ||--o{ SmmOrder : fulfills
    
    User ||--o{ SeoProject : owns
    SeoProject ||--o{ SeoAudit : runs
    SeoProject ||--o{ SeoRankDomain : tracks
    SeoRankDomain ||--o{ SeoRankKeyword : monitors
    SeoProject ||--o{ SeoPromptTracker : watches
```

---

## 2. Prisma Client Architecture

### 2.1 Dynamic Connection (`src/server/db.ts`)
```typescript
// Singleton with runtime DATABASE_URL switching
export function getPrismaClient(): PrismaClient {
  ensureEnvLoaded(true);
  const currentUrl = process.env.DATABASE_URL;
  
  if (globalForPrisma.prisma && globalForPrisma.activeUrl === currentUrl) {
    return globalForPrisma.prisma;
  }
  
  const client = new PrismaClient({
    ...(currentUrl ? { datasources: { db: { url: currentUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'error', 'warn'] 
      : ['error'],
  });
  
  globalForPrisma.prisma = client;
  globalForPrisma.activeUrl = currentUrl;
  return client;
}

// Transparent proxy — allows `db.user.findUnique()` anywhere
export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = (client as any)[prop];
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
```

### 2.2 Connection Pooling (Production)
```prisma
// prisma/schema.prisma — add to datasource
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
  // For PlanetScale / PgBouncer / ProxySQL:
  // connection_limit = 20
  // pool_timeout = 10
}
```

### 2.3 Middleware (Soft Deletes, Audit)
```typescript
// lib/prisma-middleware.ts
db.$use(async (params, next) => {
  // Soft delete for User, Order, Ticket
  if (params.action === 'delete' && ['User', 'Order', 'Ticket'].includes(params.model)) {
    params.action = 'update';
    params.args.data = { status: 'ARCHIVED', deletedAt: new Date() };
  }
  // Auto-set updatedAt
  if (['create', 'update'].includes(params.action)) {
    params.args.data.updatedAt = new Date();
  }
  return next(params);
});
```

---

## 3. API Architecture — 70+ Routes

### 3.1 Route Organization

| Prefix | Count | Auth | Purpose |
|--------|-------|------|---------|
| `/api/auth/*` | 7 | Public | Login, register, logout, me, 2FA, OAuth |
| `/api/admin/*` | 28 | ADMIN/STAFF | Admin console data & actions |
| `/api/crm/*` | 4 | USER/ADMIN | Tickets, leads, KYC, GDPR |
| `/api/seo/*` | 5 | USER/ADMIN | SEO workspace operations |
| `/api/smm/*` | 3 | USER/ADMIN | SMM panel operations |
| `/api/payments/*` | 4 | USER/ADMIN | Checkout, gateways, webhooks |
| `/api/orders/*` | 3 | USER/ADMIN | Order CRUD |
| `/api/install/*` | 4 | Public (once) | cPanel installer |
| `/api/health/*` | 3 | Public | Liveness, readiness, detailed |
| `/api/copilotkit` | 1 | USER/ADMIN | AI assistant |
| `/api/affiliates` | 1 | USER | Affiliate dashboard |
| `/api/cron/tick` | 1 | Internal | Cron trigger |
| `/api/user/sub-accounts` | 1 | USER | Team management |

---

### 3.2 Admin API — Key Endpoints

#### 3.2.1 Overview (`GET /api/admin/overview`)
```typescript
// Response
interface OverviewResponse {
  ok: true;
  kpis: {
    collectedRevenueCents: number;
    openReceivablesCents: number;
    smmOrdersCount: number;
    agencyWorkspaces: number;
  };
  focusQueues: FocusQueue[];
  health: {
    overallStatus: "OPERATIONAL" | "DEGRADED" | "DOWN";
    seoQuotaUsedPct: number;
    seoApiLatencyMs: number;
    activeGateways: number;
    totalGateways: number;
    smmProvidersOnline: number;
    smmProvidersTotal: number;
  };
  recentOrders: AdminOrder[];
  recentSmmOrders: AdminSmmOrder[];
}
```

#### 3.2.2 Orders (`/api/admin/orders`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/orders` | Paginated, filtered, searchable |
| GET | `/api/admin/orders/[id]` | Full detail with conversations |
| PATCH | `/api/admin/orders/[id]` | Update status, assignee, notes |
| POST | `/api/admin/orders` | Create manual order |
| POST | `/api/admin/orders/[id]/transfer` | Initiate service transfer |
| POST | `/api/admin/orders/[id]/updown` | Request package change |
| GET | `/api/admin/orders/abandoned` | Abandoned checkouts |
| POST | `/api/admin/orders/abandoned/[id]/recover` | Send recovery email |

#### 3.2.3 Products (`/api/admin/products`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/products` | Catalog with tier pricing |
| POST | `/api/admin/products` | Create product + tiers |
| PATCH | `/api/admin/products/[id]` | Update product |
| POST | `/api/admin/products/[id]/clone` | Duplicate as draft |
| PATCH | `/api/admin/products/reorder` | Bulk sortOrder update |
| GET | `/api/admin/products/addons` | Addon library |
| GET | `/api/admin/products/requirements` | Requirement field library |

#### 3.2.4 Billing (`/api/admin/billing`, `/api/admin/billing/invoices`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/billing` | Revenue, receivables, subscriptions |
| GET | `/api/admin/billing/invoices` | Invoice list (filterable) |
| POST | `/api/admin/billing/invoices` | Create manual invoice |
| GET | `/api/admin/billing/invoices/[id]` | Invoice detail + PDF URL |
| POST | `/api/admin/billing/invoices/[id]/formalize` | Generate VAT/Proforma PDF |
| POST | `/api/admin/billing/invoices/[id]/mark-paid` | Manual payment recording |
| GET | `/api/admin/billing/subscriptions` | Stripe subscriptions sync |

#### 3.2.5 SMM (`/api/admin/smm/*`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/smm/providers` | Provider list + health |
| POST | `/api/admin/smm/providers/[id]/sync` | Sync services from PerfectPanel |
| POST | `/api/admin/smm/providers/[id]/balance` | Check/update balance |
| GET | `/api/admin/smm/services` | Service catalog (with margins) |
| PATCH | `/api/admin/smm/services/[id]` | Update margin, status |
| GET | `/api/admin/smm/orders` | Order console |
| POST | `/api/admin/smm/orders/[id]/refund` | Refund + cancel on provider |

#### 3.2.6 Settings (`/api/admin/settings`)
```typescript
// GET /api/admin/settings → all sections
// PATCH /api/admin/settings/general → { name, logo, timezone, ... }
// PATCH /api/admin/settings/billing → { taxEngine, invoiceTemplate, ... }
// PATCH /api/admin/settings/security → { csp, rateLimit, ipAllowlist, ... }
// ... 12 sections total
```

---

### 3.3 Public/Customer API

#### 3.3.1 Auth (`/api/auth/*`)
| Method | Path | Body | Response |
|--------|------|------|----------|
| POST | `/api/auth/register` | `{name, email, password}` | `{user, session}` |
| POST | `/api/auth/login` | `{email, password, totpCode?, rememberMe?}` | `{user, session}` |
| POST | `/api/auth/logout` | — | `{ok: true}` |
| GET | `/api/auth/me` | — | `{user}` |
| POST | `/api/auth/2fa` | `{action: "enable"|"disable"|"verify", code?}` | `{secret?, qrCode?, backupCodes?}` |
| GET | `/api/auth/oauth/[provider]` | — | Redirect to provider |
| GET | `/api/auth/oauth/[provider]/callback` | `code, state` | `{user, session}` |

#### 3.3.2 Orders (`/api/orders`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/orders` | Customer's orders (paginated) |
| POST | `/api/orders` | Create order (from checkout) |
| GET | `/api/orders/[id]` | Order detail |
| GET | `/api/orders/[id]/conversations` | Message thread |
| POST | `/api/orders/[id]/conversations` | Send message |
| GET | `/api/orders/[id]/requirements` | Requirement form |
| POST | `/api/orders/[id]/requirements` | Submit requirements |

#### 3.3.3 Payments (`/api/payments`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/payments/checkout` | Create payment intent (Stripe/PayPal/etc) |
| GET | `/api/payments/gateways` | Available gateways for currency/amount |
| POST | `/api/payments/webhook/[gateway]` | Gateway webhook handler |

#### 3.3.4 SEO (`/api/seo`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/seo/projects` | User's SEO projects |
| POST | `/api/seo/projects` | Create project |
| POST | `/api/seo/research` | Keyword research (DataForSEO) |
| POST | `/api/seo/audit` | Trigger site audit |
| GET | `/api/seo/overview` | Workspace dashboard data |
| POST | `/api/seo/prompts` | Run GEO prompt |
| GET | `/api/seo/mcp/[projectId]` | MCP server endpoint |

#### 3.3.5 SMM (`/api/smm`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/smm/services` | Service catalog (with user pricing) |
| POST | `/api/smm/orders` | Place SMM order |
| GET | `/api/smm/orders` | User's SMM orders |
| POST | `/api/smm/orders/[id]/refresh` | Sync status from provider |

---

### 3.4 Webhook Endpoints

| Gateway | Route | Events Handled |
|---------|-------|----------------|
| Stripe | `/api/payments/webhook/stripe` | `payment_intent.succeeded`, `invoice.paid`, `customer.subscription.*`, `charge.refunded` |
| PayPal | `/api/payments/webhook/paypal` | `PAYMENT.CAPTURE.COMPLETED`, `BILLING.SUBSCRIPTION.*` |
| Razorpay | `/api/payments/webhook/razorpay` | `payment.captured`, `order.paid`, `refund.processed` |
| Wise | `/api/payments/webhook/wise` | `transfer.state_changed` |
| Coinbase | `/api/payments/webhook/coinbase` | `charge:confirmed`, `charge:failed` |
| PerfectPanel | `/api/smm/webhook/perfectpanel` | `order.completed`, `order.partial`, `order.cancelled` |
| DataForSEO | `/api/seo/webhook/dataforseo` | `task_completed` (async tasks) |

**Webhook Security:**
```typescript
// All webhooks verify signature before processing
function verifyWebhook(payload: string, signature: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
```

---

## 4. Integration Hub — Centralized 3rd Party Management

### 4.1 Integration Registry (`Integration` model)
```typescript
// 30+ integrations configured via /admin/integrations
interface Integration {
  category: string;        // "payment", "email", "sms", "seo", "storage", "analytics"
  provider: string;        // "stripe", "sendgrid", "twilio", "dataforseo", "s3", "ga4"
  enabled: boolean;
  configEnc: string;       // AES-256-GCM encrypted JSON
  // Decrypted at runtime only in server actions
}
```

### 4.2 Integration Categories

| Category | Providers | Config Schema |
|----------|-----------|---------------|
| **Payment** | Stripe, PayPal, Razorpay, Wise, Coinbase, Paddle, Adyen, Manual | API keys, webhook URLs, fee rules |
| **Email** | SendGrid, Postmark, Mailgun, SMTP, Resend | API key, domain, templates |
| **SMS** | Twilio, Plivo, Vonage, TextLocal | Account SID, auth token, sender ID |
| **SEO** | DataForSEO, Google Search Console, Google Analytics, Ahrefs, SEMrush | OAuth tokens, API credentials |
| **Storage** | AWS S3, Cloudflare R2, Backblaze B2, Local | Bucket, region, credentials |
| **Analytics** | GA4, Mixpanel, PostHog, Plausible | Measurement ID, API tokens |
| **Chat** | Intercom, Crisp, Tawk.to, Custom | App ID, API keys |
| **Monitoring** | Sentry, Datadog, New Relic, Healthchecks.io | DSN, API keys |

### 4.3 Integration Service Layer (`src/server/integrations/*`)
```typescript
// Each integration exports typed client
export const integrations = {
  email: createEmailClient(config),      // sendEmail(to, template, data)
  sms: createSmsClient(config),          // sendSms(to, body)
  storage: createStorageClient(config),  // upload(key, file), download(key)
  seo: createSeoClient(config),          // keywords(), serps(), backlinks()
  payments: createPaymentClients(config), // stripe, paypal, etc.
};

// Usage in Server Actions
const email = integrations.email();
await email.send('welcome', { to: user.email, data: { name: user.name } });
```

---

## 5. Background Jobs — JobQueue System

### 5.1 JobQueue Model
```prisma
model JobQueue {
  id          BigInt    @id @default(autoincrement())
  queueName   String    // "email", "sms", "seo_crawl", "smm_sync", "billing", "backup"
  payload     Json      // Typed per queue
  status      JobStatus @default(PENDING)
  attempts    Int       @default(0)
  maxAttempts Int       @default(3)
  runAfter    DateTime  @default(now())
  lockedAt    DateTime?
  lastError   String?   @db.Text
  completedAt DateTime?
  createdAt   DateTime  @default(now())
  
  @@index([queueName, status, runAfter])
}
```

### 5.2 Worker (`src/server/queue/worker.ts`)
```typescript
// Polls queues, processes with exponential backoff
async function processQueue(queueName: string) {
  const job = await db.jobQueue.findFirst({
    where: { queueName, status: 'PENDING', runAfter: { lte: new Date() } },
    orderBy: { createdAt: 'asc' },
  });
  
  if (!job) return;
  
  await db.jobQueue.update({ where: { id: job.id }, data: { status: 'RUNNING', lockedAt: new Date() } });
  
  try {
    await handlers[queueName](job.payload);
    await db.jobQueue.update({ where: { id: job.id }, data: { status: 'COMPLETED', completedAt: new Date() } });
  } catch (error) {
    const nextAttempt = job.attempts + 1;
    if (nextAttempt >= job.maxAttempts) {
      await db.jobQueue.update({ where: { id: job.id }, data: { status: 'DEAD', lastError: String(error) } });
    } else {
      const delay = Math.min(1000 * 2 ** nextAttempt, 60000); // Max 1 min
      await db.jobQueue.update({ 
        where: { id: job.id }, 
        data: { status: 'PENDING', attempts: nextAttempt, runAfter: new Date(Date.now() + delay) } 
      });
    }
  }
}
```

### 5.3 Key Queues

| Queue | Payload | Handler | Schedule |
|-------|---------|---------|----------|
| `email` | `{to, template, data, priority}` | `sendEmail()` | Immediate |
| `sms` | `{to, body, provider}` | `sendSms()` | Immediate |
| `seo_crawl` | `{projectId, auditId, config}` | `runSiteAudit()` | On-demand + Cron |
| `seo_rank_check` | `{domainId, keywords[]}` | `checkRankings()` | Daily/Weekly/Monthly |
| `smm_sync` | `{providerId?, orderIds?}` | `syncSmmOrders()` | Every 5 min + Manual |
| `billing_invoice` | `{invoiceId, action: "send"|"remind"|"formalize"}` | `processInvoice()` | On event + Cron |
| `backup` | `{type: "PRE_UPDATE"|"SCHEDULED", label}` | `createBackup()` | Pre-update + Daily 02:00 |
| `update_install` | `{releaseId, backupId}` | `runUpdate()` | Manual trigger |
| `webhook_retry` | `{webhookId, attempt}` | `deliverWebhook()` | Exponential backoff |

---

## 6. Cron System (`/api/cron/tick`)

### 6.1 Cron Entry Point
```typescript
// src/server/cron/tick.ts
export const cronJobs = [
  { name: 'smm_sync', schedule: '*/5 * * * *', handler: () => enqueue('smm_sync', {}) },
  { name: 'seo_rank_daily', schedule: '0 2 * * *', handler: () => enqueueDailyRankChecks() },
  { name: 'seo_rank_weekly', schedule: '0 3 * * 0', handler: () => enqueueWeeklyRankChecks() },
  { name: 'billing_dunning', schedule: '0 9 * * *', handler: () => enqueueDunningEmails() },
  { name: 'invoice_overdue', schedule: '0 10 * * *', handler: () => markOverdueInvoices() },
  { name: 'subscription_renewal', schedule: '0 4 * * *', handler: () => processRenewals() },
  { name: 'backup_daily', schedule: '0 2 * * *', handler: () => enqueue('backup', { type: 'SCHEDULED' }) },
  { name: 'audit_log_cleanup', schedule: '0 3 * * 0', handler: () => cleanupOldAuditLogs() },
  { name: 'cache_warmup', schedule: '*/15 * * * *', handler: () => warmSeoCache() },
  { name: 'health_check', schedule: '*/2 * * * *', handler: () => checkAllIntegrations() },
];

// Triggered by external cron (cPanel, Vercel Cron, GitHub Actions)
// GET /api/cron/tick?secret=CRON_SECRET
```

---

## 7. Security Architecture

### 7.1 Authentication Flow
```
1. User submits credentials → /api/auth/login
2. Verify password (bcrypt, cost=12)
3. Check 2FA if enabled (TOTP, 30s window)
4. Create Session (32-byte token → SHA-256 hash in DB)
5. Set HttpOnly cookie: ws_session=token (Secure, SameSite=Lax, 7-30d)
6. Return user object (no password hash)
```

### 7.2 Authorization (RBAC)
```typescript
// Server-side: requireRole(['ADMIN', 'STAFF'])
// Permission check: hasPermission(userId, 'orders', 'fulfill')
// Admin impersonation: Session.impersonatedByAdminId → audit trail
```

### 7.3 Encryption
| Data | Algorithm | Key Management |
|------|-----------|----------------|
| OAuth tokens | AES-256-GCM | `ENCRYPTION_KEY` (32 bytes, env) |
| Payment gateway secrets | AES-256-GCM | Same key, per-field IV |
| SMM provider API keys | AES-256-GCM | Same key |
| Integration configs | AES-256-GCM | Same key |
| Passwords | bcrypt (cost=12) | — |

### 7.4 Rate Limiting
```typescript
// Edge middleware (middleware.ts) + API route level
const RATE_LIMITS = {
  '/api/auth/login': { window: '15m', max: 10 },
  '/api/auth/register': { window: '1h', max: 5 },
  '/api/payments/checkout': { window: '1m', max: 30 },
  '/api/seo/research': { window: '1m', max: 20 }, // DataForSEO quota
  '/api/smm/orders': { window: '1m', max: 10 },
  'default': { window: '1m', max: 100 },
};
```

---

## 8. Data Migration Strategy

### 8.1 Prisma Migrate (Development)
```bash
npm run db:migrate  # Creates migration files, applies to dev DB
```

### 8.2 Production Deployment
```bash
# 1. Backup (automatic pre-update)
npm run db:backup

# 2. Apply migrations
npx prisma migrate deploy

# 3. Verify
npx prisma db pull --print  # Confirm schema match
```

### 8.3 Seeding (`prisma/seed.ts`)
```typescript
// Idempotent seed for: currencies, default settings, admin user, default roles
async function main() {
  await upsertCurrencies();
  await upsertDefaultSettings();
  await upsertDefaultRoles();
  await upsertAdminUser();
  await upsertPaymentGateways();
  await upsertSeoProviderBudgets();
}
```

---

## 9. Observability

### 9.1 Health Endpoints
| Endpoint | Checks | Response |
|----------|--------|----------|
| `GET /health` | DB, Redis, Disk, Memory | `{status, checks: {db: bool, redis: bool, ...}}` |
| `GET /health/liveness` | Process alive | `200 OK` |
| `GET /health/readiness` | DB + critical integrations | `200` or `503` |

### 9.2 Structured Logging
```typescript
// lib/logger.ts
export const logger = {
  info: (msg: string, meta?: Record<string, unknown>) => 
    console.log(JSON.stringify({ level: 'info', msg, meta, timestamp: new Date().toISOString() })),
  error: (msg: string, error: Error, meta?: Record<string, unknown>) =>
    console.error(JSON.stringify({ level: 'error', msg, error: error.message, stack: error.stack, meta, timestamp: new Date().toISOString() })),
  audit: (action: string, actor: string, target: string, meta: Record<string, unknown>) =>
    console.log(JSON.stringify({ level: 'audit', action, actor, target, meta, timestamp: new Date().toISOString() })),
};
```

### 9.3 Metrics (Prometheus-compatible)
```typescript
// Metrics exposed at /metrics (if enabled)
- http_requests_total{method, path, status}
- http_request_duration_seconds{method, path}
- db_query_duration_seconds{model, action}
- job_queue_depth{queue}
- integration_health{provider}
- seo_api_quota_used{provider}
```

---

## 10. Missing / To Implement

| Component | Priority | Effort |
|-----------|----------|--------|
| **Read Replicas** | High | Medium — Prisma `datasource` config + middleware |
| **Query Optimization** | High | Ongoing — Add indexes, review slow queries |
| **CDC (Change Data Capture)** | Medium | High — Debezium → Kafka for real-time sync |
| **GraphQL API** | Low | High — Nexus/TypeGraphQL for flexible queries |
| **API Versioning** | Medium | Low — `/api/v1/`, `/api/v2/` prefixes |
| **Request Signing** | Medium | Low — HMAC for partner APIs |
| **Data Archival** | Medium | Medium — Partition old orders/audits to cold storage |
| **Multi-Region DB** | Low | High — PlanetScale / Aurora Global |

---

*End of Database & API Architecture — See 06-BUG-REPORT-AND-MISSING-FEATURES.md for gaps and roadmap.*