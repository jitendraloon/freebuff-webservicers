# WebServicers — Data Models & Schema

**Part of:** REA Master Plan (`/docs/REA-MASTER-PLAN/00-master-index.md`)  
**Document:** 03 of 7

---

## Database provider

- Single datasource `db`, provider `mysql`, URL from `env("DATABASE_URL")`.
- Schema files: `prisma/schema.prisma` (canonical) and `prisma/schema.mysql.prisma` (identical copy; used to detect MySQL at boot in `server.js`).
- Generator: `prisma-client-js` with binary targets for native, rhel/debian openssl 1.0/1.1/3.0, linux-musl openssl 3.0 (cPanel-friendly).
- Client instantiated as a singleton in `src/server/db.ts` (`getPrismaClient()`), re-resolved when `DATABASE_URL` changes (post-install). Exported as both `db` (Proxy) and `prisma`.
- All monetary amounts stored as `BigInt` cents; normalized to JSON-safe numbers at the API layer via `toJsonSafe()`.
- ID strategy: `cuid()` for string IDs, `autoincrement()` BigInt for `JobQueue`/`AuditLog`, `uuid()` for update/backup records.

## Enums (23)

| Enum | Values |
|------|--------|
| `UserRole` | USER, ADMIN, STAFF |
| `KycStatus` | NONE, PENDING, VERIFIED, REJECTED |
| `UserStatus` | ACTIVE, SUSPENDED, BANNED |
| `ProductType` | SERVICE, DIGITAL, SMM |
| `ProductStatus` | ACTIVE, DRAFT, ARCHIVED |
| `PackageTier` | STANDARD, GROWTH, ENTERPRISE |
| `BillingCycle` | MONTHLY, QUARTERLY, ANNUALLY, ONCE |
| `RequirementFieldType` | TEXT, TEXTAREA, SELECT, FILE, URL, EMAIL, PHONE |
| `OrderStatus` | PENDING, IN_PROGRESS, COMPLETED, CANCELLED, REFUNDED |
| `ServiceStatus` | PENDING, ACTIVE, SUSPENDED, EXPIRED, CANCELLED |
| `InvoiceStatus` | DRAFT, UNPAID, PAID, OVERDUE, CANCELLED, REFUNDED |
| `MovementType` | CREDIT, DEBIT |
| `PaymentEventStatus` | INITIATED, SUCCESS, FAILED, REFUNDED |
| `CouponType` | PERCENT, FIXED |
| `CashVaultType` | INCOME, EXPENSE, TRANSFER |
| `LeadStatus` | NEW, CONTACTED, QUALIFIED, CONVERTED, LOST |
| `TicketStatus` | OPEN, AWAITING_REPLY, IN_PROGRESS, RESOLVED, CLOSED |
| `TicketPriority` | LOW, MEDIUM, HIGH, URGENT |
| `SenderType` | USER, ADMIN, SYSTEM |
| `KycDocStatus` | PENDING, APPROVED, REJECTED |
| `GdprType` | EXPORT, DELETE |
| `GdprStatus` | PENDING, PROCESSING, COMPLETED |
| `ActiveStatus` | ACTIVE, INACTIVE |
| `SmmOrderStatus` | PENDING, IN_PROGRESS, COMPLETED, PARTIAL, CANCELLED, REFUNDED |
| `DeviceType` | DESKTOP, MOBILE |
| `CheckSchedule` | DAILY, WEEKLY, MONTHLY |
| `AuditStatus` | PENDING, RUNNING, COMPLETED, FAILED |
| `IssueSeverity` | ERROR, WARNING, INFO |
| `PromptFrequency` | DAILY, WEEKLY, BIWEEKLY, MONTHLY |
| `JobStatus` | PENDING, RUNNING, COMPLETED, FAILED, DEAD |
| `ActorType` | USER, ADMIN, SYSTEM, COPILOT |

## Models (32) — grouped A–G + infrastructure

### A. Identity, Auth & RBAC

