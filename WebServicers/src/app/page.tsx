import Link from "next/link";

/**
 * Foundation placeholder. Replaced by the marketing homepage in the next milestone.
 * Confirms the design system (marketing tokens + utilities) is wired up.
 */
export default function FoundationPage() {
  return (
    <div className="bg-copilot-gradient min-h-screen">
      <header className="sticky top-3 z-50 px-3 sm:px-6 pt-3">
        <div className="max-w-7xl mx-auto">
          <div className="glass-pill rounded-full px-5 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-xl bg-[var(--ws-foreground)] text-white flex items-center justify-center font-semibold text-sm">
                W
              </span>
              <span className="font-semibold text-base tracking-tight text-[var(--ws-text-primary)]">
                WebServicers
              </span>
            </div>
            <span className="font-mono-label text-[var(--ws-brand-lilac-deep)]">Foundation</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-24">
        <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full bg-white/60 px-2.5 py-1 text-[11px] text-[var(--ws-brand-lilac-deep)] border border-[var(--ws-border-color)]">
          Fresh rebuild
        </span>
        <h1 className="display-title mt-6 text-4xl sm:text-6xl text-[var(--ws-text-primary)]">
          Foundation is <span className="hero-emphasis">ready</span>.
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--ws-text-secondary)]">
          Next.js 15 + React 19 + TypeScript + Tailwind v4 + Prisma/MySQL. The exact design
          tokens, <code className="font-mono-label">cpki-*</code> primitives, SSO auth and the
          central integration vault are in place. No mock data — every entity is DB-backed.
        </p>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl">
          {[
            { t: "Design system", d: "Marketing + workspace tokens, cpki primitives" },
            { t: "SSO auth", d: "Google + GitHub OAuth, DB sessions, TOTP" },
            { t: "Integration vault", d: "One encrypted credential store" },
          ].map((c) => (
            <div key={c.t} className="surface-card rounded-2xl p-5">
              <div className="text-sm font-semibold text-[var(--ws-text-primary)]">{c.t}</div>
              <div className="mt-1 text-xs text-[var(--ws-text-secondary)]">{c.d}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/api/health"
            className="inline-flex items-center rounded-full bg-[var(--ws-foreground)] text-white px-5 py-2.5 text-sm font-medium hover:bg-[var(--ws-brand-lilac-deep)] transition-colors"
          >
            Health check
          </Link>
        </div>
      </main>
    </div>
  );
}