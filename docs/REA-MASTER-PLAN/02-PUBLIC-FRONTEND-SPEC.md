# PUBLIC FRONTEND SPEC — Marketing Site & Checkout
**Version:** 1.0 | **Route Group:** `(marketing)` | **Base:** `http://localhost:3000`

---

## 1. Route Map — Marketing Pages

| Route | File | Purpose | Status |
|-------|------|---------|--------|
| `/` | `page.tsx` | Homepage — hero, services grid, trust badges, CTA | ✅ |
| `/services` | `services/page.tsx` | Service catalog — filterable, 14 services × 3 tiers | ✅ |
| `/services/[slug]` | `services/[slug]/page.tsx` | Service detail — tiers, deliverables, process, FAQ | ✅ |
| `/pricing` | `pricing/page.tsx` | Pricing comparison — all tiers, currencies, annual toggle | ✅ |
| `/seo` | `seo/page.tsx` | SEO suite landing — features, workspace demo, pricing | ✅ |
| `/website` | `website/page.tsx` | Managed Website service page | ✅ |
| `/website-design` | `website-design/page.tsx` | Website Design service page | ✅ |
| `/google-my-business` | `google-my-business/page.tsx` | GMB service page | ✅ |
| `/google-search-ads` | `google-search-ads/page.tsx` | Google Search Ads page | ✅ |
| `/google-shopping-ads` | `google-shopping-ads/page.tsx` | Google Shopping Ads page | ✅ |
| `/facebook-ads` | `facebook-ads/page.tsx` | Facebook Ads page | ✅ |
| `/instagram-ads` | `instagram-ads/page.tsx` | Instagram Ads page | ✅ |
| `/youtube-ads` | `youtube-ads/page.tsx` | YouTube Ads page | ✅ |
| `/tiktok-marketing` | `tiktok-marketing/page.tsx` | TikTok Marketing page | ✅ |
| `/linkedin-marketing` | `linkedin-marketing/page.tsx` | LinkedIn Marketing page | ✅ |
| `/android-marketing` | `android-marketing/page.tsx` | Android/App Marketing page | ✅ |
| `/marketing-analytics` | `marketing-analytics/page.tsx` | Analytics service page | ✅ |
| `/social-media-marketing-services` | `pages/social-media-marketing-services/page.tsx` | SMM Panel landing | ✅ |
| `/blog` | `blog/page.tsx` | Blog index — paginated, categorized | ✅ |
| `/blog/[slug]` | `blog/[slug]/page.tsx` | Blog post — SEO optimized, related posts | ✅ |
| `/kb` | `kb/page.tsx` | Knowledge base — searchable, categorized | ✅ |
| `/help` | `help/page.tsx` | Help center — FAQ, contact, guides | ✅ |
| `/contact` | `contact/page.tsx` | Contact form — lead capture, reCAPTCHA | ✅ |
| `/talk-to-an-expert` | `talk-to-an-expert/page.tsx` | Calendly embed, qualification form | ✅ |
| `/login` | `login/page.tsx` | Login — email/password, 2FA, OAuth | ✅ |
| `/register` | `register/page.tsx` | Registration — validation, email verify | ✅ |
| `/install` | `install/page.tsx` | cPanel installer — DB setup, admin creation | ✅ |
| `/privacy` | `privacy/page.tsx` | Privacy policy | ✅ |
| `/terms` | `terms/page.tsx` | Terms of service | ✅ |
| `/legal` | `legal/page.tsx` | Legal notices, DPA, subprocessors | ✅ |
| `/cookies` | `cookies/page.tsx` | Cookie policy | ✅ |
| `/cookie-settings` | `cookie-settings/page.tsx` | Cookie consent management | ✅ |
| `/sitemap` | `sitemap/page.tsx` | HTML sitemap | ✅ |
| `/press` | `press/page.tsx` | Press kit, logos, media contacts | ✅ |
| `/careers` | `careers/page.tsx` | Job listings, application form | ✅ |
| `/about` | `about/page.tsx` | Company story, team, values | ✅ |

---

## 2. Homepage (`/`) — Section Architecture