**User** (`users`)
- `id` cuid @id, `name`, `email` @unique, `passwordHash`?, `role` UserRole @default(USER), `roleGroupId`?, `departmentId`?,
- `trustScore` Int @default(0), `supportPin`?, `kycStatus` KycStatus @default(NONE),
- `twoFactorSecret`?, `twoFactorEnabled` Boolean @default(false), `status` UserStatus @default(ACTIVE),
- `emailVerifiedAt`?, `lastLoginAt`?, `createdAt`, `updatedAt`
- Relations: roleGroup (Role), department (Department), oauthAccounts, sessions ("UserSessions"), impersonatedSessions ("ImpersonatedByAdmin"), orders, assignedOrders, clientServices, invoices, balanceMovements, assignedLeads, tickets ("UserTickets"), assignedTickets ("TicketAssignee"), ticketMessages, notifications, kycDocuments ("UserKycDocuments"), reviewedKycDocuments ("KycReviewer"), gdprRequests, smmOrders, seoProjects, seoReports, mediaUploads, blogPosts
- Indexes: `roleGroupId`, `departmentId`

**OAuthAccount** (`oauth_accounts`)
- `id` cuid, `userId`, `provider`, `providerAccountId`, `accessTokenEnc`? @db.Text, `refreshTokenEnc`? @db.Text, `expiresAt`?
- Unique `[provider, providerAccountId]`; index `userId`; cascade delete on user

**Session** (`sessions`)
- `id` cuid, `userId`, `tokenHash` @unique (SHA-256 of raw token), `ipAddress`?, `userAgent`? @db.Text, `impersonatedByAdminId`?,
- `expiresAt`, `createdAt`
- Relations: user (cascade), impersonatedByAdmin (set null); indexes `userId`, `impersonatedByAdminId`

**Role** (`roles`)
- `id` cuid, `name` @unique, `description`?, `permissions` Json?, `createdAt`, `updatedAt`
- Relations: users, rolePermissions

**RolePermission** (`role_permissions`)
- `id` cuid, `roleId`, `module`, `action`
- Unique `[roleId, module, action]`; index `roleId`; cascade delete

### B. Products, Orders & Service Lifecycle

**Category** (`categories`) — hierarchical (parent/children), `slug` @unique, `sortOrder`

**Product** (`products`)
- `id`, `categoryId`?, `name`, `slug` @unique, `type` ProductType @default(SERVICE), `description`? @db.Text, `shortDescription`?,
- `imageUrl`?, `status` ProductStatus @default(DRAFT), `featured` @default(false), `sortOrder`
- Relations: category, packages, addons, requirements, orderItems, clientServices

**ProductPackage** (`product_packages`)
- `id`, `productId`, `tier` PackageTier @default(STANDARD), `name`, `priceCents` BigInt, `currency` @default("USD"),
- `billingCycle` BillingCycle @default(MONTHLY), `features` Json?, `deliverables` Json?, `setupFeeCents` @default(0), `isPopular`, `sortOrder`
- Cascade delete on product

**ProductAddon** (`product_addons`) — `productId`, `name`, `description`? @db.Text, `priceCents` BigInt, `currency`

**ProductRequirement** (`product_requirements`)
- `productId`, `fieldType` RequirementFieldType, `label`, `placeholder`?, `required` @default(false), `options` Json?, `sortOrder`

**Order** (`orders`)
- `id` cuid, `reference` String @unique, `userId`, `status` OrderStatus @default(PENDING), `totalCents` BigInt,
- `currency` @default("USD"), `briefJson` Json?, `notes`? @db.Text, `assignedTo`?, `createdAt`, `updatedAt`
- Relations: user (cascade), assignee (set null), items, clientServices, invoices; indexes `userId`, `assignedTo`

**OrderItem** (`order_items`)
- `orderId`, `productId`, `packageId`?,
- `quantity` @default(1), `unitPriceCents` BigInt, `addonIds` Json?
- product: Restrict delete; package: set null; indexes `orderId`, `productId`, `packageId`

