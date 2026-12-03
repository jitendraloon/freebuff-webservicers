"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  Sparkles,
  User,
  X,
} from "lucide-react";
import type { MarketingUser } from "@/server/marketing/data";

export interface NavService {
  name: string;
  slug: string;
  categoryName: string | null;
  shortDescription: string | null;
}

export interface NavbarProps {
  user: MarketingUser | null;
  services: NavService[];
}

export function Navbar({ user, services }: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<"services" | "account" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    function onClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  // Group services by category for the mega-menu.
  const groups = React.useMemo(() => {
    const map = new Map<string, NavService[]>();
    for (const s of services) {
      const key = s.categoryName ?? "Services";
      const list = map.get(key) ?? [];
      list.push(s);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [services]);

  const initials = (user?.name ?? "")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const signOut = async () => {
    setOpenMenu(null);
    try {
      const { apiFetch } = await import("@/lib/http");
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    window.location.href = "/";
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[var(--ws-dark-surface)] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-[13px]">
          <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-[var(--ws-brand-mint)]">
            <Sparkles className="h-3 w-3" />
            Ready to grow
          </span>
          <span className="text-white/80">One team, one monthly invoice.</span>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 font-medium text-[var(--ws-brand-mint)] hover:text-white transition-colors"
          >
            Explore services
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Floating Sticky Glass Pill Header */}
      <header ref={navRef} className="sticky top-3 z-50 px-3 sm:px-6 pt-3 pointer-events-none">
        <div className="max-w-7xl mx-auto pointer-events-auto relative">
          <div className="glass-pill rounded-full px-3 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-4">
            <Link href="/" onClick={closeAll} className="flex items-center gap-2.5 shrink-0 group">
              <span className="h-8 w-8 rounded-xl bg-[var(--ws-foreground)] text-white flex items-center justify-center font-semibold text-sm tracking-tight shadow-sm group-hover:bg-[var(--ws-brand-lilac-deep)] transition-colors">
                W
              </span>
              <span className="font-semibold text-[15px] sm:text-base tracking-tight text-[var(--ws-text-primary)]">
                WebServicers
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
              <button
                type="button"
                aria-expanded={openMenu === "services"}
                onClick={() => setOpenMenu((p) => (p === "services" ? null : "services"))}
                onMouseEnter={() => setOpenMenu("services")}
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  openMenu === "services"
                    ? "bg-[var(--ws-foreground)]/8 text-[var(--ws-text-primary)]"
                    : "text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] hover:bg-[var(--ws-foreground)]/5"
                }`}
              >
                Services
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${openMenu === "services" ? "rotate-180" : ""}`} />
              </button>
              <Link href="/blog" onClick={closeAll} className="px-3.5 py-2 rounded-full text-sm font-medium text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] hover:bg-[var(--ws-foreground)]/5 transition-colors">
                Blog
              </Link>
              <Link href="/kb" onClick={closeAll} className="px-3.5 py-2 rounded-full text-sm font-medium text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] hover:bg-[var(--ws-foreground)]/5 transition-colors">
                Knowledge Base
              </Link>
            </nav>

            <div className="hidden lg:flex items-center gap-2 shrink-0">
              {user ? (
                <>
                  <Link href="/dashboard" onClick={closeAll} className="px-3.5 py-2 rounded-full text-sm font-medium text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] hover:bg-[var(--ws-foreground)]/5 transition-colors">
                    Dashboard
                  </Link>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenMenu((p) => (p === "account" ? null : "account"))}
                      className="flex items-center gap-1.5 rounded-full border border-[var(--ws-border-color)] bg-white pl-1 pr-2.5 py-1 hover:bg-[var(--ws-background-warm)] transition-colors cursor-pointer"
                      aria-label="Account menu"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--ws-foreground)] text-[11px] font-semibold text-white">{initials || "U"}</span>
                      <span className="text-sm font-medium text-[var(--ws-text-primary)] max-w-[120px] truncate">{user.name}</span>
                      <ChevronDown className="h-3 w-3 text-[var(--ws-text-secondary)]" />
                    </button>
                    {openMenu === "account" && (
                      <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[var(--ws-border-color)] bg-white/95 backdrop-blur-xl shadow-2xl p-1.5">
                        <div className="px-3 py-2 border-b border-[var(--ws-border-color)] mb-1">
                          <div className="text-sm font-semibold text-[var(--ws-text-primary)] truncate">{user.name}</div>
                          <div className="text-[11px] text-[var(--ws-text-secondary)] truncate">{user.email}</div>
                        </div>
                        {user.role === "ADMIN" || user.role === "STAFF" ? (
                          <Link href="/admin" onClick={closeAll} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--ws-text-primary)] hover:bg-[var(--ws-background-warm)]">
                            <LayoutGrid className="h-4 w-4" />Admin Console
                          </Link>
                        ) : null}
                        <Link href="/dashboard" onClick={closeAll} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--ws-text-primary)] hover:bg-[var(--ws-background-warm)]">
                          <User className="h-4 w-4" />My Dashboard
                        </Link>
                        <button type="button" onClick={signOut} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--ws-brand-red)] hover:bg-[var(--ws-background-warm)] cursor-pointer">
                          <LogOut className="h-4 w-4" />Sign out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={closeAll} className="px-3.5 py-2 rounded-full text-sm font-medium text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] hover:bg-[var(--ws-foreground)]/5 transition-colors">
                    Sign in
                  </Link>
                  <Link href="/login" onClick={closeAll} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ws-foreground)] text-white px-4 py-2 text-sm font-medium hover:bg-[var(--ws-brand-lilac-deep)] transition-colors shadow-sm">
                    Get started
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((p) => !p)}
              className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-full text-[var(--ws-text-primary)] hover:bg-[var(--ws-foreground)]/5 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Desktop Services Mega-Menu */}
          {openMenu === "services" && (
            <div onMouseLeave={() => setOpenMenu(null)} className="hidden lg:block absolute left-0 right-0 top-full mt-2.5 rounded-3xl bg-white/95 backdrop-blur-xl border border-[var(--ws-border-color)] shadow-2xl p-6 max-h-[70vh] overflow-y-auto">
              {groups.length === 0 ? (
                <div className="text-sm text-[var(--ws-text-secondary)]">No services published yet.</div>
              ) : (
                <div className="grid grid-cols-2 gap-6">
                  {groups.map(([category, items]) => (
                    <div key={category}>
                      <div className="font-mono-label text-[var(--ws-brand-lilac-deep)] mb-3">{category}</div>
                      <div className="space-y-1">
                        {items.map((s) => (
                          <Link key={s.slug} href={`/services/${s.slug}`} onClick={closeAll} className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-[var(--ws-background-warm)] transition-colors group">
                            <span className="mt-0.5 h-8 w-8 rounded-lg bg-[var(--ws-brand-lilac-soft)] text-[var(--ws-brand-lilac-deep)] flex items-center justify-center shrink-0 group-hover:bg-[var(--ws-brand-lilac-deep)] group-hover:text-white transition-colors">
                              <Search className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[var(--ws-text-primary)] truncate">{s.name}</div>
                              {s.shortDescription ? <p className="text-xs text-[var(--ws-text-secondary)] line-clamp-1 mt-0.5">{s.shortDescription}</p> : null}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-5 pt-4 border-t border-[var(--ws-border-color)]">
                <Link href="/services" onClick={closeAll} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ws-brand-lilac-deep)] hover:underline">
                  View all services <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="lg:hidden mt-2.5 rounded-3xl bg-white/95 backdrop-blur-xl border border-[var(--ws-border-color)] shadow-2xl p-4 max-h-[calc(100vh-7rem)] overflow-y-auto">
              <div className="space-y-1">
                {groups.map(([category, items]) => (
                  <div key={category} className="py-1">
                    <div className="font-mono-label text-[var(--ws-text-secondary)] px-2.5 py-1.5">{category}</div>
                    {items.map((s) => (
                      <Link key={s.slug} href={`/services/${s.slug}`} onClick={closeAll} className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-[var(--ws-text-secondary)] hover:text-[var(--ws-text-primary)] hover:bg-[var(--ws-background-warm)]">
                        <Search className="h-4 w-4 text-[var(--ws-brand-lilac-deep)]" />
                        <span>{s.name}</span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-[var(--ws-border-color)] grid grid-cols-3 gap-2">
                <Link href="/services" onClick={closeAll} className="rounded-xl border border-[var(--ws-border-color)] px-3 py-2 text-center text-xs font-medium text-[var(--ws-text-primary)] hover:bg-[var(--ws-background-warm)]">Services</Link>
                <Link href="/blog" onClick={closeAll} className="rounded-xl border border-[var(--ws-border-color)] px-3 py-2 text-center text-xs font-medium text-[var(--ws-text-primary)] hover:bg-[var(--ws-background-warm)]">Blog</Link>
                <Link href="/kb" onClick={closeAll} className="rounded-xl border border-[var(--ws-border-color)] px-3 py-2 text-center text-xs font-medium text-[var(--ws-text-primary)] hover:bg-[var(--ws-background-warm)]">Help</Link>
              </div>
              <div className="mt-4 flex flex-col gap-2">
                {user ? (
                  <>
                    <Link href="/dashboard" onClick={closeAll} className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--ws-foreground)] text-white px-4 py-2.5 text-sm font-medium">Dashboard</Link>
                    <button type="button" onClick={signOut} className="w-full inline-flex items-center justify-center rounded-full border border-[var(--ws-border-color)] px-4 py-2.5 text-sm font-medium text-[var(--ws-brand-red)]">Sign out</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={closeAll} className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--ws-foreground)] text-white px-4 py-2.5 text-sm font-medium">Sign in<ArrowRight className="h-4 w-4" /></Link>
                    <Link href="/login" onClick={closeAll} className="w-full inline-flex items-center justify-center rounded-full border border-[var(--ws-border-color)] px-4 py-2.5 text-sm font-medium text-[var(--ws-text-primary)]">Get started</Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}

export default Navbar;