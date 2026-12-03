# 07 — Phased Execution Plan (Milestones)

This document divides the REA master plan into phased, milestone-driven work so an AI agent can execute one section at a time. Each phase references the detailed spec docs and external URLs.

## Phase 0 — Foundation & Environment
- Milestone 0.1: Repo scaffold, dev/prod dirs, env setup. Ref: `00`, `05`
- Milestone 0.2: Database + Prisma schema push. Ref: `05`, `03`
- Milestone 0.3: Auth/session/RBAC baseline. Ref: `04`
- External: Next.js docs, Prisma docs

## Phase 1 — Design System & Shared UI
- Milestone 1.1: Tokens, CSS vars, Tailwind config. Ref: `01`
- Milestone 1.2: Component library (buttons, cards, forms, modals). Ref: `01`
- Milestone 1.3: Layouts (marketing, portal, admin). Ref: `01`, `02`/`03`/`04`
- External: Tailwind v4 docs

## Phase 2 — Public Frontend (No Mock Data)
- Milestone 2.1: Home, services catalog from DB. Ref: `02`, `05`
- Milestone 2.2: Service detail pages auto-generated from products. Ref: `02`, `05`
- Milestone 2.3: Cart + checkout (logged-in redirect). Ref: `02`, `04`
- Milestone 2.4: Blog/CMS from DB. Ref: `02`, `05`
- External: none

## Phase 3 — User Dashboard
- Milestone 3.1: Auth flows (login/register/2FA). Ref: `03`, `04`
- Milestone 3.2: Orders, invoices, wallet. Ref: `03`, `05`
- Milestone 3.3: SMM panel (PerfectPanel API). Ref: `03`, external https://demo.perfectpanel.com/api
- Milestone 3.4: SEO workspace (Open SEO inspiration). Ref: `03`, external https://github.com/every-app/open-seo

## Phase 4 — Admin Panel
- Milestone 4.1: Commerce (products, orders, customers). Ref: `04`, `05`
- Milestone 4.2: Billing, payments, gateways. Ref: `04`, `05`
- Milestone 4.3: Integrations hub + module toggles. Ref: `04`, `05`, updated requirements
- Milestone 4.4: SEO ops, SMM ops, CRM. Ref: `04`

## Phase 5 — Integrations & Modularity
- Milestone 5.1: Central integration hub (auth creds only there). Ref: `05`, `07`
- Milestone 5.2: App/module enable-disable. Ref: `04`, `07`
- Milestone 5.3: Webhooks, job queue, cron. Ref: `05`

## Phase 6 — Hardening & Production
- Milestone 6.1: Bug fixes, security, validation. Ref: `06`
- Milestone 6.2: Testing, error/loading states. Ref: `06`
- Milestone 6.3: Build, deploy, smoke test. Ref: `00`, `05`

## References
- Docs: `/docs/REA-MASTER-PLAN/00..06`
- SMM: https://demo.perfectpanel.com/api
- SEO: https://github.com/every-app/open-seo
- Live app: http://localhost:3000