**ClientService** (`client_services`)
- `orderId`, `userId`, `productId`, `packageId`?,
- `cycle` BillingCycle, `status` ServiceStatus @default(PENDING), `activatedAt`?,
- `nextDueAt`?,
- `scheduledAction`?, `scheduledActionAt`?,
- `cancellationReason`? @db.Text
- product: Restrict delete; indexes `orderId`, `userId`, `productId`, `packageId`

### C. Billing, Wallet & Multi-Currency

**Invoice** (`invoices`)
- `id`, `invoiceNumber` @unique, `userId`, `orderId`?,
- `subtotalCents` BigInt, `taxCents` @default(0), `discountCents` @default(0), `totalCents` BigInt,
- `currency` @default("USD"), `status` InvoiceStatus @default(UNPAID),
- `paidAt`?, `dueAt`?, `formalization`?
- indexes `userId`, `orderId`

**InvoiceItem** (`invoice_items`) — `invoiceId`, `description`, `amountCents` BigInt, `quantity` @default(1)

**BalanceMovement** (`balance_movements`)
- `userId`, `type` MovementType, `amountCents` BigInt, `currency` @default("USD"), `reference`?, `description`?; index `userId`

**PaymentGateway** (`payment_gateways`)
- `id`, `slug` @unique, `name`, `isBuiltin` @default(true), `modulePath`?,
- `enabled` @default(false), `commissionRateBps` @default(0), `providerFeeBps` @default(0),
- `minAmountCents` @default(0), `maxAmountCents` @default(0), `acceptedCountries` Json?,
- `configEnc`? @db.Text, `sortOrder` @default(0)
- Relation: paymentEvents

**PaymentEvent** (`payment_events`)
- `gatewaySlug` (→ `PaymentGateway.slug`), `gatewayEventId`?,
- `invoiceId`?,
- `amountCents` BigInt, `currency` @default("USD"), `status` PaymentEventStatus @default(INITIATED), `metadata` Json?

**Coupon** (`coupons`)
- `code` @unique, `type` CouponType, `value` Float, `maxUses`?, `usedCount` @default(0),
- `minOrderCents` @default(0), `applicableProductIds` Json?, `expiresAt`?,
- `enabled` @default(true)

**CashVault** (`cash_vault`)
- `reference`?,
- `amountCents` BigInt, `currency` @default("USD"), `type` CashVaultType, `notes`? @db.Text

### D. CRM, Support & Communications

**Lead** (`leads`)
- `name`, `email`?, `phone`?, `source`?,
- `status` LeadStatus @default(NEW), `assignedTo`?,
- `notes`? @db.Text; index `assignedTo`; assignee → User (set null)

**Department** (`departments`)
- `name` @unique, `description`?; relations: users, tickets, predefinedReplies

**Ticket** (`tickets`)
- `ticketNumber` @unique, `userId`, `departmentId`?,
- `subject`, `body` @db.Text, `status` TicketStatus @default(OPEN), `priority` TicketPriority @default(MEDIUM), `assignedTo`?
- Relations: user (cascade), department (set null), assignee (set null), messages; indexes `userId`, `departmentId`, `assignedTo`

**TicketMessage** (`ticket_messages`)
- `ticketId`, `senderId`?,
- `senderType` SenderType, `body` @db.Text, `attachments` Json?
- indexes `ticketId`, `senderId`

**PredefinedReply** (`predefined_replies`)
- `name`, `body` @db.Text, `departmentId`?; index `departmentId`

**EmailTemplate** (`email_templates`)
- `slug` @unique, `subject`, `bodyHtml` @db.Text, `variables` Json?

**Notification** (`notifications`)
- `userId`, `type`, `title`, `body` @db.Text, `href`?,
- `read` @default(false), `readAt`?; index `userId`

**KycDocument** (`kyc_documents`)
- `userId`, `documentType`, `filePath`,
- `status` KycDocStatus @default(PENDING), `reviewedBy`?,
- `reviewedAt`?, `rejectionReason`? @db.Text; indexes `userId`, `reviewedBy`

