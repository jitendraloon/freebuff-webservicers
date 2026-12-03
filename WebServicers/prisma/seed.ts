/**
 * WebServicers — database seed (reference data only, NO mock content).
 * Creates RBAC roles, currencies, payment gateways and integration slots.
 * The admin user is created from env vars (ADMIN_EMAIL / ADMIN_PASSWORD),
 * never hardcoded.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedDemo } from "./seed-demo";

const prisma = new PrismaClient();

const ROLES = [
  {
    name: "Super Admin",
    description: "Full administrative access across all modules",
    permissions: [{ module: "*", action: "*" }],
  },
  {
    name: "Support Agent",
    description: "Manage tickets, orders and knowledge base",
    permissions: [
      { module: "tickets", action: "*" },
      { module: "orders", action: "read" },
      { module: "customers", action: "read" },
      { module: "kb", action: "*" },
    ],
  },
  {
    name: "Billing Manager",
    description: "Manage invoices, payments and coupons",
    permissions: [
      { module: "billing", action: "*" },
      { module: "payments", action: "*" },
      { module: "coupons", action: "*" },
    ],
  },
];

const CURRENCIES = [
  { code: "USD", symbol: "$", name: "US Dollar", exchangeRateToUsd: 1, enabled: true },
  { code: "EUR", symbol: "€", name: "Euro", exchangeRateToUsd: 0.92, enabled: true },
  { code: "GBP", symbol: "£", name: "British Pound", exchangeRateToUsd: 0.79, enabled: true },
  { code: "CAD", symbol: "CA$", name: "Canadian Dollar", exchangeRateToUsd: 1.38, enabled: true },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", exchangeRateToUsd: 1.52, enabled: true },
  { code: "INR", symbol: "₹", name: "Indian Rupee", exchangeRateToUsd: 84, enabled: true },
];

const GATEWAYS = [
  { slug: "wallet", name: "Account Wallet", isBuiltin: true, enabled: true, sortOrder: 0 },
  { slug: "stripe", name: "Stripe", isBuiltin: true, enabled: false, sortOrder: 1 },
  { slug: "paypal", name: "PayPal", isBuiltin: true, enabled: false, sortOrder: 2 },
];

// Integration slots: credentials managed ONLY here (config left empty/disabled).
const INTEGRATIONS = [
  { category: "oauth", provider: "google" },
  { category: "oauth", provider: "github" },
  { category: "email", provider: "smtp" },
  { category: "storage", provider: "ftp" },
  { category: "storage", provider: "r2" },
  { category: "captcha", provider: "turnstile" },
  { category: "captcha", provider: "recaptcha" },
  { category: "payment", provider: "stripe" },
  { category: "payment", provider: "paypal" },
];

async function main() {
  // Roles + permissions
  for (const r of ROLES) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description, permissions: r.permissions },
      create: { name: r.name, description: r.description, permissions: r.permissions },
    });
    for (const perm of r.permissions) {
      await prisma.rolePermission.upsert({
        where: { roleId_module_action: { roleId: role.id, module: perm.module, action: perm.action } },
        update: {},
        create: { roleId: role.id, module: perm.module, action: perm.action },
      });
    }
  }

  // Currencies
  for (const c of CURRENCIES) {
    await prisma.currency.upsert({ where: { code: c.code }, update: c, create: c });
  }

  // Payment gateways
  for (const g of GATEWAYS) {
    await prisma.paymentGateway.upsert({ where: { slug: g.slug }, update: g, create: g });
  }

  // Integration slots (disabled, no config)
  for (const i of INTEGRATIONS) {
    await prisma.integration.upsert({
      where: { category_provider: { category: i.category, provider: i.provider } },
      update: {},
      create: { category: i.category, provider: i.provider, enabled: false },
    });
  }

  // Admin bootstrap from env (never hardcoded)
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (email && password) {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.upsert({
      where: { email },
      update: { role: "ADMIN", status: "ACTIVE" },
      create: { name: "Administrator", email, passwordHash, role: "ADMIN", status: "ACTIVE", emailVerifiedAt: new Date() },
    });
    console.log(`[seed] admin ready: ${email}`);
  } else {
    console.log("[seed] ADMIN_EMAIL/ADMIN_PASSWORD not set — skipping admin bootstrap");
  }

  // Optional real demo data (opt-in). Fully DB-backed, exercised by the app.
  if (process.env.SEED_DEMO === "true") {
    await seedDemo(prisma);
  } else {
    console.log("[seed] SEED_DEMO not enabled — skipping demo data");
  }

  console.log("[seed] done");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());