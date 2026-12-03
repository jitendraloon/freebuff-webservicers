# USER DASHBOARD SPEC — Customer Portal & SEO Workspace
**Version:** 1.0 | **Route Group:** `(portal)` | **Base:** `http://localhost:3000/dashboard`

---

## 1. Route Map — Portal Pages

| Route | File | Purpose | Data Source |
|-------|------|---------|-------------|
| `/dashboard` | `page.tsx` | Dashboard home — KPIs, shortcuts, recent orders, SEO insight | `/api/portal/overview` |
| `/dashboard/orders` | `orders/page.tsx` | Order list — filterable, paginated | `/api/orders` |
| `/dashboard/orders/[id]` | `orders/[id]/page.tsx` | Order detail — timeline, deliverables, brief, chat | `/api/orders/[id]` |
| `/dashboard/orders/create` | `orders/create/page.tsx` | New service order wizard | `placeServiceOrder` action |
| `/dashboard/orders/new` | `orders/new/page.tsx` | Quick order from template | — |
| `/dashboard/invoices` | `invoices/page.tsx` | Invoice list — status, pay, download PDF | `/api/invoices` |
| `/dashboard/invoices/[id]` | `invoices/[id]/page.tsx` | Invoice detail — line items, payment history | `/api/invoices/[id]` |
| `/dashboard/billing` | `billing/page.tsx` | Billing overview — payment methods, history | `/api/billing` |
| `/dashboard/billing/[id]` | `billing/[id]/page.tsx` | Payment detail | — |
| `/dashboard/balance` | `balance/page.tsx` | Wallet — balance, add funds, ledger | `/api/wallet` |
| `/dashboard/funds` | `funds/page.tsx` | Add funds — gateway selection, amount | `addFunds` action |
| `/dashboard/topup` | `topup/page.tsx` | Quick top-up widget | — |
| `/dashboard/wallet` | `wallet/page.tsx` | Wallet settings — auto-topup, default gateway | — |
| `/dashboard/services` | `services/page.tsx` | Active services — status, renew, upgrade | `/api/services` |
| `/dashboard/plans` | `plans/page.tsx` | Browse plans — compare, order | `/api/products` |
| `/dashboard/pricing` | `pricing/page.tsx` | Pricing calculator — custom quotes | — |
| `/dashboard/affiliate` | `affiliate/page.tsx` | Affiliate dashboard — referrals, commissions | `/api/affiliates` |
| `/dashboard/integrations` | `integrations/page.tsx` | Connected accounts — GSC, GA4, Meta, SSO | `/api/integrations` |
| `/dashboard/account` | `account/page.tsx` | Profile — name, email, company, timezone | `/api/auth/me` |
| `/dashboard/profile` | `profile/page.tsx` | Extended profile — avatar, bio, preferences | — |
| `/dashboard/security` | `security/page.tsx` | 2FA, password, sessions, support PIN | `/api/auth/2fa`, `/api/auth/password` |
| `/dashboard/2fa` | `2fa/page.tsx` | 2FA setup — QR code, backup codes | `/api/auth/2fa` |
| `/dashboard/settings` | `settings/page.tsx` | Notifications, language, timezone, theme | — |
| `/dashboard/sub-accounts` | `sub-accounts/page.tsx` | Team members — invite, roles, access | `/api/user/sub-accounts` |
| `/dashboard/team` | `team/page.tsx` | Team collaboration — shared workspaces | — |

---

## 2. Support & Tickets

| Route | File | Purpose |
|-------|------|---------|
| `/dashboard/support` | `support/page.tsx` | Support home — tickets, KB, contact |
| `/dashboard/tickets` | `tickets/page.tsx` | Ticket list — filter, search, create | `/api/crm/tickets` |
| `/dashboard/tickets/[id]` | `tickets/[id]/page.tsx` | Ticket thread — messages, attachments | `/api/crm/tickets/[id]` |

---

## 3. SMM Panel — `/dashboard/smm/*`

| Route | File | Purpose |
|-------|------|---------|
| `/dashboard/smm` | `smm/page.tsx` | SMM home — balance, services, recent orders | `/api/smm/services` |
| `/dashboard/smm/new-order` | `smm/new-order/page.tsx` | Create SMM order — service picker, quantity, link | `placeSmmOrder` action |
| `/dashboard/smm/orders` | `smm/orders/page.tsx` | Order history — status, tracking | `/api/smm/orders` |
| `/dashboard/smm/orders/[id]` | `smm/orders/[id]/page.tsx` | Order detail — progress, refill, cancel | `/api/smm/orders/[id]` |