**GdprRequest** (`gdpr_requests`)
- `userId`, `type` GdprType, `status` GdprStatus @default(PENDING), `completedAt`?; index `userId`

**KnowledgeBase** (`knowledge_base`)
- `category`, `title`, `slug` @unique, `bodyHtml` @db.Text, `published` @default(false), `sortOrder`

### E. SMM Panel

**SmmProvider** (`smm_providers`)
- `name`, `apiUrl`, `apiKeyEnc` @db.Text,
- `balanceUsd` Float @default(0), `status` ActiveStatus @default(ACTIVE), `lastSyncedAt`?
- Relation: services

**SmmService** (`smm_services`)
- `providerId`, `externalId`, `name`, `category`,
- `ratePerThousand` Float, `minQty` Int, `maxQty` Int, `marginPercent` Float @default(0),
- `status` ActiveStatus @default(ACTIVE)
- Unique `[providerId, externalId]`; index `providerId`; cascade delete on provider

**SmmOrder** (`smm_orders`)
- `userId`, `serviceId`, `externalOrderId`?,
- `link`, `quantity`, `chargeCents` BigInt, `currency` @default("USD"),
- `status` SmmOrderStatus @default(PENDING), `startCount`?,
- `remains`?
- indexes `userId`, `serviceId`; service: Restrict delete

### F. SEO Suite

**SeoProject** (`seo_projects`)
- `userId`, `name`, `domain`, `brandName`?,
- `locationCode` @default("us"), `languageCode` @default("en")
- Relations: context (1:1), savedKeywords, rankDomains, audits, promptTrackers, reports; index `userId`

**SeoProjectContext** (`seo_project_context`)
- `projectId` @unique, `businessOverview`? @db.Text, `currentGoal`?,
- `positioning`? @db.Text, `competitors` Json?, `keyPages` Json?, `updatedAt`
- Cascade delete on project

**SeoSavedKeyword** (`seo_saved_keywords`)
- `projectId`, `keyword`, `volume`?,
- `cpc` Float?, `difficulty` Int?, `intent`?,
- `tags` Json?; index `projectId`

**SeoRankDomain** (`seo_rank_domains`)
- `projectId`, `domain`, `locationCode` @default("us"), `device` DeviceType @default(DESKTOP),
- `schedule` CheckSchedule @default(DAILY), `nextCheckAt`?; index `projectId`; relation: keywords

**SeoRankKeyword** (`seo_rank_keywords`)
- `domainId`, `keyword`, `position`?,
- `previousPosition`?,
- `url`?,
- `volume`?,
- `kd` Int?, `lastCheckedAt`?; index `domainId`

**SeoAudit** (`seo_audits`)
- `projectId`, `targetUrl`, `status` AuditStatus @default(PENDING),
- `maxPages` @default(100), `pagesCrawled` @default(0), `issuesFound` @default(0),
- `avgResponseMs`?,
- `renderJs` @default(false), `includeLighthouse` @default(false)
- Relations: pages, issues; index `projectId`

**SeoAuditPage** (`seo_audit_pages`)
- `auditId`, `url`, `statusCode`?,
- `title`?,
- `h1`?,
- `wordCount`?,
- `imageCount`?,
- `speedMs`?; index `auditId`

**SeoAuditIssue** (`seo_audit_issues`)
- `auditId`, `issueType`,
- `severity` IssueSeverity @default(WARNING), `pagesAffectedCount` @default(0), `affectedUrls` Json?; index `auditId`

**SeoPromptTracker** (`seo_prompt_trackers`)
- `projectId`, `frequency` PromptFrequency @default(WEEKLY), `engines` Json?, `nextRunAt`?; index `projectId`
- Relations: topics, runs

**SeoPromptTopic** (`seo_prompt_topics`)
- `trackerId`, `name`; index `trackerId`; relation: prompts

**SeoTrackedPrompt** (`seo_tracked_prompts`)
- `topicId`, `queryText` @db.Text, `isBranded` @default(false); index `topicId`; relation: observations

