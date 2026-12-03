import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Check, Layers, Sparkles } from "lucide-react";
import { formatMoney } from "@/lib/formatters";
import { getServiceBySlug, getMarketingUser } from "@/server/marketing/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service not found — WebServicers" };
  return { title: `${service.name} — WebServicers`, description: service.shortDescription ?? undefined };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [service, user] = await Promise.all([getServiceBySlug(slug), getMarketingUser()]);
  if (!service) notFound();

  const popular = service.packages.find((p) => p.isPopular) ?? service.packages[0];
  const checkoutBase = `/dashboard/orders/new?product=${service.slug}`;

  return (
    <div className="pb-24">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-8">
        <Link href="/services" className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)]">
          <ArrowLeft className="h-4 w-4" /> All Services
        </Link>
        <div className="mt-6 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--ws-brand-lilac-soft)] text-[var(--ws-brand-lilac-deep)]">
              <Layers className="h-5 w-5" />
            </span>
            {service.categoryName ? (
              <span className="inline-block rounded-full bg-[#fcfbf7] border border-[var(--ws-border-color)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ws-text-secondary)]">{service.categoryName}</span>
            ) : null}
          </div>
          <h1 className="display-title mt-4 text-4xl sm:text-5xl text-[var(--ws-text-primary)]">{service.name}</h1>
          {service.shortDescription ? <p className="mt-4 text-lg text-[var(--ws-text-secondary)] leading-relaxed">{service.shortDescription}</p> : null}
          {popular ? (
            <p className="mt-4 text-2xl font-semibold font-mono text-[var(--ws-text-primary)]">
              {formatMoney(popular.priceCents, "USD")}
              <span className="text-sm font-normal text-[var(--ws-text-secondary)]">/{popular.billingCycle.toLowerCase()}</span>
            </p>
          ) : null}
        </div>
      </section>

      {service.description ? (
        <section className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="surface-card rounded-3xl p-6 sm:p-8 text-sm leading-relaxed text-[var(--ws-text-primary)] whitespace-pre-wrap">{service.description}</div>
        </section>
      ) : null}

      {/* Packages */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-12">
        <h2 className="display-title text-2xl sm:text-3xl text-[var(--ws-text-primary)] mb-8">Choose your package</h2>
        {service.packages.length === 0 ? (
          <div className="surface-card rounded-3xl p-10 text-center text-sm text-[var(--ws-text-secondary)]">No packages available. Contact us to get started.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {service.packages.map((pkg) => {
              const isPopular = pkg.isPopular;
              const target = `${checkoutBase}&package=${pkg.id}`;
              const checkoutHref = user ? target : `/login?next=${encodeURIComponent(target)}`;
              return (
                <div key={pkg.id} className={`surface-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative ${isPopular ? "ring-2 ring-[var(--ws-brand-lilac-deep)]" : ""}`}>
                  {isPopular ? (
                    <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-[var(--ws-brand-lilac-deep)] px-3 py-1 text-[10px] font-semibold text-white">
                      <Sparkles className="h-3 w-3" />Most popular
                    </span>
                  ) : null}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-semibold text-[var(--ws-text-primary)]">{pkg.name}</h3>
                      <span className="rounded-full bg-[var(--ws-brand-lilac-soft)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--ws-brand-lilac-deep)]">{pkg.tier}</span>
                    </div>
                    <p className="mt-3 text-2xl font-semibold font-mono text-[var(--ws-text-primary)]">
                      {formatMoney(pkg.priceCents, "USD")}
                      <span className="text-xs font-normal text-[var(--ws-text-secondary)]">/{pkg.billingCycle.toLowerCase()}</span>
                    </p>
                    {pkg.setupFeeCents > 0 ? <p className="text-[11px] text-[var(--ws-text-secondary)]">+ {formatMoney(pkg.setupFeeCents, "USD")} setup</p> : null}
                    {pkg.features?.length ? (
                      <ul className="mt-5 space-y-2 border-t border-[var(--ws-border-color)] pt-4">
                        {pkg.features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-xs text-[var(--ws-text-primary)]">
                            <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#087858]" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  <div id={isPopular ? "buy" : undefined} className="mt-6 pt-4 border-t border-[var(--ws-border-color)]">
                    <Link href={checkoutHref} className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--ws-foreground)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--ws-brand-lilac-deep)] transition-colors">
                      Buy now <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Requirements + Addons */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="surface-card rounded-3xl p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-[var(--ws-text-primary)] mb-4">What we need from you</h2>
          {service.requirements.length === 0 ? (
            <p className="text-sm text-[var(--ws-text-secondary)]">No specific requirements—our team will guide you after checkout.</p>
          ) : (
            <ul className="space-y-2.5">
              {service.requirements.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-[var(--ws-text-primary)]">{r.label}{r.required ? <span className="text-[var(--ws-brand-red)]"> *</span> : null}</span>
                  <span className="text-xs text-[var(--ws-text-secondary)] capitalize">{r.fieldType.toLowerCase()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface-card rounded-3xl p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-[var(--ws-text-primary)] mb-4">Optional add-ons</h2>
          {service.addons.length === 0 ? (
            <p className="text-sm text-[var(--ws-text-secondary)]">No add-ons available for this service.</p>
          ) : (
            <ul className="space-y-2.5">
              {service.addons.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <span className="text-[var(--ws-text-primary)]">{a.name}</span>
                    {a.description ? <p className="text-[11px] text-[var(--ws-text-secondary)]">{a.description}</p> : null}
                  </div>
                  <span className="font-mono font-medium shrink-0">{formatMoney(a.priceCents, "USD")}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}