```tsx
// Section order (top to bottom)
<Hero />
<TrustBadges />           // "Trusted by 500+ agencies"
<ServicesOverview />      // 3-category grid → /services
<FeaturedServices />      // 4 highlighted services with metrics
<HowItWorks />           // 4-step process
<SocialProof />          // Testimonials carousel
<SEOWorkspacePreview />  // Live dashboard screenshot + CTA
<PricingTeaser />        // Starting at $49/mo → /pricing
<NewsletterCTA />        // Email capture → lead magnet
<Footer />
```

**Hero Spec:**
- H1: "Websites, SEO & Digital Marketing — Done For You"
- Subhead: "Managed services from $49/mo. No contracts. Cancel anytime."
- Primary CTA: `<Button variant="primary" size="lg">View Services</Button>` → `/services`
- Secondary CTA: `<Button variant="outline" size="lg">Talk to an Expert</Button>` → `/talk-to-an-expert`
- Background: `bg-copilot-gradient` (animated)
- Trust indicators: "99.98% Uptime", "142% Avg Organic Lift", "4.2x Avg ROAS"

---

## 3. Service Catalog (`/services`) — Data-Driven

### 3.1 Data Source: `src/data/services.ts` → `SERVICES[]`

```typescript
// 14 services across 3 categories
const CATEGORIES = [
  { slug: "presence", name: "Presence & Web", icon: Globe, count: 4 },
  { slug: "promote", name: "Promote & Paid Ads", icon: Megaphone, count: 9 },
  { slug: "analytics", name: "Analytics & Intelligence", icon: BarChart3, count: 1 },
];
```

### 3.2 ServiceCard Component

```tsx
<ServiceCard
  service={service}
  currency={selectedCurrency}
  annualDiscount={showAnnual}
/>
```

**Props:**
- `service: ServiceCatalogItem` (full type from `services.ts`)
- `currency: CurrencyCode` (USD/EUR/GBP/CAD/AUD/INR)
- `annualDiscount: boolean` (20% off)

**Display:**
- Category badge (color-coded)
- Icon (lucide-react mapping)
- Name + tagline
- Starting price: `formatServicePrice(priceUsd, currency, annualDiscount)`
- Highlights (3 bullets)
- CTA: "View Details" → `/services/[slug]`

### 3.3 Filtering & State
- URL-synced filters: `?category=promote&currency=EUR&annual=true`
- Client-side filter (instant) + Server Component re-render on currency change
- Persisted to `localStorage` (last viewed category, currency)

---

## 4. Service Detail (`/services/[slug]`) — Conversion Optimized

### 4.1 Page Sections (All from `ServiceCatalogItem`)

| Section | Source | Component |
|---------|--------|-----------|
| **Hero** | `name`, `tagline`, `iconName`, `priceUsd`, `period` | `ServiceHero` |
| **Highlights** | `highlights[]` | `HighlightList` |
| **Tier Comparison** | `tiers[3]` | `TierComparisonTable` |
| **Deliverables** | `deliverables[]` | `DeliverableGrid` |
| **Process** | `process[4]` | `ProcessTimeline` |
| **Metrics** | `metrics[]` | `MetricCards` |
| **FAQ** | `faqs[]` | `FAQAccordion` |
| **CTA Bar** | Fixed | `StickyCTA` |

### 4.2 TierComparisonTable — Spec

| Column | Standard | Growth | Enterprise |
|--------|----------|--------|------------|
| Price | $49/mo | $99/mo | $199/mo |
| Annual | $39/mo | $79/mo | $159/mo |
| Feature 1 | ✅ | ✅ | ✅ |
| Feature 2 | ❌ | ✅ | ✅ |
| Feature 3 | ❌ | ❌ | ✅ |
| Popular Badge | — | 🔥 | — |

**Interactive:**
- Monthly/Annual toggle (URL sync: `?billing=annual`)
- Currency selector (6 currencies, real-time conversion)
- "Most Popular" highlight on Growth tier

### 4.3 StickyCTA — Bottom Bar (Mobile) / Sidebar (Desktop)

