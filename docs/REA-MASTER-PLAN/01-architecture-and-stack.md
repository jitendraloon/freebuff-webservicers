# WebServicers — Architecture & Stack

**Part of:** REA Master Plan (`/docs/REA-MASTER-PLAN/00-master-index.md`)  
**Document:** 01 of 7

---

## 1. Technology stack

| Layer | Technology | Version / notes |
|-------|-----------|-----------------|
| Runtime | Node.js | 20.x / 22.x recommended; `server.js` sets `process.chdir(__dirname)` |
| Web framework | Next.js | 15.1.0, App Router, Turbopack dev (`next dev --turbopack`) |
| UI library | React | 19.0.0 + react-dom |
| Language | TypeScript | 5.7.0, strict (`tsconfig.json`) |
| Styling | Tailwind CSS | 4.0.0 (PostCSS v4), `postcss.config.mjs` |
| Icons | lucide-react | 0.469.0 |
| ORM | Prisma | 6.2.0 (`@prisma/client` + `prisma`) |
| Database | MySQL / MariaDB | Single provider `mysql`; `schema.prisma` and identical `schema.mysql.prisma` |
| Password hashing | bcryptjs | 12 salt rounds |
| JWT / crypto | jose | 6.0.0 (declared dependency) |
| QR codes | qrcode | 1.5.4 |
| Validation | zod | 3.24.0 |
| Lint | ESLint | 9 + `eslint-config-next` |
| Build output | `.next` (dev: `.next-dev`) | Optional standalone via `NEXT_STANDALONE=true` |
| Package manager | npm | `package-lock.json` present |

## 2. Entry points & runtime

### `server.js` (primary HTTP server)
- Node `http.createServer` wrapper that bootstraps the Next.js app and delegates every request to `nextHandle`.
- Runs `process.chdir(__dirname)` so cPanel/LiteSpeed always executes from the app root.
- Auto-loads `.env.local` then `.env` into `process.env`.
- Fallback defaults when env is missing: `DATABASE_URL = file:dev.db` (only if schema is not MySQL), `JWT_SECRET = "webservicers-super-secure-jwt-key-default-2026"`, `NEXTAUTH_SECRET = JWT_SECRET`.
- Restores `+x` bits on `node_modules/.bin`, `@prisma`, `prisma` binaries on Linux (zip-extraction permission recovery).
- Ensures `shared/storage/{uploads,backups,logs}` directories exist.
- Resolves the active release directory via `current` symlink or `active-release.json` pointer (used by the updater).
- `healNextArtifacts()`: self-heals `.next/routes-manifest.json`, `required-server-files.json`, and `preview-props.json` for cPanel/CloudLinux/LiteSpeed.
- Diagnostic endpoints: `/health`, `/_health`, `/cpanel-status` return JSON server status.
- On startup failure serves an HTML diagnostic page and logs to `cpanel_error.log`.
- `uncaughtException` / `unhandledRejection` are logged to `cpanel_error.log`.

### `app.js`
- Thin alias: `module.exports = require("./server.js")`. cPanel alternative entrypoint when "Application startup file" is set to `app.js`.

### `next.config.mjs`
- `distDir` = `.next-dev` in development, `.next` in production.
- `output: "standalone"` when `NEXT_STANDALONE=true`.
- `outputFileTracingRoot` = project root.
- `poweredByHeader: false`, `reactStrictMode: true`.
- Image formats: avif, webp.
- `serverActions.bodySizeLimit: "4mb"`.

## 3. Directory layout

```
src/
  app/                      Next.js App Router
    (marketing)/            Public marketing site (pages, blog, services, legal)
    (portal)/               Customer dashboard (orders, invoices, SMM, SEO, tickets, wallet, profile, 2FA, ...)
    (admin)/                Staff/admin console (users, staff, billing, backups, updates, support, store, ...)
    api/                    70 Route handlers (REST/Webhook)
    layout.tsx, globals.css
  components/
    ui/                     Shared primitive UI (Button, Card, DataTable, Modal, Tabs, ...)
    shell/                  DashboardShell, AdminShell, Sidebar, Topbar (portal + admin + marketing)
    marketing/              Navbar, Footer, ServiceIcon, ServiceDetailView
  data/
    services.ts             16-service mock catalog (SERVICES, CURRENCY_RATES, helpers)
  lib/
    types.ts, constants.ts, validators.ts, formatters.ts, site-url.ts, blog-data.ts, admin-types.ts
  server/
    db.ts                   PrismaClient singleton + `db` proxy + `prisma` alias
    env.ts                  ensureEnvLoaded() (auto-runs on import)
    auth/                   session.ts, password.ts, rbac.ts, totp.ts, oauth.ts
    crypto.ts               encrypt/decrypt (used for TOTP secret at rest)
    api-helpers.ts          parseJsonBody, requireAuth, toJsonSafe, writeAuditLog, handleApiError, ...
    updater/                bootstrap.ts, runner.ts, verifier.ts, provider-manager.ts, migration-runner.ts,
                            backup-service.ts, backup-manager.ts, hosting-adapter.ts, keys/release-pubkey.pem,
                            types.ts, semver.ts, providers/{s3-compatible,github,manual}.ts
    integrations/           vault.ts, storage.ts, sms.ts, mail.ts, captcha.ts, aws-sigv4.ts, ai.ts
    payments/               registry.ts
    queue/                  worker.ts
    smm/                    perfectpanel.ts
    seo/                    providers.ts
    install/                guard.ts
    server/                 sitemap? (database dump)
    cron/tick.ts
prisma/
    schema.prisma           Canonical data model (MySQL)
    schema.mysql.prisma     Identical copy
    seed.ts                 Role/user/catalog/gateway/currency/integration seeding
scripts/
storage/
updater/
.env, .env.example
package.json, next.config.mjs, tsconfig.json, kilo.jsonc
```

