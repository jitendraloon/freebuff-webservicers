# 07 — Updated Requirements & Architecture Directives

These directives supersede any conflicting guidance in prior docs. Any AI agent building the new project must follow them.

## 1. No Mock / Static Data
- Every page, widget, and feature must be backed by live database/API data.
- No hardcoded JSON, dummy placeholders, or client-side mock stores (e.g., `portal-store.ts` style).
- All CRUD must persist to the database and reflect immediately.

## 2. Separate Development and Production Directories
- Maintain two distinct directories/environments: `development/` (editable) and `production/` (read-only for final results).
- Only `development` is modified during work; `production` receives final, tested builds for push to GitHub or live server.
- Never edit production directly.

## 3. Central Integration Hub
- All third-party/API integrations are managed in one central Integrations page.
- Authentication credentials (API keys, secrets, tokens) are stored and managed only there — no duplicate credential fields anywhere else.
- Feature modules may store their own non-auth configuration, but must reference the central integration for auth.
- Integrations should have their own icons.

## 4. Frontend Fully Backend-Connected & Automated
- Navbar, checkout, cart, service/product pages must be driven by the database.
- Admin changes to products/services reflect on the frontend automatically.
- Creating a product in admin auto-creates its frontend service page.
- Logged-in users see dashboard instead of sign-in; buyers go directly to checkout.
- No static frontend pages.

## 5. Modular App/Module System (under Integrations)
- Integrations page has two tabs:
  - A. Integrations: all centralized integrations.
  - B. Apps & Modules: list of all systems (products, SMM, SEO suite, support, etc.) with enable/disable toggles.
- Modules can be turned on/off from admin; disabled modules hide their routes/UI.