---

## 4. SEO Suite Workspace — `/dashboard/seo/workspace/*`

> **Architecture:** Modular workspace with 25+ tools, all backend-connected via `/api/seo/*` + DataForSEO MCP

| Route | File | Tool | API Endpoint |
|-------|------|------|--------------|
| `/dashboard/seo/workspace/dashboard` | `workspace/dashboard/page.tsx` | Overview — traffic, keywords, health, AI visibility | `/api/seo/overview` |
| `/dashboard/seo/workspace/keyword-research` | `workspace/keyword-research/page.tsx` | Keyword explorer — volume, KD, CPC, SERP features | `/api/seo/research` |
| `/dashboard/seo/workspace/rank-tracking` | `workspace/rank-tracking/page.tsx` | Rank tracker — daily/weekly, locations, devices | `/api/seo/ranks` |
| `/dashboard/seo/workspace/site-audit` | `workspace/site-audit/page.tsx` | Technical audit — CWV, schema, indexation, JS | `/api/seo/audit` |
| `/dashboard/seo/workspace/backlinks` | `workspace/backlinks/page.tsx` | Backlink profile — referring domains, anchors, toxicity | `/api/seo/backlinks` |
| `/dashboard/seo/workspace/competitors` | `workspace/competitors/page.tsx` | Competitor gap — keywords, traffic, content | `/api/seo/competitors` |
| `/dashboard/seo/workspace/domain-overview` | `workspace/domain-overview/page.tsx` | Domain authority, organic traffic, top pages | `/api/seo/domain` |
| `/dashboard/seo/workspace/ai-visibility` | `workspace/ai-visibility/page.tsx` | GEO — brand mentions in ChatGPT, Claude, Gemini, Perplexity | `/api/seo/ai-visibility` |
| `/dashboard/seo/workspace/prompt-research` | `workspace/prompt-research/page.tsx` | Prompt testing — multi-LLM, citation tracking | `/api/seo/prompts` |
| `/dashboard/seo/workspace/prompt-tracking` | `workspace/prompt-tracking/page.tsx` | Scheduled prompt runs — history, trends | `/api/seo/prompt-tracking` |
| `/dashboard/seo/workspace/prompt-explorer` | `workspace/prompt-explorer/page.tsx` | Prompt library — templates, variables, sharing | — |
| `/dashboard/seo/workspace/local-seo` | `workspace/local-seo/page.tsx` | Local SEO — GBP, citations, grid rank, reviews | `/api/seo/local` |
| `/dashboard/seo/workspace/gsc` | `workspace/gsc/page.tsx` | Search Console — queries, clicks, impressions, CTR | `/api/seo/gsc` |
| `/dashboard/seo/workspace/gsc-insights` | `workspace/gsc-insights/page.tsx` | GSC insights — opportunities, issues, coverage | `/api/seo/gsc-insights` |
| `/dashboard/seo/workspace/on-page` | `workspace/on-page/page.tsx` | On-page SEO — meta, headings, content score | `/api/seo/on-page` |
| `/dashboard/seo/workspace/schema` | `workspace/schema/page.tsx` | Schema markup — validator, generator, templates | `/api/seo/schema` |
| `/dashboard/seo/workspace/meta-studio` | `workspace/meta-studio/page.tsx` | Meta tags — bulk editor, preview, templates | — |
| `/dashboard/seo/workspace/serp` | `workspace/serp/page.tsx` | SERP features — tracking, pixel rank, screenshots | `/api/seo/serp` |
| `/dashboard/seo/workspace/rankings` | `workspace/rankings/page.tsx` | Historical rankings — charts, annotations | `/api/seo/rankings` |
| `/dashboard/seo/workspace/ranks` | `workspace/ranks/page.tsx` | Rank distribution — top 3, 10, 20, 100 | — |
| `/dashboard/seo/workspace/citations` | `workspace/citations/page.tsx` | Citation audit — NAP consistency, directories | `/api/seo/citations` |
| `/dashboard/seo/workspace/context` | `workspace/context/page.tsx` | Project context — brand, competitors, goals | `/api/seo/context` |
| `/dashboard/seo/workspace/briefs` | `workspace/briefs/page.tsx` | Content briefs — AI-generated, SEO-optimized | `/api/seo/briefs` |
| `/dashboard/seo/workspace/writer` | `workspace/writer/page.tsx` | SEO writer — outline, draft, optimize, publish | `/api/seo/writer` |
| `/dashboard/seo/workspace/agent` | `workspace/agent/page.tsx` | SEO Copilot — autonomous tasks, MCP tools | `/api/seo/mcp` |
| `/dashboard/seo/workspace/agent-setup` | `workspace/agent-setup/page.tsx` | Agent config — skills, permissions, schedule | — |
| `/dashboard/seo/workspace/reports` | `workspace/reports/page.tsx` | Reports — scheduled, white-label, PDF export | `/api/seo/reports` |
| `/dashboard/seo/workspace/saved-keywords` | `workspace/saved-keywords/page.tsx` | Keyword lists — tags, filters, export | `/api/seo/keywords` |
| `/dashboard/seo/workspace/settings` | `workspace/settings/page.tsx` | Workspace config — limits, integrations, team | `/api/seo/settings` |

