# WebServicers — REA Master Plan (Index)

**Project:** WebServicers (`webservicers`, v1.0.14)  
**Scope:** Full reverse-engineering / architecture master plan for the codebase.  
**Location:** `/docs/REA-MASTER-PLAN/`  
**Status:** Complete — 8 modular documents.

---

## Purpose

This master plan is the authoritative, modular reference for anyone reverse-engineering, auditing, extending, or operating the WebServicers codebase. It is produced by a thorough static inspection of the repository (258 Next.js pages, 70 API routes, Prisma/MySQL data layer, cPanel-targeted runtime). Every document is self-contained and cross-references the others.

## Codebase snapshot

| Fact | Detail |
|------|--------|
| Framework | Next.js 15 (App Router, Turbopack), React 19, TypeScript |
| ORM / DB | Prisma Client + MySQL / MariaDB (single `schema.prisma` + `schema.mysql.prisma`) |
| Styling | Tailwind CSS v4 |
| Package name | `webservicers` (private) |
| Entry points | `server.js` (HTTP + self-healing), `app.js` (cPanel alias → `server.js`) |
| Config | `next.config.mjs`, `tsconfig.json`, `kilo.jsonc` (REA MCP), `.env` |
| Deployment target | cPanel / Phusion Passenger / LiteSpeed; optional Next.js standalone output |
| Route groups | `(marketing)`, `(portal)`, `(admin)` |
| Pages | 258 `page.tsx` files |
| API routes | 70 `route.ts` files under `src/app/api/` |
| Layouts | 6 `layout.tsx` files |
| Prisma models | 32 models across 7 logical groups (A–G + infrastructure) |
| Seed users | `admin@webservicers.com` / `Admin@123456` ; `client@webservicers.com` / `Client@123456` |
| Session cookie | `ws_session` (HttpOnly, SameSite=lax, 30-day TTL) |

## Document map

| File | Title | Contents |
|------|-------|----------|
| `00-master-index.md` | Master Index | This file: purpose, snapshot, document map, conventions, entry points |
| `01-architecture-and-stack.md` | Architecture & Stack | Tech stack, directory layout, request lifecycle, release/updater architecture, job queue & cron, storage |
| `02-routes-and-endpoints.md` | Routes & Endpoints | Marketing, portal, and admin page routes; all 70 API routes grouped by domain with method/auth; middleware public paths |
| `03-data-models-and-schema.md` | Data Models & Schema | Prisma enums (23), all 32 models with fields/relations/indexes, seed data (users, roles, categories, gateways, currencies, integrations) |
| `04-auth-sessions-rbac.md` | Auth, Sessions & RBAC | Session lifecycle, password hashing, TOTP 2FA, OAuth, RBAC (`requireRole`/`hasPermission`), API helpers, middleware guards |
| `05-features-and-modules.md` | Features & Modules | Marketing catalog, portal dashboard, SMM panel, payments, orders, CRM, SEO suite, admin console, installer, updater, health/cron, AI/copilot, affiliates |
| `06-mock-data-seed-bugs.md` | Mock Data, Seed & Known Bugs | Client-side mock store (`portal-store.ts`), services catalog (`services.ts`), blog data, Prisma seed (`seed.ts`), and a catalog of observed bugs/inconsistencies |
| `07-updated-requirements.md` | Updated Requirements & Directives | No mock/static data, separate dev/prod dirs, central integration hub, backend-connected frontend, modular app system |
## Conventions used

- Paths are relative to the repository root (`/workspace/app`).
- "Exact routes" means the literal URL path as defined in `src/app/**/route.ts` or `page.tsx`.
- API responses follow the `{ ok: boolean, data?: ..., error?: ... }` envelope where used; status codes are noted per route.
- Monetary values are stored as `BigInt` cents in Prisma and normalized to JSON-safe numbers via `toJsonSafe()`.
- `DB` refers to the active `DATABASE_URL` (MySQL/MariaDB), resolved dynamically by `src/server/db.ts`.

## How to use this plan

1. Start with `01-architecture-and-stack.md` to understand runtime and layout.
2. Use `02-routes-and-endpoints.md` to locate any HTTP surface area.
3. Use `03-data-models-and-schema.md` to understand persistence and relationships.
4. Use `04-auth-sessions-rbac.md` for authentication/authorization boundaries.
5. Use `05-features-and-modules.md` for feature-level behavior.
6. Use `06-mock-data-seed-bugs.md` for fixture data and known defects before changing code.
7. Read `07-updated-requirements.md` first for mandatory directives (no mock/static data, dev/prod separation, central integration hub, backend-connected frontend, modular apps).

---

*End of master index. See the companion documents for detail; start with `07-updated-requirements.md`.*