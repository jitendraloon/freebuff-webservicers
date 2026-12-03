/**
 * WebServicers — optional demo data (REAL database records, fully working).
 *
 * Enabled with SEED_DEMO=true. Everything here is written to the database via
 * Prisma and is exercised by the real application code paths (no mock/static
 * content is ever rendered). Re-running is safe: records are upserted by their
 * unique keys and child rows are only created alongside a freshly-created parent.
 */
import type { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const DEMO_PASSWORD = "DemoPass123!";

const CATEGORIES = [
  { slug: "presence", name: "Presence & Analytics", sortOrder: 0 },
  { slug: "promote", name: "Promote & Paid Growth", sortOrder: 1 },
];

interface DemoPackage {
  name: string;
  tier: "STANDARD" | "GROWTH" | "ENTERPRISE";
  priceCents: number;
  setupFeeCents: number;
  billingCycle: "MONTHLY" | "QUARTERLY" | "ANNUALLY" | "ONCE";
  isPopular: boolean;
  features: string[];
}

interface DemoProduct {
  slug: string;
  name: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  featured: boolean;
  sortOrder: number;
  packages: DemoPackage[];
  addons: Array<{ name: string; priceCents: number; description: string }>;
  requirements: Array<{ label: string; fieldType: "TEXT" | "URL" | "EMAIL" | "TEXTAREA"; required: boolean }>;
}

const PRODUCTS: DemoProduct[] = [
  {
    slug: "website-design",
    name: "Website Design & Development",
    categorySlug: "presence",
    shortDescription: "High-converting websites built for speed, clarity, and growth.",
    description:
      "We design and build responsive, accessible websites engineered for performance and conversion. Includes discovery, UX, copy, development, and launch support.",
    featured: true,
    sortOrder: 0,
    packages: [
      { name: "Starter", tier: "STANDARD", priceCents: 49900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: false, features: ["5-page website", "Mobile responsive", "Basic on-page SEO", "Contact form"] },
      { name: "Growth", tier: "GROWTH", priceCents: 99900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: true, features: ["Up to 15 pages", "CMS integration", "Advanced on-page SEO", "Analytics setup", "Priority support"] },
      { name: "Enterprise", tier: "ENTERPRISE", priceCents: 249900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: false, features: ["Unlimited pages", "Custom integrations", "E-commerce ready", "Dedicated manager", "SLA guarantee"] },
    ],
    addons: [
      { name: "Priority support", priceCents: 5000, description: "Same-day response SLA" },
      { name: "Copywriting", priceCents: 15000, description: "Professional conversion copy" },
    ],
    requirements: [
      { label: "Website URL", fieldType: "URL", required: true },
      { label: "Business name", fieldType: "TEXT", required: true },
      { label: "Brand assets", fieldType: "TEXTAREA", required: false },
    ],
  },
  {
    slug: "seo",
    name: "SEO & Organic Growth",
    categorySlug: "presence",
    shortDescription: "Technical SEO, content architecture, and authority building.",
    description:
      "Sustainable organic growth through technical SEO, keyword strategy, content optimization, and authority. Monthly reporting with transparent KPIs.",
    featured: true,
    sortOrder: 1,
    packages: [
      { name: "Local SEO", tier: "STANDARD", priceCents: 29900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: false, features: ["Google Business Profile", "Local citations", "Review generation", "Monthly report"] },
      { name: "Technical SEO", tier: "GROWTH", priceCents: 59900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: true, features: ["Site audit", "Schema markup", "Core Web Vitals", "Keyword tracking", "Content briefs"] },
      { name: "Authority", tier: "ENTERPRISE", priceCents: 129900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: false, features: ["Link acquisition", "Digital PR", "Competitor analysis", "Dedicated strategist"] },
    ],
    addons: [{ name: "Content production", priceCents: 20000, description: "4 optimized articles / month" }],
    requirements: [
      { label: "Website URL", fieldType: "URL", required: true },
      { label: "Target keywords", fieldType: "TEXTAREA", required: false },
    ],
  },
  {
    slug: "google-ads",
    name: "Google & Search Ads",
    categorySlug: "promote",
    shortDescription: "High-intent search capture with tight ROAS guardrails.",
    description:
      "Full-funnel Google Ads management: search, shopping, and display. Conversion tracking, budget pacing, and weekly optimization with clear ROAS reporting.",
    featured: true,
    sortOrder: 2,
    packages: [
      { name: "Starter", tier: "STANDARD", priceCents: 39900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: false, features: ["1 campaign", "Conversion tracking", "Monthly report"] },
      { name: "Growth", tier: "GROWTH", priceCents: 79900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: true, features: ["Up to 5 campaigns", "A/B creative testing", "Weekly optimization", "ROAS dashboard"] },
      { name: "Scale", tier: "ENTERPRISE", priceCents: 159900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: false, features: ["Unlimited campaigns", "Dedicated buyer", "Advanced attribution", "Priority support"] },
    ],
    addons: [{ name: "Landing page", priceCents: 25000, description: "Dedicated conversion landing page" }],
    requirements: [
      { label: "Google Ads account ID", fieldType: "TEXT", required: true },
      { label: "Monthly ad budget (USD)", fieldType: "TEXT", required: true },
    ],
  },
  {
    slug: "social-ads",
    name: "Meta & Social Ads",
    categorySlug: "promote",
    shortDescription: "Thumb-stopping creative across Instagram and Facebook.",
    description:
      "Paid social that stops the scroll. Creative strategy, audience testing, and full-funnel retargeting across Meta, TikTok, and LinkedIn.",
    featured: false,
    sortOrder: 3,
    packages: [
      { name: "Starter", tier: "STANDARD", priceCents: 34900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: false, features: ["1 platform", "3 creatives", "Monthly report"] },
      { name: "Growth", tier: "GROWTH", priceCents: 69900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: true, features: ["3 platforms", "10 creatives", "Retargeting", "Weekly report"] },
    ],
    addons: [],
    requirements: [{ label: "Ad account(s)", fieldType: "TEXT", required: true }],
  },
  {
    slug: "analytics",
    name: "Analytics & Attribution",
    categorySlug: "presence",
    shortDescription: "Clean tracking, GA4 pipelines, and revenue clarity.",
    description:
      "Trustworthy data foundations: GA4, server-side tracking, dashboards, and attribution so you know what actually drives revenue.",
    featured: false,
    sortOrder: 4,
    packages: [
      { name: "Setup", tier: "STANDARD", priceCents: 24900, setupFeeCents: 0, billingCycle: "ONCE", isPopular: false, features: ["GA4 install", "Event schema", "Dashboard"] },
      { name: "Managed", tier: "GROWTH", priceCents: 49900, setupFeeCents: 0, billingCycle: "MONTHLY", isPopular: true, features: ["Server-side tracking", "Attribution", "Monthly review"] },
    ],
    addons: [],
    requirements: [{ label: "Website URL", fieldType: "URL", required: true }],
  },
];

const CUSTOMERS = [
  { name: "Alice Johnson", email: "alice@example.com", company: "Acme Retail" },
  { name: "Bob Smith", email: "bob@example.com", company: "Bright Dental" },
  { name: "Carol Lee", email: "carol@example.com", company: "Cedar & Co" },
  { name: "David Kim", email: "david@example.com", company: "Delta Fitness" },
];

const LEADS = [
  { name: "Eve Adams", email: "eve@example.com", company: "Evergreen Media", source: "Contact Form", status: "NEW" as const },
  { name: "Frank Moore", email: "frank@example.com", company: "Falcon Logistics", source: "Referral", status: "CONTACTED" as const },
  { name: "Grace Park", email: "grace@example.com", company: "Golden Bakes", source: "Google Ads", status: "QUALIFIED" as const },
];

const COUPONS = [
  { code: "WELCOME10", type: "PERCENT" as const, value: 10, minOrderCents: 0, enabled: true },
  { code: "SAVE50", type: "FIXED" as const, value: 50, minOrderCents: 10000, enabled: true },
];

const BLOG_POSTS = [
  {
    slug: "technical-seo-audit-checklist",
    title: "The Technical SEO Audit Checklist We Use Every Sprint",
    category: "SEO",
    excerpt: "A practical, repeatable checklist for auditing crawlability, indexation, and Core Web Vitals.",
    bodyHtml:
      "<p>A strong technical foundation is the precondition for organic growth. Each sprint we run through this checklist:</p><ul><li>Crawl budget and indexation hygiene</li><li>Core Web Vitals and mobile parity</li><li>Structured data coverage</li><li>Internal linking and orphan pages</li></ul><p>Document findings, assign owners, and re-run the audit to measure progress.</p>",
  },
  {
    slug: "paid-search-roas-guardrails",
    title: "Paid Search ROAS Guardrails That Actually Hold",
    category: "Paid Media",
    excerpt: "How we pace budgets and protect ROAS with automated guardrails and weekly reviews.",
    bodyHtml:
      "<p>Paid search rewards discipline. We set target ROAS bands, pace budgets daily, and review search-term waste weekly.</p><ul><li>Negative keyword hygiene</li><li>Bid strategy guardrails</li><li>Creative iteration cadence</li></ul><p>The result is predictable acquisition without budget surprises.</p>",
  },
  {
    slug: "conversion-design-principles",
    title: "Conversion Design Principles for Landing Pages",
    category: "CRO",
    excerpt: "Clarity, hierarchy, and friction removal—the three levers behind higher-converting pages.",
    bodyHtml:
      "<p>Every landing page should answer three questions in five seconds: what is this, who is it for, and what do I do next.</p><ul><li>One primary action per screen</li><li>Proof near the decision point</li><li>Form friction under five fields</li></ul><p>Test one variable at a time and let data decide.</p>",
  },
];

const KB_ARTICLES = [
  { slug: "onboarding", category: "Getting Started", title: "Client Onboarding & Project Setup", bodyHtml: "<p>After your first order is paid, our team reaches out within one business day to schedule a kickoff and collect requirements.</p>" },
  { slug: "portal-overview", category: "Getting Started", title: "Navigating Your Unified Client Portal", bodyHtml: "<p>The dashboard centralizes orders, invoices, balance, and support tickets. Use the sidebar to move between sections.</p>" },
  { slug: "payment-methods", category: "Billing", title: "Managing Payment Methods & Gateways", bodyHtml: "<p>Add funds from the Balance page. Available gateways are configured by your administrator in the Integration Hub.</p>" },
  { slug: "invoices-receipts", category: "Billing", title: "Downloading Invoices & Tax Statements", bodyHtml: "<p>Open any invoice from the Invoices page and download a PDF copy for your records.</p>" },
  { slug: "seo-health-score", category: "SEO Suite", title: "Understanding Your SEO Health Score", bodyHtml: "<p>The health score aggregates crawlability, performance, and content signals into a single 0-100 metric.</p>" },
  { slug: "api-keys-guide", category: "Technical", title: "Custom API Keys & Developer Webhooks", bodyHtml: "<p>API keys and webhooks are provisioned by administrators. Contact support to request access.</p>" },
];

export async function seedDemo(prisma: PrismaClient): Promise<void> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  // Categories
  const categoryIds = new Map<string, string>();
  for (const c of CATEGORIES) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: c.sortOrder, visible: true },
      create: { slug: c.slug, name: c.name, sortOrder: c.sortOrder, visible: true },
    });
    categoryIds.set(c.slug, cat.id);
  }

  // Products + packages + addons + requirements
  const productIds = new Map<string, string>();
  const packageByProduct = new Map<string, { id: string; priceCents: bigint; setupFeeCents: bigint; billingCycle: string }>();
  for (const p of PRODUCTS) {
    const existing = await prisma.product.findUnique({ where: { slug: p.slug }, include: { packages: true } });
    if (existing) {
      productIds.set(p.slug, existing.id);
      for (const pkg of existing.packages) {
        packageByProduct.set(`${p.slug}:${pkg.name}`, { id: pkg.id, priceCents: pkg.priceCents, setupFeeCents: pkg.setupFeeCents, billingCycle: pkg.billingCycle });
      }
      continue;
    }
    const product = await prisma.product.create({
      data: {
        slug: p.slug,
        name: p.name,
        type: "SERVICE",
        status: "ACTIVE",
        featured: p.featured,
        sortOrder: p.sortOrder,
        categoryId: categoryIds.get(p.categorySlug) ?? null,
        shortDescription: p.shortDescription,
        description: p.description,
        packages: {
          create: p.packages.map((pkg, i) => ({
            name: pkg.name,
            tier: pkg.tier,
            priceCents: BigInt(pkg.priceCents),
            setupFeeCents: BigInt(pkg.setupFeeCents),
            billingCycle: pkg.billingCycle,
            isPopular: pkg.isPopular,
            sortOrder: i,
            features: pkg.features,
          })),
        },
        addons: {
          create: p.addons.map((a) => ({ name: a.name, priceCents: BigInt(a.priceCents), description: a.description })),
        },
        requirements: {
          create: p.requirements.map((r, i) => ({ label: r.label, fieldType: r.fieldType, required: r.required, sortOrder: i })),
        },
      },
      include: { packages: true },
    });
    productIds.set(p.slug, product.id);
    for (const pkg of product.packages) {
      packageByProduct.set(`${p.slug}:${pkg.name}`, { id: pkg.id, priceCents: pkg.priceCents, setupFeeCents: pkg.setupFeeCents, billingCycle: pkg.billingCycle });
    }
  }

  // Customers (real user accounts; password set so reset flow has a target)
  const userIds = new Map<string, string>();
  for (const u of CUSTOMERS) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name },
      create: { name: u.name, email: u.email, passwordHash, role: "USER", status: "ACTIVE", emailVerifiedAt: new Date() },
    });
    userIds.set(u.email, user.id);
  }

  // Leads
  for (const l of LEADS) {
    const existing = await prisma.lead.findFirst({ where: { email: l.email } });
    if (existing) continue;
    await prisma.lead.create({
      data: { name: l.name, email: l.email, company: l.company, source: l.source, status: l.status },
    });
  }

  // Coupons
  for (const c of COUPONS) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: { type: c.type, value: c.value, minOrderCents: BigInt(c.minOrderCents), enabled: c.enabled },
      create: { code: c.code, type: c.type, value: c.value, minOrderCents: BigInt(c.minOrderCents), enabled: c.enabled },
    });
  }

  // Orders + invoices + client services (deterministic references, idempotent)
  const scenarios: Array<{ customer: string; product: string; pkg: string; orderStatus: "PENDING" | "IN_PROGRESS" | "COMPLETED"; invoiceStatus: "UNPAID" | "PAID" }> = [
    { customer: "alice@example.com", product: "website-design", pkg: "Growth", orderStatus: "IN_PROGRESS", invoiceStatus: "PAID" },
    { customer: "bob@example.com", product: "seo", pkg: "Technical SEO", orderStatus: "PENDING", invoiceStatus: "UNPAID" },
    { customer: "carol@example.com", product: "google-ads", pkg: "Growth", orderStatus: "COMPLETED", invoiceStatus: "PAID" },
    { customer: "david@example.com", product: "website-design", pkg: "Starter", orderStatus: "PENDING", invoiceStatus: "UNPAID" },
  ];

  let orderIdx = 1;
  for (const sc of scenarios) {
    const reference = `ORD-DEMO-${String(orderIdx).padStart(3, "0")}`;
    orderIdx += 1;
    const existing = await prisma.order.findUnique({ where: { reference } });
    if (existing) continue;

    const userId = userIds.get(sc.customer)!;
    const productId = productIds.get(sc.product)!;
    const pkg = packageByProduct.get(`${sc.product}:${sc.pkg}`)!;
    const unit = pkg.priceCents + pkg.setupFeeCents;
    const paid = sc.invoiceStatus === "PAID";
    const invoiceNo = `INV-DEMO-${reference.replace("ORD-DEMO-", "")}`;

    await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          reference,
          userId,
          status: sc.orderStatus,
          totalCents: unit,
          currency: "USD",
          items: { create: [{ productId, packageId: pkg.id, quantity: 1, unitPriceCents: unit }] },
        },
      });
      await tx.invoice.create({
        data: {
          invoiceNumber: invoiceNo,
          userId,
          orderId: order.id,
          subtotalCents: unit,
          totalCents: unit,
          currency: "USD",
          status: sc.invoiceStatus,
          paidAt: paid ? new Date() : null,
          dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          items: { create: [{ description: `${sc.product} (${sc.pkg})`, amountCents: unit, quantity: 1 }] },
        },
      });
      await tx.clientService.create({
        data: {
          orderId: order.id,
          userId,
          productId,
          packageId: pkg.id,
          cycle: pkg.billingCycle as never,
          status: paid ? "ACTIVE" : "PENDING",
          activatedAt: paid ? new Date() : null,
          nextDueAt: paid ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null,
        },
      });
    });
  }

  // Support tickets + messages
  const tickets = [
    { ref: "TKT-DEMO-001", customer: "alice@example.com", subject: "Question about my website project timeline", body: "Hi team, could you share the expected timeline for my Growth website build?", status: "OPEN" as const, priority: "MEDIUM" as const, reply: null },
    { ref: "TKT-DEMO-002", customer: "carol@example.com", subject: "Invoice copy for accounting", body: "Please resend the invoice for my Google Ads order. Thank you!", status: "AWAITING_REPLY" as const, priority: "LOW" as const, reply: "Sure! The invoice is available in your dashboard under Invoices. Let us know if you need anything else." },
  ];
  for (const t of tickets) {
    const existing = await prisma.ticket.findUnique({ where: { ticketNumber: t.ref } });
    if (existing) continue;
    const userId = userIds.get(t.customer)!;
    await prisma.ticket.create({
      data: {
        ticketNumber: t.ref,
        userId,
        subject: t.subject,
        body: t.body,
        status: t.status,
        priority: t.priority,
        messages: t.reply
          ? { create: [{ senderId: userId, senderType: "USER", body: t.body }, { senderType: "ADMIN", body: t.reply }] }
          : { create: [{ senderId: userId, senderType: "USER", body: t.body }] },
      },
    });
  }

  // Blog posts (published) — author = first customer for a real relation
  const authorId = userIds.get(CUSTOMERS[0].email)!;
  for (const b of BLOG_POSTS) {
    await prisma.blogPost.upsert({
      where: { slug: b.slug },
      update: { title: b.title, category: b.category, excerpt: b.excerpt, bodyHtml: b.bodyHtml, published: true, publishedAt: new Date() },
      create: { slug: b.slug, title: b.title, category: b.category, excerpt: b.excerpt, bodyHtml: b.bodyHtml, published: true, publishedAt: new Date(), authorId },
    });
  }

  // Knowledge base (published)
  for (const k of KB_ARTICLES) {
    await prisma.knowledgeBase.upsert({
      where: { slug: k.slug },
      update: { title: k.title, category: k.category, bodyHtml: k.bodyHtml, published: true },
      create: { slug: k.slug, title: k.title, category: k.category, bodyHtml: k.bodyHtml, published: true },
    });
  }

  console.log(`[seed-demo] demo data ready (password for demo users: ${DEMO_PASSWORD})`);
}