---

## 5. Dashboard Home (`/dashboard`) — Component Spec

### 5.1 Data Flow
```tsx
// Server Component fetches overview
const overview = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/portal/overview`, {
  headers: { Cookie: request.headers.get('cookie') },
  cache: 'no-store',
}).then(r => r.json());

// Client component for interactivity
<DashboardClient initialData={overview} />
```

### 5.2 Layout Sections

```tsx
<div className="space-y-6">
  <PageHeader
    title="Dashboard"
    subtitle="Overview of your active services, orders, wallet balance, and workspace metrics."
    actions={<DashboardActions />}
  />

  {/* Welcome Banner — dynamic from user profile */}
  <WelcomeBanner profile={data.profile} />

  {/* 4 KPI Cards — live data */}
  <KPIGrid
    activeServices={data.activeServicesCount}
    openOrders={data.openOrdersCount}
    walletBalance={data.walletBalanceCents}
    unreadTickets={data.unreadTicketsCount}
  />

  {/* Workspace Shortcuts + SEO Insight Card */}
  <div className="grid lg:grid-cols-3 gap-5">
    <WorkspaceShortcuts />
    <SEOInsightCard project={data.seoProject} />
  </div>

  {/* Recent Orders Table + Usage Metrics */}
  <div className="grid lg:grid-cols-3 gap-5">
    <RecentOrdersTable orders={data.recentOrders} />
    <UsageMetricsCard
      seoCredits={data.seoCredits}
      trackedKeywords={data.trackedKeywords}
      aiPrompts={data.aiPrompts}
      smmCampaigns={data.activeSmmCampaigns}
      unpaidInvoices={data.unpaidInvoices}
    />
  </div>