**SeoPromptRun** (`seo_prompt_runs`)
- `trackerId`, `executedAt`, `costUsd` Float @default(0); index `trackerId`; relation: observations

**SeoPromptObservation** (`seo_prompt_observations`)
- `runId`, `promptId`, `engine`,
- `brandMentioned` @default(false), `competitorsNamed` Json?,
- `citedUrls` Json?, `rawResponse`? @db.LongText
- indexes `runId`, `promptId`

**SeoReport** (`seo_reports`)
- `projectId`, `title`, `contentMd` @db.LongText, `generatedBy`?; indexes `projectId`, `generatedBy`; generator → User (set null)

**SeoResultCache** (`seo_result_cache`)
- `cacheKey` String @id @db.Char(64), `provider`, `responseJson` @db.LongText,
- `costUsd` @default(0), `expiresAt`

**SeoProviderBudget** (`seo_provider_budgets`)
- `provider` @id, `dailyCapUsd` @default(10), `monthlyCapUsd` @default(200),
- `spentTodayUsd` @default(0), `spentMonthUsd` @default(0), `lastResetAt`

### G. System Infrastructure

**Integration** (`integrations`)
- `category`, `provider`, `enabled` @default(false), `configEnc`? @db.Text
- Unique `[category, provider]`

**JobQueue** (`job_queue`)
- `id` BigInt @id @default(autoincrement()), `queueName`, `payload` Json,
- `status` JobStatus @default(PENDING), `attempts` @default(0), `maxAttempts` @default(3),
- `runAfter` @default(now()), `lockedAt`?,
- `lastError`? @db.Text, `completedAt`?; index `[queueName, status, runAfter]`

**AuditLog** (`audit_logs`)
- `id` BigInt @id @default(autoincrement()), `actorType` ActorType, `actorId`?,
- `action`, `targetType`?,
- `targetId`?,
- `metadata` Json?,
- `ip`?,
- `userAgent`? @db.Text; indexes `[actorType, actorId]`, `[targetType, targetId]`

**Setting** (`settings`)
- `key` @id, `value` Json, `updatedAt`

**Page** (`pages`)
- `slug` @unique, `title`, `bodyHtml` @db.LongText, `seoTitle`?,
- `seoDescription`?,
- `published` @default(false)

**NavigationItem** (`navigation_items`) — hierarchical menu; `menuId`, `label`, `url`, `parentId`?,
- `target` @default("_self"), `sortOrder`; indexes `menuId`, `parentId`

**Media** (`media`)
- `filename`, `path`, `mimeType`, `sizeBytes` BigInt, `driver` @default("local"),
- `uploadedBy`?,
- `altText`?; index `uploadedBy`; uploader → User (set null)

**Currency** (`currencies`)
- `code` String @id @db.Char(3), `symbol`, `name`, `exchangeRateToUsd` @default(1), `enabled` @default(true)

**BlogPost** (`blog_posts`)
- `slug` @unique, `title`, `excerpt`? @db.Text, `bodyHtml` @db.LongText,
- `category`?,
- `authorId`?,
- `featuredImage`?,
- `published` @default(false), `publishedAt`?; index `authorId`

### Infrastructure (platform updates & backups)

**UpdateRelease** (`update_releases`)
- `id` String @id @default(uuid()), `version` @unique, `channel` @default("stable"),
- `manifestJson` @db.LongText, `packageUrl` @db.Text, `packageChecksum` @db.VarChar(64),
- `signature` @db.Text, `changelog`? @db.LongText,
- `minAppVersion`?,
- `minNodeVersion`?,
- `hasDatabaseMigration` @default(false), `isSecurityPatch` @default(false),
- `releasedAt`; index `channel`; relation: jobs