## 4. Route groups

| Group | Path prefix | Audience | Auth |
|-------|-------------|----------|------|
| `(marketing)` | `/` (public) | Visitors / leads | Public (middleware allow-list) |
| `(portal)` | `/dashboard/*` | Customers | `ws_session` cookie; redirect to `/login` |
| `(admin)` | `/admin/*` | Staff / admins | `ws_session` cookie + server-side role checks |

## 5. Request lifecycle

1. cPanel Passenger / Node starts `server.js`.
2. `server.js` loads env, heals `.next` artifacts, prepares Next.js in the background, then listens on `PORT` (default `3000`) or Passenger socket.
3. Next.js `middleware.ts` runs first (matcher: all non-static paths).
   - Public paths are allowed through (see `02-routes-and-endpoints.md`).
   - For `/dashboard` or `/admin` without a `ws_session` cookie → 302 redirect to `/login?redirect=<path>`.
   - Admin routes additionally require server-side role enforcement in pages/layouts/API handlers.
4. App Router resolves `page.tsx` (SSR/RSC) or `route.ts` (API).
5. API handlers use `src/server/api-helpers.ts`: `parseJsonBody` → `requireAuth` → business logic → `toJsonSafe` → `NextResponse.json`. Errors go through `handleApiError`; DB-outage errors return `503 { fallback: true }`.
6. Every Prisma call goes through `db` proxy (`src/server/db.ts`), which lazily (re)connects to the current `DATABASE_URL` — allowing the installer to wire the DB after boot.

## 6. Release / updater architecture (automated platform updates)

Components under `src/server/updater/`:

| Module | Responsibility |
|--------|----------------|
| `bootstrap.ts` | `ReleaseBootstrapManager`: resolves active release (symlink `current` → pointer `active-release.json` → legacy root), ensures `shared/storage/`, atomic release activation, prunes old releases (keeps active + last N) |
| `runner.ts` | `UpdateRunner`: executes update jobs in background, logs progress, heartbeat |
| `verifier.ts` | `ReleaseVerifier`: Ed25519 signature verification of release packages (`keys/release-pubkey.pem`) |
| `provider-manager.ts` | `UpdateProviderManager`: downloads release packages from multiple providers with fallback (GitHub, S3-compatible, manual) |
| `migration-runner.ts` | `MigrationRunner`: runs `prisma migrate` / `prisma db push` as part of an update |
| `backup-service.ts` | `BackupService`: database dumps, records `SystemBackup`, prunes old backups |
| `backup-manager.ts` | Backup orchestration (schedules, run, restore, download, verify, settings) |
| `hosting-adapter.ts` | Hosting-specific hooks (touch `tmp/restart.txt`, `.htaccess`) |
| `provider/` | `github-provider.ts`, `s3-compatible-provider.ts`, `manual-provider.ts` |

Update API surface (all under `/api/admin/updates/*`): check, providers, install, status, logs, cancel, rollback, reset, upload.  
Install flow: `/api/install/{check,database,admin,finalize}`.

## 7. Job queue & cron

- `JobQueue` Prisma model: `queueName`, `payload` (JSON), `status` (PENDING/RUNNING/COMPLETED/FAILED/DEAD), `attempts`, `maxAttempts`, `runAfter`, `lockedAt`, `lastError`, `completedAt`. Indexed on `[queueName, status, runAfter]`.
- `src/server/queue/worker.ts` — queue worker (consumes `JobQueue`).
- SMM orders enqueue a `smm_dispatch` job (`POST /api/smm/orders`).
- Cron endpoint: `POST /api/cron/tick` (protected by `CRON_SECRET`), invoked by `src/server/cron/tick.ts`.
- SEO prompt trackers run on `PromptFrequency` (DAILY/WEEKLY/BIWEEKLY/MONTHLY).

## 8. Storage

- Shared persistent root: `<appRoot>/shared/storage/`
  - `uploads/` — user media uploads
  - `backups/` — system/database backups
  - `logs/` — application logs
- Media model (`Media`): `filename`, `path`, `mimeType`, `sizeBytes`, `driver` (default `"local"`), `uploadedBy`.
- Integration storage providers seeded: `local` (enabled), `ftp`, `r2`, `s3` (all disabled by default).

## 9. Environment variables (`.env.example`)

| Variable | Example / default | Purpose |
|----------|-------------------|---------|
| `DATABASE_URL` | `mysql://root:root@localhost:3306/webservicers` | Primary DB |
| `SESSION_SECRET` | `devsecret1234567890abcdef` | Session signing |
| `ENCRYPTION_KEY` | `devencr1234567890abcdef` | At-rest encryption (TOTP secrets, gateway config) |
| `CRON_SECRET` | `devcron` | Cron endpoint authorization |
| `NEXT_PUBLIC_APP_URL` | `https://dash.webservicers.com` | Public app URL |
| `NEXT_PUBLIC_APP_NAME` | `WebServicers` | App name |
| `NODE_ENV` | `development` | Runtime mode |
| `UPDATER_GITHUB_OWNER` | `jitendraloon` | Updater GitHub owner |
| `UPDATER_GITHUB_REPO` | `webservicers-releases` | Updater GitHub repo |
| `UPDATER_RELEASE_CHANNEL` | `stable` | Release channel |

---

*Next document: `02-routes-and-endpoints.md`.*