</div>
```

### 5.3 WelcomeBanner — Spec
```tsx
interface WelcomeBannerProps {
  profile: { name: string; company: string };
}
```
- Greeting: "Welcome back, {firstName}"
- Company badge: "Workspace Active · {company}"
- Quick actions: "Launch SMM Order", "Open SEO Suite"
- Gradient card: `bg-gradient-to-r from-[var(--accent)]/70 via-[var(--card)] to-[var(--insight-surface)]/70`

### 5.4 SEOInsightCard — Spec
```tsx
interface SEOInsightCardProps {
  project: {
    name: string;
    domain: string;
    healthScore: number;
    aiVisibilityScore: number;
    top3Ranks: number;
    aiCitationRate: number;
    lastCrawl: string;
  };
}
```
- Visual: Health score badge, AI visibility % (insight variant)
- Metrics grid: Top 3 Ranks, AI Citations
- CTA: "Inspect" → `/dashboard/seo/workspace/dashboard`
- **No mock data** — all from `/api/seo/overview`

---

## 6. Order Management

### 6.1 Order List (`/dashboard/orders`)
- **DataTable** with columns: Reference, Service & Tier, Status, Amount, Date
- **Filters**: Status (multi-select), Date range, Service category
- **Actions**: View, Download Invoice, Reorder, Contact Support
- **Pagination**: Server-side, 20/page, URL-synced

### 6.2 Order Detail (`/dashboard/orders/[id]`)
```tsx
interface PortalOrder {
  id: string;
  reference: string;
  serviceName: string;
  serviceSlug: string;
  tierName: "Standard" | "Growth" | "Enterprise";
  billingCycle: "MONTHLY" | "QUARTERLY" | "ANNUALLY" | "ONCE";
  status: OrderStatus;
  totalCents: number;
  currency: string;
  invoiceId: string;
  createdAt: string;
  updatedAt: string;
  brief: Record<string, string>;
  notes: string;
  deliverables: PortalDeliverable[];
  timeline: PortalOrderTimelineStep[];
}
```

**Sections:**
1. **Header**: Reference, status badge, service, tier, amount
2. **Timeline**: 4 steps (Placed → Brief Verified → In Progress → Completed)
3. **Brief**: Key-value pairs (domain, goals, competitors, etc.)
4. **Deliverables**: Cards with type icon (REPORT/FIGMA/DOCUMENT/LINK), download
5. **Conversation**: Threaded messages (client ↔ admin), real-time via SSE
6. **Actions**: Request revision, download all, contact specialist

---

## 7. Wallet & Billing

### 7.1 Balance Page (`/dashboard/balance`)
```tsx
interface WalletData {
  balanceCents: number;
  currency: string;
  movements: PortalBalanceMovement[];
  paymentMethods: PaymentMethod[];
  autoTopup: { enabled: boolean; thresholdCents: number; amountCents: number };
}
```

**UI:**
- Large balance display: `formatMoney(balanceCents, currency)`
- **Add Funds** modal: amount presets ($10, $25, $50, $100, custom), gateway selector
- **Ledger Table**: Date, Type (Credit/Debit), Description, Amount, Gateway, Reference
- **Auto-topup**: Toggle, threshold ($10), amount ($50), saved payment method

### 7.2 Invoices (`/dashboard/invoices`)
- **Status tabs**: All, Unpaid, Paid, Overdue, Cancelled
- **Row actions**: Pay Now, Download PDF, View Details
- **Pay Now** → `/dashboard/invoices/[id]/pay` (gateway selection, wallet option)
- **PDF**: Server-generated (`/api/invoices/[id]/pdf`), branded, VAT-compliant

---

## 8. SMM Panel — Real PerfectPanel Integration

### 8.1 Service Catalog (`/dashboard/smm/new-order`)
- **Source**: `/api/smm/services` → Prisma `SmmService` (synced from PerfectPanel)
- **Filters**: Category (Instagram, YouTube, TikTok, LinkedIn, Twitter/X, Telegram)
- **Service Card**: Name, rate/1k, min/max qty, avg time, refill badge, description
- **Order Form**: Service select, link input (URL validation), quantity (slider + input)
- **Price Calculation**: `Math.ceil(qty / 1000) * ratePerThousand * (1 + marginPercent/100)`
- **Wallet Check**: Real-time balance validation before submit

### 8.2 Order Tracking (`/dashboard/smm/orders/[id]`)
```tsx
interface SmmOrderStatus {
  charge: string;
  start_count: string;
  status: string; // "Completed" | "In Progress" | "Partial" | "Canceled" | "Refunded"
  remains: string;
  currency: string;
}
```
- **Live Sync**: "Refresh Status" button → calls PerfectPanel `action=status`
- **Progress Bar**: `((quantity - remains) / quantity) * 100%`
- **Refill**: Auto-enabled if `refillSupported` and `remains > 0`
- **Cancel/Refund**: Only if `status === "PENDING"`

### 8.3 PerfectPanel API Mapping
| Our Action | PerfectPanel Endpoint | Params |
|------------|----------------------|--------|
| Get Services | `action=services` | `key` |
| Get Balance | `action=balance` | `key` |
| Place Order | `action=add` | `key, service, link, quantity` |
| Order Status | `action=status` | `key, order` |
| Multi Status | `action=status` | `key, orders=csv` |

**Security**: API keys encrypted in DB (`apiKeyEnc`), decrypted server-side only.

---

## 9. SEO Workspace — Deep Spec

### 9.1 Workspace Dashboard (`/dashboard/seo/workspace/dashboard`)
**KPIs (5 cards):**
| KPI | Source | Refresh |
|-----|--------|---------|
| Organic Traffic | DataForSEO `traffic_analytics` | 6h |
| Domain Authority | DataForSEO `domain_analytics` | 24h |
| Keywords Top 10 | DataForSEO `ranked_keywords` | Daily |
| Site Health Score | Custom crawler + Lighthouse | On-demand |
| AI Visibility Score | Multi-LLM prompt tracking | Weekly |

**Traffic Chart:** 6-month series (organic visits + AI citations %)
**Alerts Feed:** Automated signals (rank changes, audit issues, AI mentions)
**Quick Launchers:** 6 tool cards → deep links into workspace

### 9.2 Keyword Research (`/dashboard/seo/workspace/keyword-research`)
**Features:**
- Seed keyword input → related keywords (volume, KD%, CPC, intent)
- **Filters**: Volume range, KD range, intent (informational/commercial/transactional), SERP features
- **SERP Preview**: Live snippet for top result
- **Save to List**: Adds to `SeoSavedKeyword` (project-scoped)
- **Export**: CSV/JSON

**API:** `POST /api/seo/research` → DataForSEO `keywords_data` endpoint

### 9.3 Rank Tracking (`/dashboard/seo/workspace/rank-tracking`)
**Setup:**
- Project → Domains (max 5) → Locations (country + language) → Device (Desktop/Mobile)
- Schedule: Daily / Weekly / Monthly
- Keywords: Manual add, import from GSC, import from research

**Display:**
- Table: Keyword, Current Pos, Prev Pos, Change, Volume, KD, URL, Last Checked
- **Distribution**: Top 3 / Top 10 / Top 20 / Top 100 counts
- **History Chart**: Position over time (per keyword)
- **Competitor Columns**: Toggle to show competitor positions

**API:** `GET /api/seo/ranks?projectId=&domainId=`

### 9.4 Site Audit (`/dashboard/seo/workspace/site-audit`)
**Crawler Config:**
- Max pages: 100 / 500 / 2000 / 10000 (plan-based)
- Render JS: Toggle (headless Chrome)
- Include Lighthouse: Toggle (performance, accessibility, best practices, SEO)

**Issue Categories:**
| Category | Severity | Examples |
|----------|----------|----------|
| Critical | ERROR | Noindex on homepage, blocked by robots.txt, 5xx errors |
| High | WARNING | Missing H1, duplicate titles, broken canonicals, slow LCP |
| Medium | WARNING | Missing alt text, low word count, redirect chains |
| Low | INFO | Missing meta description, suboptimal heading structure |

**Export:** PDF report (executive summary + full issue list), CSV (all pages)

### 9.5 AI/GEO Visibility (`/dashboard/seo/workspace/ai-visibility`)
**Prompt Tracking:**
- User defines: Brand name, competitors, key topics/products
- Frequency: Daily / Weekly / Biweekly / Monthly
- Engines: ChatGPT, Claude, Gemini, Perplexity, AI Overviews

**Metrics:**
- **Brand Mention Rate**: % of prompts where brand appears
- **Citation Share**: % of citations pointing to brand domain
- **Sentiment**: Positive / Neutral / Negative (LLM-evaluated)
- **Competitor Mentions**: Which competitors cited, frequency

**Dashboard:** Trend charts, prompt-level drill-down, raw response viewer

### 9.6 Local SEO (`/dashboard/seo/workspace/local-seo`)
**GBP Integration:**
- OAuth → Google My Business API
- Locations: List, select primary
- **Grid Rank Tracker**: 5×5 or 7×7 geo-grid, keyword + location
- **Citation Audit**: 40+ directories, NAP consistency score
- **Review Management**: Fetch reviews, reply templates, sentiment
- **Posts Scheduler**: Create, schedule, publish Google Posts

---

## 10. Support & Tickets

### 10.1 Ticket List (`/dashboard/tickets`)
- **Status tabs**: Open, Awaiting Reply, In Progress, Resolved, Closed
- **Priority badges**: URGENT (red), HIGH (orange), MEDIUM (yellow), LOW (gray)
- **Department filter**: SEO, Billing, Technical, General
- **Search**: Subject, ticket number, order reference

### 10.2 Ticket Detail (`/dashboard/tickets/[id]`)
- **Thread**: Messages with sender avatar, role badge (USER/ADMIN/SYSTEM), timestamp
- **Composer**: Rich text (markdown), file upload (drag-drop, max 10MB)
- **Actions**: Change status, assign department, add internal note (admin only)
- **Related Order**: Link to order detail if `relatedOrderRef` set

---

## 11. Account & Security

### 11.1 Profile (`/dashboard/account`)
- **Fields**: Name, Email (verified badge), Company, Timezone, Language
- **SSO Accounts**: Google, Microsoft, GitHub — connect/disconnect, last used
- **Support PIN**: 6-digit, shown once, regenerable
- **Avatar**: Upload → `/api/media/upload` → Cloudinary/S3

### 11.2 Security (`/dashboard/security`)
- **Password Change**: Current + new (Zod: 8-128 chars, strength meter)
- **2FA**: TOTP (Google Authenticator, Authy) — QR setup, 8 backup codes
- **Sessions**: List (device, IP, location, last active), revoke individually/all
- **API Keys**: Create (name, scopes), list (masked), revoke

---

## 12. Sub-Accounts & Team

### 12.1 Sub-Accounts (`/dashboard/sub-accounts`)
- **Invite**: Email + role (Admin, Manager, Viewer, Billing, SEO, SMM, Support)
- **Pending Invites**: Resend, cancel
- **Active Members**: Edit role, remove, impersonate (admin only)
- **Access Log**: Who accessed what, when

### 12.2 Team Workspaces (`/dashboard/team`)
- **Shared Workspaces**: Create, invite members, assign services
- **Resource Sharing**: SEO projects, SMM balance, billing
- **Activity Feed**: Cross-member actions

---

## 13. Data Fetching Architecture — Zero Mock Data

### 13.1 Server Components (Initial Load)
```tsx
// app/(portal)/dashboard/page.tsx
export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const [overview, seoProject] = await Promise.all([
    fetchAPI('/api/portal/overview', session),
    fetchAPI('/api/seo/project/default', session),
  ]);

  return <DashboardClient initialData={{ overview, seoProject }} />;
}
```

### 13.2 Client Components (Interactivity)
```tsx
// app/(portal)/dashboard/_components/DashboardClient.tsx
'use client';
import useSWR from 'swr';