**UpdateJob** (`update_jobs`)
- `id` @default(uuid()), `targetVersion`, `previousVersion`, `status` @default("PENDING"),
- `progressPercent` @default(0), `currentStep`?,
- `errorMessage`? @db.Text, `errorDetails`? @db.LongText, `logsJson`? @db.LongText,
- `backupId`?,
- `releaseId`?,
- `initiatedBy`?,
- `startedAt`, `completedAt`?,
- `heartbeatAt`; indexes `status`, `targetVersion`; relation: release (set null)

**UpdateProviderConfig** (`update_provider_configs`)
- `id` @default(uuid()), `providerType`, `name`, `enabled` @default(true),
- `priority` @default(1), `configEnc`? @db.Text,
- `lastCheckedAt`?,
- `lastStatus`?,
- `lastError`? @db.Text; index `[enabled, priority]`

**SystemBackup** (`system_backups`)
- `id` @default(uuid()), `label`, `type` @default("PRE_UPDATE"), `version`,
- `databaseFile`? @db.Text, `storageArchive`? @db.Text, `manifestJson`? @db.LongText,
- `checksum`?,
- `sizeBytes`? BigInt,
- `storageTarget` @default("LOCAL"), `status` @default("VERIFIED"); indexes `status`, `type`

## Seed data (`prisma/seed.ts`)

Run via `npm run db:seed` (`npx tsx prisma/seed.ts`). Idempotent upserts.

**Roles** (with `RolePermission` entries):
- Super Admin — `{ module: "*", action: "*" }`
- Support Agent — tickets `*`, orders `read`, customers `read`, kb `*`
- SEO Specialist — seo `*`, reports `*`
- Billing Manager — billing `*`, payments `*`, coupons `*`

**Users:**
- `admin@webservicers.com` — System Administrator, role ADMIN, password `Admin@123456`, roleGroup = Super Admin, emailVerified
- `client@webservicers.com` — Demo Customer, role USER, password `Client@123456`, emailVerified

**Catalog categories:** Presence (sort 1), Promote (sort 2), Analytics (sort 3)
- Products seeded from `src/data/services.ts` (`SERVICES`, 16 items). SMM type for `social-media-marketing`, else SERVICE.
- 3 tiers per product (Standard/Growth/Enterprise), priceCents from `priceUsd * 100`, billingCycle MONTHLY, `isPopular` from `tier.popular`.

**Payment gateways** (all `isBuiltin: true`):
- wallet (enabled), stripe (disabled), paypal (disabled), razorpay (disabled), payu (disabled), cashfree (disabled), coinpayments (disabled), bank_manual (enabled)

**Currencies:** USD (1.00), EUR (0.92), GBP (0.79), INR (84), AUD (1.52), CAD (1.38), CNY (7.25) — all enabled

**Integrations** (category/provider, only `storage/local` enabled):
- mail: smtp, sendgrid, mailgun, ses, mailchimp_transactional (all disabled)
- sms: twilio, vonage (disabled)
- storage: local (enabled), ftp, r2, s3 (disabled)
- captcha: recaptcha, turnstile, hcaptcha (disabled)
- ai: gemini, openai, anthropic, grok, mistral, llama (disabled)
- seo: seranking, dataforseo, mangools, serper, semrush, ahrefs (disabled)

## Key relationships & access notes

- `User.role` (USER/ADMIN/STAFF) is distinct from `Role`/`RolePermission` RBAC; `hasPermission()` treats ADMIN as all-permissions and otherwise checks `roleGroupId → RolePermission` with `*` wildcards.
- `Session.tokenHash` is SHA-256 of the raw `ws_session` cookie value; raw token never stored.
- Price fields (`priceCents`, `unitPriceCents`, `totalCents`, etc.) are `BigInt`; the API layer converts via `toJsonSafe()`, which falls back to `.toString()` for values exceeding `Number.MAX_SAFE_INTEGER`.
- `Order.reference` and `Invoice.invoiceNumber` are `@unique` and generated server-side (`ORD-` / `INV-` prefixes + timestamp + random).
- `SmmOrder` is deducted from the USD `BalanceMovement` wallet at placement and enqueues a `smm_dispatch` JobQueue job.

---

*Next document: `04-auth-sessions-rbac.md`.*