import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import type { NavService } from "./Navbar";

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Sitemap", href: "/sitemap" },
];

export function Footer({ services }: { services: NavService[] }) {
  // Split services into two columns for the footer.
  const mid = Math.ceil(services.length / 2);
  const columns = [services.slice(0, mid), services.slice(mid)];
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--ws-border-color)] bg-white/70 backdrop-blur-md text-[var(--ws-text-primary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-4 flex flex-col justify-between gap-6">
            <div>
              <Link href="/" className="inline-flex items-center gap-2.5 group">
                <span className="h-8 w-8 rounded-xl bg-[var(--ws-foreground)] text-white flex items-center justify-center font-semibold text-sm tracking-tight group-hover:bg-[var(--ws-brand-lilac-deep)] transition-colors">
                  W
                </span>
                <span className="font-semibold text-base tracking-tight text-[var(--ws-text-primary)]">WebServicers</span>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-[var(--ws-text-secondary)] max-w-sm">
                Websites, SEO, local listings, analytics, and managed paid growth—engineered to compound together with one team and one monthly invoice.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/services" className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ws-foreground)] text-white px-4 py-2.5 text-sm font-medium hover:bg-[var(--ws-brand-lilac-deep)] transition-colors shadow-sm">
                  Explore Services
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/login" className="inline-flex items-center rounded-full border border-[var(--ws-border-color)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--ws-text-primary)] hover:border-[var(--ws-brand-lilac)] transition-colors">
                  Sign in
                </Link>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 text-xs text-[var(--ws-text-secondary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--ws-brand-lilac-deep)] shrink-0" />
              <span>Transparent monthly reporting and secure SSO access.</span>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {columns.map((col, i) => (
              <div key={i}>
                <h3 className="font-mono-label text-[var(--ws-text-primary)] mb-4">{i === 0 ? "Services" : "More Services"}</h3>
                <ul className="space-y-2.5">
                  {col.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="text-sm text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] transition-colors">
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h3 className="font-mono-label text-[var(--ws-text-primary)] mb-4">Resources</h3>
              <ul className="space-y-2.5">
                <li><Link href="/services" className="text-sm text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] transition-colors">All Services</Link></li>
                <li><Link href="/blog" className="text-sm text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] transition-colors">Blog</Link></li>
                <li><Link href="/kb" className="text-sm text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] transition-colors">Knowledge Base</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-mono-label text-[var(--ws-text-primary)] mb-4">Account</h3>
              <ul className="space-y-2.5">
                <li><Link href="/login" className="text-sm text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] transition-colors">Sign in</Link></li>
                <li><Link href="/dashboard" className="text-sm text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] transition-colors">Dashboard</Link></li>
                <li><Link href="/forgot-password" className="text-sm text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] transition-colors">Reset Password</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[var(--ws-border-color)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--ws-text-secondary)]">
          <p>© {year} WebServicers. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-[var(--ws-text-primary)] transition-colors">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;