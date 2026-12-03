# WebServicers

Unified **Next.js 15 + React 19 + TypeScript + Tailwind CSS v4 + Prisma / MySQL 8 (MariaDB)** modular monolith.

100% new code, **fully database-backed** — every entity is persisted in the database. **No mock or static content, and no demo data** is included in this build.

## Stack
- Next.js 15 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS v4 (`@tailwindcss/postcss`)
- Prisma ORM + MySQL 8 / MariaDB
- Inbuilt **email + password SSO** (primary) with optional Google / GitHub OAuth
- DB-backed sessions (HTTP-only), bcrypt password hashing, optional TOTP 2FA
- Central encrypted **Integration vault** (single source of credentials)
- Double-submit CSRF + same-origin protection on all mutations

## Features
- **Marketing site** — home, services (list + detail), blog, knowledge base, login, forgot/reset password.
- **Customer dashboard** — orders, invoices (PDF download), balance, profile, support tickets.
- **Admin console** — orders, products (packages/add-ons/requirements/categories), billing, coupons, customers, users, support (tickets, predefined replies, custom fields/statuses, notifications), knowledge base, integrations.
- **Auth** — inbuilt email/password login, Google/GitHub OAuth, DB-backed password reset, optional TOTP 2FA verification, role-based access (USER / STAFF / ADMIN).

## Layout
```
src/
  app/
    layout.tsx              # root layout (fonts + metadata)
    globals.css             # design system (marketing + workspace tokens)
    (marketing)/            # public site
    (portal)/dashboard/     # customer portal
    (admin)/admin/          # admin console
    api/                    # auth, health, integrations, invoices
  components/{ui,marketing,shell}/
  lib/                      # constants, types, validators, formatters, http
  server/
    env.ts db.ts crypto.ts api-helpers.ts
    auth/                   # session, password, totp, rbac, reset, oauth
    admin/ dashboard/ marketing/ integrations/
prisma/
  schema.prisma             # DB schema
  seed.ts                   # roles, currencies, gateways, integration slots, admin bootstrap
```

## Getting started (production)
```bash
npm ci
cp .env.example .env.local      # fill DATABASE_URL, secrets, ADMIN_EMAIL/ADMIN_PASSWORD
npm run db:generate
npm run db:push                 # create tables
npm run db:seed                 # reference data + first admin (from env)
npm run build
npm run start                   # NODE_ENV=production
```

### Environment variables
See `.env.example`. Required: `DATABASE_URL`, `SESSION_SECRET`, `ENCRYPTION_KEY`, `NEXT_PUBLIC_APP_URL`. Generate secrets with `openssl rand -hex 32`.

### cPanel / CloudLinux / LiteSpeed
Use Node.js App (Passenger) with `npm ci && npm run build`, set the environment variables in the panel, and run `npm run db:push && npm run db:seed` once. Point the app root at this directory.

## Security notes
- Every admin/user API enforces `requireAuth(roles)` — no unauthenticated admin routes.
- Double-submit **CSRF** (`x-csrf-token` vs `ws_csrf` cookie) + same-origin checks on mutations.
- No hardcoded credentials; the first admin is bootstrapped from env vars.
- Secrets encrypted at rest (AES-256-GCM) and masked in API responses.
- Passwords hashed with bcrypt (cost 12); sessions are DB-backed and HTTP-only.

## Data
This repository ships **no demo or seed content** beyond reference data (RBAC roles, currencies, payment gateways, integration slots) and the env-defined administrator. All business data is created through the application at runtime.