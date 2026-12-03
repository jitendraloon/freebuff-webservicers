import Link from "next/link";
import { ArrowRight, BookOpen, Check, Layers, Sparkles } from "lucide-react";
import { formatMoney } from "@/lib/formatters";
import { listFeaturedServices, getPlatformStats } from "@/server/marketing/data";

export const dynamic = "force-dynamic";

export default async function MarketingHomePage() {
  const [services, stats] = await Promise.all([listFeaturedServices(6), getPlatformStats()]);

  return (
    <div className="pb-24">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-16 pb-12 lg:pt-24">
        <div className="max-w-3xl">
          <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full bg-white/60 px-2.5 py-1 text-[11px] text-[var(--ws-brand-lilac-deep)] border border-[var(--ws-border-color)]">
            <Sparkles className="h-3 w-3" />
            One team · one monthly invoice
          </span>
          <h1 className="display-title mt-6 text-4xl sm:text-6xl text-[var(--ws-text-primary)]">
            Build, promote &amp; measure your <span className="hero-emphasis">growth</span> in one place.
          </h1>
          <p className="mt-5 max-w-xl text-[15px] sm:text-lg leading-relaxed text-[var(--ws-text-secondary)]">
            Website design, SEO, local listings, analytics, and managed paid acquisition—engineered to compound together without juggling multiple agencies.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/services" className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ws-foreground)] text-white px-5 py-2.5 text-sm font-medium hover:bg-[var(--ws-brand-lilac-deep)] transition-colors shadow-sm">
              Explore Services
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="inline-flex items-center rounded-full border border-[var(--ws-border-color)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--ws-text-primary)] hover:border-[var(--ws-brand-lilac)] transition-colors">
              Sign in to Dashboard
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4 max-w-3xl">
          {[
            { label: "Services", value: stats.serviceCount },
            { label: "Categories", value: stats.categoryCount },
            { label: "Playbooks", value: stats.publishedPosts },
            { label: "Help Articles", value: stats.publishedArticles },
          ].map((s) => (
            <div key={s.label} className="surface-card rounded-2xl p-5">
              <div className="text-2xl font-semibold font-mono text-[var(--ws-text-primary)] tabular-nums">{s.value}</div>
              <div className="mt-1 text-xs text-[var(--ws-text-secondary)]">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Services */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono-label text-[var(--ws-brand-lilac-deep)]">Featured</span>
            <h2 className="display-title mt-2 text-3xl sm:text-4xl text-[var(--ws-text-primary)]">Services that move the needle.</h2>
          </div>
          <Link href="/services" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ws-brand-lilac-deep)] hover:underline">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {services.length === 0 ? (
          <div className="surface-card rounded-3xl p-12 text-center">
            <Layers className="h-8 w-8 text-[var(--ws-brand-lilac-deep)] mx-auto" />
            <p className="mt-3 text-base font-medium text-[var(--ws-text-primary)]">No services published yet.</p>
            <p className="mt-1 text-sm text-[var(--ws-text-secondary)]">Services added in the admin catalog will appear here automatically.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => (
              <div key={s.id} className="surface-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--ws-brand-lilac-soft)] text-[var(--ws-brand-lilac-deep)]">
                      <Layers className="h-5 w-5" />
                    </div>
                    <div className="text-right">
                      {s.categoryName ? (
                        <span className="inline-block rounded-full bg-[#fcfbf7] border border-[var(--ws-border-color)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ws-text-secondary)]">{s.categoryName}</span>
                      ) : null}
                      {s.priceFromCents !== null ? (
                        <p className="mt-1.5 text-lg font-semibold text-[var(--ws-text-primary)] tabular-nums">
                          {formatMoney(s.priceFromCents, "USD")}
                          {s.billingCycle ? <span className="text-xs font-normal text-[var(--ws-text-secondary)]">/{s.billingCycle.toLowerCase()}</span> : null}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-[var(--ws-text-primary)]">{s.name}</h3>
                  {s.shortDescription ? <p className="mt-2 text-sm text-[var(--ws-text-secondary)] leading-relaxed line-clamp-3">{s.shortDescription}</p> : null}
                  {s.packages[0]?.features?.length ? (
                    <ul className="mt-5 space-y-2 border-t border-[var(--ws-border-color)] pt-4">
                      {s.packages[0].features.slice(0, 3).map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs text-[var(--ws-text-primary)]">
                          <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#087858]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <div className="mt-6 pt-4 border-t border-[var(--ws-border-color)] flex items-center justify-between gap-3">
                  <Link href={`/services/${s.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ws-foreground)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--ws-brand-lilac-deep)] transition-colors">
                    Explore Service <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link href={`/services/${s.slug}#buy`} className="text-xs font-semibold text-[var(--ws-brand-lilac-deep)] hover:underline">
                    Buy now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Resources CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-16">
        <div className="bg-dark-enterprise rounded-3xl p-8 sm:p-12 text-white grid grid-cols-1 lg:grid-cols-2 gap-8 items-center border border-white/10">
          <div>
            <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-[var(--ws-brand-mint)]">
              <BookOpen className="h-3 w-3" />Resources
            </span>
            <h2 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight">Learn from the Marketing Journal and Help Center.</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75">Field-tested playbooks on SEO, paid ROAS, conversion design, and full-funnel attribution—plus step-by-step platform guides.</p>
          </div>
          <div className="flex flex-col sm:flex-row lg:justify-end gap-3">
            <Link href="/blog" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--ws-brand-mint)] text-[var(--ws-foreground)] px-5 py-3 text-sm font-semibold hover:bg-white transition-colors">
              Read the Blog <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/kb" className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 text-white px-5 py-3 text-sm font-semibold hover:bg-white/10 transition-colors">
              Browse Knowledge Base
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}