export function DashboardClient({ initialData }) {
  const { data: overview } = useSWR('/api/portal/overview', fetcher, {
    fallbackData: initialData.overview,
    revalidateOnFocus: true,
  });
  // ...
}
```

### 13.3 SWR Configuration
```typescript
// lib/swr.ts
export const fetcher = (url: string) =>
  fetch(url, { credentials: 'include' }).then(r => {
    if (!r.ok) throw new Error('Failed to fetch');
    return r.json();
  });

export const swrConfig = {
  revalidateOnFocus: true,
  revalidateOnReconnect: true,
  refreshInterval: 30000, // 30s for dashboard KPIs
  dedupingInterval: 5000,
};
```

---

## 14. Real-Time Updates

| Feature | Technology | Events |
|---------|------------|--------|
| **Order Status** | SSE (`/api/orders/stream`) | `status_changed`, `deliverable_added`, `message_received` |
| **SMM Orders** | Polling (30s) + Manual Refresh | `status`, `remains`, `start_count` |
| **SEO Crawls** | Webhook → SSE | `audit_started`, `page_crawled`, `audit_completed` |
| **Notifications** | SSE (`/api/notifications/stream`) | `notification_created` |
| **Ticket Messages** | SSE (`/api/crm/tickets/[id]/stream`) | `message_created` |

---

## 15. Missing / To Implement

| Feature | Priority | Notes |
|---------|----------|-------|
| **Mobile App (PWA)** | High | `next-pwa`, offline support for tickets/orders |
| **Dark Mode Persistence** | Medium | Already in design system, needs portal integration |
| **Keyboard Shortcuts** | Medium | `cmd+k` search, `g+d` dashboard, `g+o` orders |
| **Bulk Actions** | Medium | Multi-select orders → bulk download, bulk pay |
| **Custom Dashboards** | Low | Drag-drop widgets, saved layouts per user |
| **Webhook Notifications** | High | Discord, Slack, Email, SMS for order/ticket events |
| **Timezone-Aware Dates** | Medium | All dates in user timezone (IANA tz database) |
| **Export All Data (GDPR)** | High | `/api/crm/gdpr` — JSON + CSV + PDF bundle |

---

*End of User Dashboard Spec — See 04-ADMIN-PANEL-SPEC.md for admin console.*