# WebServicers (fresh rebuild)

Unified **Next.js 15 + React 19 + TypeScript + Tailwind v4 + Prisma / MySQL 8 (MariaDB)** modular monolith.
100% new code. Same design language and behaviour as the reference app, with a reduced feature set and **no mock/static data** — every entity is persisted in the database.

## Stack
- Next.js 15 (App Router), React 19, TypeScript (strict)
- Tailwind CSS v4 (`@tailwindcss/postcss`)
- Prisma ORM + MySQL 8 / MariaDB
- SSO login (Google + GitHub) with DB-backed sessions, bcrypt, TOTP 2FA
- Central encrypted **Integration vault** (single source of credentials)

## Layout
```
src/
  app/
    layout.tsx          # root layout (fonts + metadata)
    globals.css         # design system (marketing + workspace tokens, cpki-* primitives)
    page.tsx            # foundation placeholder
    api/
      health/           # liveness + DB check
      auth/             # oauth start/callback, me, logout, csrf
      integrations/     # central vault API (admin only)
  components/ui/        # (next milestone) Button, Card, Badge, Input, Tabs, Modal, DataTable...
  lib/                  # constants, types, validators, formatters, site-url
  server/
    env.ts db.ts crypto.ts api-helpers.ts
    auth/               # session, password, totp, rbac, oauth
    integrations/vault.ts
prisma/
  schema.prisma         # DB-only schema for the requested scope
  seed.ts               # roles, currencies, gateways, integration slots
```

## Getting started
```bash
npm install
cp .env.example .env.local   # fill DATABASE_URL, ENCRYPTION_KEY (openssl rand -hex 32), secrets
npm run db:generate
npm run db:push              # create tables
npm run db:seed              # roles + reference data (no mock content)
npm run dev
```

## Security notes (fixed vs. reference)
- Every admin/user API enforces `requireAuth(roles)` — no unauthenticated admin routes.
- Double-submit **CSRF** (`x-csrf-token` vs `ws_csrf` cookie) + same-origin checks on mutations.
- No hardcoded credentials; admin bootstrap is env-driven.
- Secrets encrypted at rest (AES-256-GCM) and masked in API responses.

## Status
**Milestone 1 (Foundation) complete.** Next: marketing frontend, then user dashboard, then admin panel.