```tsx
<StickyCTA
  serviceSlug={slug}
  defaultTier="Growth"
  onSelectTier={(tier) => router.push(`/checkout?service=${slug}&tier=${tier}`)}
/>
```
- Shows starting price for selected tier
- "Get Started" → `/checkout` with pre-filled params
- "Talk to Expert" → `/talk-to-an-expert?service=${slug}`

---

## 5. Checkout Flow (`/checkout`) — Multi-Step

### 5.1 Steps (Server Components + Server Actions)

| Step | Route | Purpose | Validation |
|------|-------|---------|------------|
| 1 | `/checkout` | Service selection, tier, billing cycle | `orderSchema` (Zod) |
| 2 | `/checkout/brief` | Requirements form (dynamic per service) | `requirementSchema` |
| 3 | `/checkout/payment` | Payment gateway selection, wallet, coupon | `paymentSchema` |
| 4 | `/checkout/confirm` | Review order, terms, submit | — |
| 5 | `/checkout/success` | Confirmation, next steps, portal link | — |

### 5.2 State Management
- **Server-side**: `cookies()` encrypted session (`checkout_session`)
- **Client-side**: `useReducer` for UI state, `useRouter` for navigation
- **Persistence**: 30-min TTL, survives refresh

### 5.3 Payment Gateways (8 Configured)

| Gateway | Code | Region | Currencies | Mode |
|---------|------|--------|------------|------|
| Stripe | `stripe` | Global | USD, EUR, GBP, CAD, AUD, INR | Live |
| PayPal | `paypal` | Global | USD, EUR, GBP, CAD, AUD | Live |
| Razorpay | `razorpay` | India/APAC | INR, USD | Live |
| Wise | `wise` | EU/UK/US | USD, EUR, GBP, AUD, CAD | Live |
| Coinbase | `coinbase_commerce` | Crypto | USD | Live |
| Paddle | `paddle` | Global SaaS | USD, EUR, GBP | Sandbox |
| Adyen | `adyen` | Enterprise EU | EUR, GBP, USD | Sandbox |
| Manual | `manual_cash` | Offline | All | Live |

**Gateway Selection Logic:**
```typescript
// Auto-filter by: currency, region, amount limits, enabled status
const availableGateways = gateways.filter(g =>
  g.enabled &&
  g.supportedCurrencies.includes(currency) &&
  amountCents >= g.minAmountCents &&
  amountCents <= g.maxAmountCents
);
```

### 5.4 Coupon System
- Codes: `Q4GROWTH20` (20% off Growth/Enterprise), `AGENCY150` ($150 flat), `BLACKFRIDAY30` (expired)
- Validation: `minOrderCents`, `maxUses`, `expiresAt`, `appliesTo` category
- Applied at Step 3, reflected in Step 4 totals

### 5.5 Wallet Integration
- If user logged in: show wallet balance, "Pay from Wallet" option
- Wallet debit creates `BalanceMovement` (DEBIT) + `Invoice` (PAID)
- Insufficient balance → prompt "Add Funds" (modal → `/dashboard/balance`)

---

## 6. Authentication Pages

### 6.1 Login (`/login`)
```tsx
<form action={loginAction}>
  <Input label="Email" name="email" type="email" required />
  <Input label="Password" name="password" type="password" required />
  <Input label="2FA Code" name="totpCode" placeholder="123456" />
  <Label><Input type="checkbox" name="rememberMe" /> Remember me</Label>
  <Button type="submit" fullWidth>Sign In</Button>
</form>
```
- OAuth buttons: Google, Microsoft, GitHub
- "Forgot password?" → `/auth/forgot-password`
- "No account?" → `/register`

### 6.2 Register (`/register`)
```tsx
<form action={registerAction}>
  <Input label="Full Name" name="name" minLength={2} maxLength={100} required />
  <Input label="Email" name="email" type="email" required />
  <Input label="Password" name="password" type="password" minLength={8} maxLength={128} required />
  <Button type="submit" fullWidth>Create Account</Button>
</form>
```
- Auto-login on success (creates session)
- Redirect: `/dashboard` (new users) or `?redirect=` param

---

## 7. Installer (`/install`) — cPanel Deployment

### 7.1 Steps
| Step | Route | Action |
|------|-------|--------|
| 1 | `/install` | Environment check (Node, MySQL, write perms) |
| 2 | `/install/database` | Test DB connection, run `prisma db push` |
| 3 | `/install/admin` | Create admin user (email, password, name) |
| 4 | `/install/finalize` | Write `.env`, create `active-release.json`, restart |

### 7.2 API Routes
- `POST /api/install/check` — System requirements
- `POST /api/install/database` — DB connection + migration
- `POST /api/install/admin` — Create admin user
- `POST /api/install/finalize` — Finalize config

---

## 8. Blog & Knowledge Base

### 8.1 Blog (`/blog`, `/blog/[slug]`)
- **Data**: Prisma `BlogPost` model (published, category, author)
- **Features**: Pagination (12/page), categories, tags, reading time, SEO meta
- **Related Posts**: Same category, exclude current, limit 3

### 8.2 Knowledge Base (`/kb`)
- **Data**: Prisma `KnowledgeBase` model (category, published, sortOrder)
- **Search**: Client-side fuse.js + server `/api/kb/search`
- **Categories**: Getting Started, Billing, SEO, SMM, Technical, Account

---

## 9. SEO & Performance

### 9.1 Metadata (Every Page)
```typescript
export const metadata: Metadata = {
  title: "Page Title | WebServicers",
  description: "Compelling 150-char description",
  openGraph: { title, description, images: ["/og-default.png"] },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
  alternates: { canonical: "/page-url" },
};
```

### 9.2 Structured Data (JSON-LD)
- **Service Pages**: `Product` + `Offer` + `AggregateRating`
- **Blog Posts**: `BlogPosting` + `Author` + `Organization`
- **Organization**: `WebSite` + `Organization` + `Service` catalog
- **FAQ**: `FAQPage` on service detail pages

### 9.3 Performance Targets
| Metric | Target | Strategy |
|--------|--------|----------|
| LCP | < 2.5s | Next.js Image, font optimization, critical CSS |
| FID | < 100ms | Minimal JS, Server Components, deferred hydration |
| CLS | < 0.1 | Explicit sizes, font-display: swap |
| TTI | < 3.5s | Code splitting, dynamic imports for heavy components |

---

## 10. Conversion Tracking

### 10.1 Events (GA4 + Meta CAPI + Server-Side)
| Event | Trigger | Parameters |
|-------|---------|------------|
| `view_service` | Service detail page load | `service_slug`, `category`, `tier_viewed` |
| `start_checkout` | Step 1 submit | `service_slug`, `tier`, `billing_cycle`, `currency` |
| `complete_brief` | Step 2 submit | `order_id`, `requirements_count` |
| `select_payment` | Step 3 gateway click | `gateway`, `amount_cents`, `currency` |
| `purchase` | Step 4 success | `order_id`, `value_cents`, `currency`, `items[]` |
| `lead_contact` | Contact form submit | `source`, `service_interest` |

### 10.2 UTM Persistence
- First-touch UTM stored in cookie (30 days)
- Attributed to `Order.briefJson.utm` on purchase
- Available in admin order view

---

## 11. Accessibility Checklist (Marketing)

- [ ] All images have `alt` text (decorative: `alt=""`)
- [ ] Heading hierarchy: H1 → H2 → H3 (no skips)
- [ ] Focus visible on all interactive elements
- [ ] Color contrast 4.5:1 minimum
- [ ] Form labels associated (`htmlFor` / `<label>`)
- [ ] Error messages announced (`aria-live="polite"`)
- [ ] Skip to main content link
- [ ] Language attribute: `<html lang="en">`

---

## 12. Missing / To Implement

| Feature | Priority | Reference |
|---------|----------|-----------|
| **A/B Test Framework** | High | Separate spec |
| **Personalization Engine** | Medium | Geo/IP-based service recommendations |
| **Live Chat Widget** | High | Intercom/Crisp integration |
| **Exit Intent Popup** | Medium | Lead capture on abandon |
| **Video Testimonials** | Low | `/press` page enhancement |
| **Interactive ROI Calculator** | Medium | `/pricing` page addon |
| **Multi-language (i18n)** | Low | `next-intl`, 7 supported languages |

---

*End of Public Frontend Spec — See 03-USER-DASHBOARD-SPEC.md for portal implementation.*